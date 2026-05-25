import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import { articlesApi, workOrdersApi } from '../services/api'
import { useTranslation } from '../i18n'

const emptyMaterial = { articleId: '', quantityConsumed: '' }
const emptyRouting = { stepName: '', durationHours: '', sequenceOrder: '' }

function getErrorMessage(code, t) {
  const key = `production.errors.${code}`
  const translated = t(key)
  return translated === key ? t('auth.errors.request_failed') : translated
}

export default function WorkOrderCreatePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [finishedArticles, setFinishedArticles] = useState([])
  const [rawArticles, setRawArticles] = useState([])
  const [targetArticleId, setTargetArticleId] = useState('')
  const [expectedQuantity, setExpectedQuantity] = useState('')
  const [materials, setMaterials] = useState([{ ...emptyMaterial }])
  const [routing, setRouting] = useState([{ ...emptyRouting, sequenceOrder: '1' }])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadArticles = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { articles } = await articlesApi.list()
      setFinishedArticles(articles.filter((a) => a.type === 'Finished' || a.type === 'SemiFinished'))
      setRawArticles(articles.filter((a) => a.type === 'Raw' || a.type === 'SemiFinished'))
    } catch (err) {
      setError(getErrorMessage(err.code, t))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    loadArticles()
  }, [loadArticles])

  const updateMaterial = (index, field, value) => {
    setMaterials((prev) => prev.map((m, i) => (i === index ? { ...m, [field]: value } : m)))
  }

  const addMaterial = () => {
    setMaterials((prev) => [...prev, { ...emptyMaterial }])
  }

  const removeMaterial = (index) => {
    setMaterials((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)))
  }

  const updateRouting = (index, field, value) => {
    setRouting((prev) => prev.map((r, i) => (i === index ? { ...r, [field]: value } : r)))
  }

  const addRouting = () => {
    setRouting((prev) => [...prev, { ...emptyRouting, sequenceOrder: String(prev.length + 1) }])
  }

  const removeRouting = (index) => {
    setRouting((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const payload = {
        targetArticleId,
        expectedQuantity: Number(expectedQuantity),
        materials: materials
          .filter((m) => m.articleId && m.quantityConsumed !== '')
          .map((m) => ({
            articleId: m.articleId,
            quantityConsumed: Number(m.quantityConsumed),
          })),
        routing: routing
          .filter((r) => r.stepName && r.durationHours !== '' && r.sequenceOrder !== '')
          .map((r) => ({
            stepName: r.stepName,
            durationHours: Number(r.durationHours),
            sequenceOrder: Number(r.sequenceOrder),
          })),
      }
      const { workOrder } = await workOrdersApi.create(payload)
      navigate(`/production/${workOrder.id}`)
    } catch (err) {
      setError(getErrorMessage(err.code, t))
    } finally {
      setSubmitting(false)
    }
  }

  const articleLabel = (article) => `${article.sku} — ${article.name} (${t(`production.articleType.${article.type}`)})`

  if (loading) {
    return (
      <main className="min-h-screen bg-background p-margin flex justify-center items-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background p-margin">
      <div className="mb-6">
        <nav aria-label="Breadcrumb" className="flex text-on-surface-variant font-label-sm text-label-sm mb-2">
          <ol className="flex items-center space-x-2">
            <li>
              <Link to="/production" className="hover:text-primary transition-colors">
                {t('production.breadcrumbProduction')}
              </Link>
            </li>
            <li className="flex items-center space-x-2">
              <Icon name="chevron_right" className="text-[14px]" />
              <span className="text-on-surface font-semibold">{t('production.createOrder')}</span>
            </li>
          </ol>
        </nav>
        <h2 className="font-headline-md text-headline-md text-on-surface">{t('production.createOrder')}</h2>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">{t('production.createSubtitle')}</p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-error-container/30 border border-error/20 rounded-lg text-error font-body-md text-body-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
        <section className="bg-surface border border-outline-variant rounded-lg p-gutter">
          <h3 className="font-title-md text-title-md text-on-surface mb-4">{t('production.sectionTarget')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="target-article" className="block font-label-md text-label-md text-on-surface-variant mb-1">
                {t('production.targetArticle')}
              </label>
              <select
                id="target-article"
                required
                value={targetArticleId}
                onChange={(e) => setTargetArticleId(e.target.value)}
                className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">{t('production.selectArticle')}</option>
                {finishedArticles.map((a) => (
                  <option key={a.id} value={a.id}>
                    {articleLabel(a)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="expected-qty" className="block font-label-md text-label-md text-on-surface-variant mb-1">
                {t('production.expectedQuantity')}
              </label>
              <input
                id="expected-qty"
                type="number"
                required
                min="0"
                step="any"
                value={expectedQuantity}
                onChange={(e) => setExpectedQuantity(e.target.value)}
                className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
        </section>

        <section className="bg-surface border border-outline-variant rounded-lg p-gutter">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-title-md text-title-md text-on-surface">{t('production.sectionMaterials')}</h3>
            <button
              type="button"
              onClick={addMaterial}
              className="flex items-center gap-1 px-3 py-1.5 text-primary font-label-md text-label-md hover:bg-primary-container/20 rounded transition-all"
            >
              <Icon name="add" className="text-[18px]" />
              {t('production.addMaterial')}
            </button>
          </div>
          <div className="space-y-3">
            {materials.map((material, index) => (
              <div key={index} className="flex flex-wrap gap-3 items-end">
                <div className="flex-1 min-w-[200px]">
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
                    {t('production.materialArticle')}
                  </label>
                  <select
                    value={material.articleId}
                    onChange={(e) => updateMaterial(index, 'articleId', e.target.value)}
                    className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-sm font-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">{t('production.selectArticle')}</option>
                    {rawArticles.map((a) => (
                      <option key={a.id} value={a.id}>
                        {articleLabel(a)} — {t('production.stockOnHand', { qty: a.quantityOnHand })}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-32">
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
                    {t('production.quantityConsumed')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={material.quantityConsumed}
                    onChange={(e) => updateMaterial(index, 'quantityConsumed', e.target.value)}
                    className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-sm font-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeMaterial(index)}
                  className="p-2 text-on-surface-variant hover:text-error hover:bg-error-container rounded transition-all"
                >
                  <Icon name="delete" className="text-[20px]" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-surface border border-outline-variant rounded-lg p-gutter">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-title-md text-title-md text-on-surface">{t('production.sectionRouting')}</h3>
            <button
              type="button"
              onClick={addRouting}
              className="flex items-center gap-1 px-3 py-1.5 text-primary font-label-md text-label-md hover:bg-primary-container/20 rounded transition-all"
            >
              <Icon name="add" className="text-[18px]" />
              {t('production.addStep')}
            </button>
          </div>
          <div className="space-y-3">
            {routing.map((step, index) => (
              <div key={index} className="flex flex-wrap gap-3 items-end">
                <div className="w-16">
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
                    {t('production.sequenceOrder')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={step.sequenceOrder}
                    onChange={(e) => updateRouting(index, 'sequenceOrder', e.target.value)}
                    className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-sm font-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="flex-1 min-w-[180px]">
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
                    {t('production.stepName')}
                  </label>
                  <input
                    type="text"
                    value={step.stepName}
                    onChange={(e) => updateRouting(index, 'stepName', e.target.value)}
                    className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-sm font-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="w-28">
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
                    {t('production.durationHours')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={step.durationHours}
                    onChange={(e) => updateRouting(index, 'durationHours', e.target.value)}
                    className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-sm font-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeRouting(index)}
                  className="p-2 text-on-surface-variant hover:text-error hover:bg-error-container rounded transition-all"
                >
                  <Icon name="delete" className="text-[20px]" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="flex gap-3">
          <Link
            to="/production"
            className="px-4 py-2 border border-outline text-on-surface font-label-md text-label-md rounded hover:bg-surface-container-low transition-all"
          >
            {t('common.cancel')}
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-primary text-on-primary font-label-md text-label-md rounded hover:bg-primary-container transition-all disabled:opacity-50"
          >
            {submitting ? t('production.saving') : t('production.saveDraft')}
          </button>
        </div>
      </form>
    </main>
  )
}
