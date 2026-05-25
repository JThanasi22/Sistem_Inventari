import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import WorkOrderStatusBadge from '../components/ui/WorkOrderStatusBadge'
import { articlesApi, workOrdersApi } from '../services/api'
import { useTranslation } from '../i18n'

function formatDate(dateStr, locale) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString(locale === 'sq' ? 'sq-AL' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatNumber(value, locale, decimals = 2) {
  if (value == null) return '—'
  return Number(value).toLocaleString(locale === 'sq' ? 'sq-AL' : 'en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

function getErrorMessage(code, t) {
  const key = `production.errors.${code}`
  const translated = t(key)
  return translated === key ? t('auth.errors.request_failed') : translated
}

export default function WorkOrderDetailPage() {
  const { id } = useParams()
  const { t, language } = useTranslation()
  const [workOrder, setWorkOrder] = useState(null)
  const [articlesById, setArticlesById] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [shortages, setShortages] = useState([])
  const [starting, setStarting] = useState(false)
  const [completing, setCompleting] = useState(false)
  const [actualProducedQuantity, setActualProducedQuantity] = useState('')
  const [materialOverrides, setMaterialOverrides] = useState({})

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [orderRes, articlesRes] = await Promise.all([workOrdersApi.get(id), articlesApi.list()])
      const byId = {}
      for (const article of articlesRes.articles) {
        byId[article.id] = article
      }
      setArticlesById(byId)
      setWorkOrder(orderRes.workOrder)
      if (orderRes.workOrder.status === 'In_Progress') {
        setActualProducedQuantity(String(orderRes.workOrder.expectedQuantity))
      }
    } catch (err) {
      setError(getErrorMessage(err.code, t))
    } finally {
      setLoading(false)
    }
  }, [id, t])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleStart = async () => {
    setActionError('')
    setShortages([])
    setStarting(true)
    try {
      const { workOrder: updated } = await workOrdersApi.start(id)
      setWorkOrder(updated)
      setActualProducedQuantity(String(updated.expectedQuantity))
    } catch (err) {
      if (err.code === 'insufficient_stock' && err.shortages?.length) {
        setShortages(err.shortages)
        setActionError(t('production.insufficientStock'))
      } else {
        setActionError(getErrorMessage(err.code, t))
      }
    } finally {
      setStarting(false)
    }
  }

  const handleComplete = async (e) => {
    e.preventDefault()
    setActionError('')
    setShortages([])
    setCompleting(true)
    try {
      const materialConsumptions = workOrder.materials
        .filter((m) => materialOverrides[m.id] !== undefined && materialOverrides[m.id] !== '')
        .map((m) => ({
          materialId: m.id,
          quantityConsumed: Number(materialOverrides[m.id]),
        }))

      const payload = {
        actualProducedQuantity: Number(actualProducedQuantity),
        ...(materialConsumptions.length > 0 ? { materialConsumptions } : {}),
      }
      const { workOrder: updated } = await workOrdersApi.complete(id, payload)
      setWorkOrder(updated)
    } catch (err) {
      if (err.code === 'insufficient_stock' && err.details) {
        setShortages([err.details])
        setActionError(t('production.insufficientStock'))
      } else {
        setActionError(getErrorMessage(err.code, t))
      }
    } finally {
      setCompleting(false)
    }
  }

  const updateOverride = (materialId, value) => {
    setMaterialOverrides((prev) => ({ ...prev, [materialId]: value }))
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-background p-margin flex justify-center items-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </main>
    )
  }

  if (error || !workOrder) {
    return (
      <main className="min-h-screen bg-background p-margin">
        <div className="text-center mt-20">
          <p className="font-body-md text-body-md text-error mb-4">{error || t('production.errors.not_found')}</p>
          <Link to="/production" className="text-primary hover:underline font-label-md text-label-md">
            {t('production.backToList')}
          </Link>
        </div>
      </main>
    )
  }

  const target = articlesById[workOrder.targetArticleId]
  const unitCost =
    workOrder.actualProducedQuantity > 0 && workOrder.totalMaterialCost != null
      ? workOrder.totalMaterialCost / workOrder.actualProducedQuantity
      : null

  return (
    <main className="min-h-screen bg-background p-margin">
      <div className="mb-6 flex justify-between items-start">
        <div>
          <nav aria-label="Breadcrumb" className="flex text-on-surface-variant font-label-sm text-label-sm mb-2">
            <ol className="flex items-center space-x-2">
              <li>
                <Link to="/production" className="hover:text-primary transition-colors">
                  {t('production.breadcrumbProduction')}
                </Link>
              </li>
              <li className="flex items-center space-x-2">
                <Icon name="chevron_right" className="text-[14px]" />
                <span className="text-on-surface font-semibold">{t('production.orderDetail')}</span>
              </li>
            </ol>
          </nav>
          <div className="flex items-center gap-3">
            <h2 className="font-headline-md text-headline-md text-on-surface">
              {target?.name ?? workOrder.targetArticleId}
            </h2>
            <WorkOrderStatusBadge status={workOrder.status} />
          </div>
          {target?.sku && (
            <p className="font-data-mono text-data-mono text-on-surface-variant mt-1">{target.sku}</p>
          )}
        </div>
        {workOrder.status === 'Draft' && (
          <button
            type="button"
            onClick={handleStart}
            disabled={starting}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary font-label-md text-label-md rounded hover:bg-primary-container transition-all disabled:opacity-50"
          >
            <Icon name="play_arrow" />
            {starting ? t('production.starting') : t('production.startOrder')}
          </button>
        )}
      </div>

      {actionError && (
        <div className="mb-4 p-4 bg-error-container/30 border border-error/20 rounded-lg text-error font-body-md text-body-md">
          {actionError}
          {shortages.length > 0 && (
            <ul className="mt-2 list-disc list-inside text-body-sm font-body-sm">
              {shortages.map((s) => (
                <li key={s.articleId}>
                  {s.sku
                    ? t('production.shortageItem', {
                        sku: s.sku,
                        required: s.required,
                        available: s.available,
                      })
                    : t('production.errors.material_not_found')}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter mb-6">
        <div className="p-4 bg-surface border border-outline-variant rounded-lg">
          <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
            {t('production.expectedQuantity')}
          </span>
          <p className="text-headline-md font-headline-md mt-1 tabular-nums">{workOrder.expectedQuantity}</p>
        </div>
        <div className="p-4 bg-surface border border-outline-variant rounded-lg">
          <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
            {t('production.colEta')}
          </span>
          <p className="text-body-md font-body-md mt-1">{formatDate(workOrder.estimatedDeliveryDate, language)}</p>
        </div>
        <div className="p-4 bg-surface border border-outline-variant rounded-lg">
          <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
            {t('production.colCreated')}
          </span>
          <p className="text-body-md font-body-md mt-1">{formatDate(workOrder.createdAt, language)}</p>
        </div>
      </div>

      {workOrder.status === 'Completed' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter mb-6">
          <div className="p-4 bg-primary-container/20 border border-primary/20 rounded-lg">
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
              {t('production.actualProduced')}
            </span>
            <p className="text-headline-md font-headline-md mt-1 tabular-nums">{workOrder.actualProducedQuantity}</p>
          </div>
          <div className="p-4 bg-primary-container/20 border border-primary/20 rounded-lg">
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
              {t('production.materialYield')}
            </span>
            <p className="text-headline-md font-headline-md mt-1 tabular-nums">
              {formatNumber(workOrder.materialYieldPercent, language, 1)}%
            </p>
          </div>
          <div className="p-4 bg-primary-container/20 border border-primary/20 rounded-lg">
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
              {t('production.totalMaterialCost')}
            </span>
            <p className="text-headline-md font-headline-md mt-1 tabular-nums">
              {formatNumber(workOrder.totalMaterialCost, language)}
            </p>
          </div>
          <div className="p-4 bg-primary-container/20 border border-primary/20 rounded-lg">
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
              {t('production.unitCost')}
            </span>
            <p className="text-headline-md font-headline-md mt-1 tabular-nums">{formatNumber(unitCost, language)}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter mb-6">
        <section className="bg-surface border border-outline-variant rounded-lg overflow-hidden">
          <h3 className="font-title-md text-title-md text-on-surface p-gutter border-b border-outline-variant">
            {t('production.sectionMaterials')}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.materialArticle')}
                  </th>
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.plannedQty')}
                  </th>
                  {workOrder.status === 'Completed' && (
                    <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                      {t('production.actualQty')}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {workOrder.materials.length === 0 ? (
                  <tr>
                    <td colSpan={workOrder.status === 'Completed' ? 3 : 2} className="p-density-md text-on-surface-variant">
                      {t('production.noMaterials')}
                    </td>
                  </tr>
                ) : (
                  workOrder.materials.map((m) => {
                    const article = articlesById[m.articleId]
                    return (
                      <tr key={m.id}>
                        <td className="p-density-md">
                          <div className="font-body-md text-on-surface">{article?.name ?? m.articleId}</div>
                          {article?.sku && (
                            <div className="text-label-sm text-on-surface-variant font-data-mono">{article.sku}</div>
                          )}
                        </td>
                        <td className="p-density-md tabular-nums">{m.quantityConsumed}</td>
                        {workOrder.status === 'Completed' && (
                          <td className="p-density-md tabular-nums">{m.actualQuantityConsumed ?? '—'}</td>
                        )}
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-surface border border-outline-variant rounded-lg overflow-hidden">
          <h3 className="font-title-md text-title-md text-on-surface p-gutter border-b border-outline-variant">
            {t('production.sectionRouting')}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase w-12">#</th>
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.stepName')}
                  </th>
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.durationHours')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {workOrder.routing.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-density-md text-on-surface-variant">
                      {t('production.noRouting')}
                    </td>
                  </tr>
                ) : (
                  [...workOrder.routing]
                    .sort((a, b) => a.sequenceOrder - b.sequenceOrder)
                    .map((step) => (
                      <tr key={step.id}>
                        <td className="p-density-md tabular-nums">{step.sequenceOrder}</td>
                        <td className="p-density-md">{step.stepName}</td>
                        <td className="p-density-md tabular-nums">{step.durationHours}</td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {workOrder.status === 'In_Progress' && (
        <section className="bg-surface border border-outline-variant rounded-lg p-gutter max-w-xl">
          <h3 className="font-title-md text-title-md text-on-surface mb-4">{t('production.completeOrder')}</h3>
          <form onSubmit={handleComplete} className="space-y-4">
            <div>
              <label htmlFor="actual-qty" className="block font-label-md text-label-md text-on-surface-variant mb-1">
                {t('production.actualProduced')}
              </label>
              <input
                id="actual-qty"
                type="number"
                required
                min="0.01"
                step="any"
                value={actualProducedQuantity}
                onChange={(e) => setActualProducedQuantity(e.target.value)}
                className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {workOrder.materials.length > 0 && (
              <div>
                <p className="font-label-md text-label-md text-on-surface-variant mb-2">
                  {t('production.materialOverridesHint')}
                </p>
                <div className="space-y-2">
                  {workOrder.materials.map((m) => {
                    const article = articlesById[m.articleId]
                    return (
                      <div key={m.id} className="flex items-center gap-3">
                        <span className="flex-1 text-body-sm font-body-sm text-on-surface truncate">
                          {article?.sku ?? m.articleId}
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          placeholder={String(m.quantityConsumed)}
                          value={materialOverrides[m.id] ?? ''}
                          onChange={(e) => updateOverride(m.id, e.target.value)}
                          className="w-28 bg-surface-container-low border border-outline rounded-lg px-3 py-1.5 text-body-sm font-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={completing}
              className="px-4 py-2 bg-primary text-on-primary font-label-md text-label-md rounded hover:bg-primary-container transition-all disabled:opacity-50"
            >
              {completing ? t('production.completing') : t('production.completeOrder')}
            </button>
          </form>
        </section>
      )}

      {workOrder.status === 'Completed' && workOrder.completedAt && (
        <p className="mt-4 font-body-sm text-body-sm text-on-surface-variant">
          {t('production.completedAt', { date: formatDate(workOrder.completedAt, language) })}
        </p>
      )}
    </main>
  )
}
