import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import WorkOrderStatusBadge from '../components/ui/WorkOrderStatusBadge'
import { articlesApi, workOrdersApi } from '../services/api'
import { useTranslation } from '../i18n'

const STATUS_FILTERS = ['all', 'Draft', 'In_Progress', 'Completed']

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

function getErrorMessage(code, t) {
  const key = `production.errors.${code}`
  const translated = t(key)
  return translated === key ? t('auth.errors.request_failed') : translated
}

export default function ProductionPage() {
  const { t, language } = useTranslation()
  const [workOrders, setWorkOrders] = useState([])
  const [articlesById, setArticlesById] = useState({})
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = statusFilter === 'all' ? {} : { status: statusFilter }
      const [ordersRes, articlesRes] = await Promise.all([
        workOrdersApi.list(params),
        articlesApi.list(),
      ])
      const byId = {}
      for (const article of articlesRes.articles) {
        byId[article.id] = article
      }
      setArticlesById(byId)
      setWorkOrders(ordersRes.workOrders)
    } catch (err) {
      setError(getErrorMessage(err.code, t))
    } finally {
      setLoading(false)
    }
  }, [statusFilter, t])

  useEffect(() => {
    loadData()
  }, [loadData])

  const statusOptions = useMemo(
    () =>
      STATUS_FILTERS.map((value) => ({
        value,
        label:
          value === 'all'
            ? t('production.filterAll')
            : t(`production.status${value === 'In_Progress' ? 'InProgress' : value}`),
      })),
    [t],
  )

  return (
    <main className="min-h-screen bg-background p-margin">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <nav aria-label="Breadcrumb" className="flex text-on-surface-variant font-label-sm text-label-sm mb-2">
            <ol className="flex items-center space-x-2">
              <li>{t('production.breadcrumbProduction')}</li>
              <li className="flex items-center space-x-2">
                <Icon name="chevron_right" className="text-[14px]" />
                <span className="text-on-surface font-semibold">{t('production.breadcrumbOrders')}</span>
              </li>
            </ol>
          </nav>
          <h2 className="font-headline-md text-headline-md text-on-surface">{t('production.title')}</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">{t('production.subtitle')}</p>
        </div>
        <Link
          to="/production/new"
          className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary font-label-md text-label-md rounded hover:bg-primary-container transition-all"
        >
          <Icon name="add" />
          {t('production.createOrder')}
        </Link>
      </div>

      <div className="bg-surface border border-outline-variant rounded-t-lg px-gutter py-density-md flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="status-filter" className="font-label-md text-label-md text-on-surface-variant">
            {t('production.colStatus')}:
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface border border-outline text-body-sm font-body-sm rounded px-2 py-1 focus:ring-1 focus:ring-primary"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-surface border-x border-b border-outline-variant rounded-b-lg overflow-hidden">
        {loading ? (
          <div className="p-gutter flex justify-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="p-gutter text-center">
            <p className="font-body-md text-body-md text-error mb-3">{error}</p>
            <button
              type="button"
              onClick={loadData}
              className="px-4 py-2 bg-primary text-on-primary rounded font-label-md text-label-md hover:bg-primary-container transition-all"
            >
              {t('production.retry')}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.colTarget')}
                  </th>
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.colExpectedQty')}
                  </th>
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.colStatus')}
                  </th>
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.colEta')}
                  </th>
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.colCreated')}
                  </th>
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase text-right">
                    {t('inventory.colActions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {workOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-gutter text-center font-body-md text-body-md text-on-surface-variant">
                      {t('production.noOrders')}
                    </td>
                  </tr>
                ) : (
                  workOrders.map((order) => {
                    const target = articlesById[order.targetArticleId]
                    return (
                      <tr key={order.id} className="hover:bg-secondary-container/10 transition-colors">
                        <td className="p-density-md">
                          <div className="font-body-md text-on-surface font-semibold">
                            {target?.name ?? order.targetArticleId}
                          </div>
                          {target?.sku && (
                            <div className="text-label-sm text-on-surface-variant font-data-mono">{target.sku}</div>
                          )}
                        </td>
                        <td className="p-density-md font-body-md tabular-nums">{order.expectedQuantity}</td>
                        <td className="p-density-md">
                          <WorkOrderStatusBadge status={order.status} />
                        </td>
                        <td className="p-density-md text-body-sm text-on-surface-variant">
                          {formatDate(order.estimatedDeliveryDate, language)}
                        </td>
                        <td className="p-density-md text-body-sm text-on-surface-variant">
                          {formatDate(order.createdAt, language)}
                        </td>
                        <td className="p-density-md text-right">
                          <Link
                            to={`/production/${order.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1 text-primary hover:underline font-label-md text-label-md"
                          >
                            {t('common.details')}
                            <Icon name="chevron_right" className="text-[16px]" />
                          </Link>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}
