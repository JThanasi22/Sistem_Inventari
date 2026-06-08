import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import { articlesApi, productsApi } from '../services/api'
import { useTranslation } from '../i18n'
import { getUnitLabel } from '../utils/units'

const emptyComponent = { id: undefined, articleId: '', quantity: '' }
const emptyStep = { id: undefined, stepName: '', estimatedTimeHours: '', sequenceOrder: '' }
const ARTICLE_UNITS = ['MT', 'KG', 'LM', 'SQM', 'PCS']

function getErrorMessage(code, t) {
  const key = `production.errors.${code}`
  const translated = t(key)
  return translated === key ? t('auth.errors.request_failed') : translated
}

export default function ProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [articles, setArticles] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [outputQuantity, setOutputQuantity] = useState('1')
  const [outputUnitOfMeasure, setOutputUnitOfMeasure] = useState('PCS')
  const [outputMinStock, setOutputMinStock] = useState('0')
  const [components, setComponents] = useState([{ ...emptyComponent }])
  const [steps, setSteps] = useState([{ ...emptyStep, sequenceOrder: '1' }])
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [articlesRes, productRes] = await Promise.all([
        articlesApi.list(),
        isEdit ? productsApi.get(id) : Promise.resolve(null),
      ])
      setArticles(articlesRes.articles)
      if (productRes?.product) {
        const product = productRes.product
        setTitle(product.title)
        setDescription(product.description ?? '')
        setOutputQuantity(String(product.outputQuantity ?? 1))
        setOutputUnitOfMeasure(product.outputUnitOfMeasure ?? 'PCS')
        setOutputMinStock(String(product.outputMinStock ?? 0))
        setComponents(
          product.components.length > 0
            ? product.components.map((c) => ({
                id: c.id,
                articleId: c.articleId,
                quantity: String(c.quantity),
              }))
            : [{ ...emptyComponent }]
        )
        setSteps(
          product.steps?.length > 0
            ? product.steps.map((s) => ({
                id: s.id,
                stepName: s.stepName,
                estimatedTimeHours: String(s.estimatedTimeHours),
                sequenceOrder: String(s.sequenceOrder),
              }))
            : [{ ...emptyStep, sequenceOrder: '1' }]
        )
      }
    } catch (err) {
      setError(getErrorMessage(err.code, t))
    } finally {
      setLoading(false)
    }
  }, [id, isEdit, t])

  useEffect(() => {
    loadData()
  }, [loadData])

  const updateComponent = (index, field, value) => {
    setComponents((prev) => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)))
  }

  const addComponent = () => {
    setComponents((prev) => [...prev, { ...emptyComponent }])
  }

  const removeComponent = (index) => {
    setComponents((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)))
  }

  const updateStep = (index, field, value) => {
    setSteps((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)))
  }

  const addStep = () => {
    setSteps((prev) => [...prev, { ...emptyStep, sequenceOrder: String(prev.length + 1) }])
  }

  const removeStep = (index) => {
    setSteps((prev) => {
      if (prev.length <= 1) return prev
      return prev
        .filter((_, i) => i !== index)
        .map((s, i) => ({ ...s, sequenceOrder: String(i + 1) }))
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const validComponents = components.filter((c) => c.articleId && c.quantity !== '')
    const validSteps = steps.filter(
      (s) => s.stepName && s.estimatedTimeHours !== '' && s.sequenceOrder !== '',
    )

    if (validComponents.some((c) => Number(c.quantity) <= 0)) {
      setError(t('production.errors.zero_quantity'))
      return
    }
    const articleIds = validComponents.map((c) => c.articleId)
    if (new Set(articleIds).size !== articleIds.length) {
      setError(t('production.errors.duplicate_component'))
      return
    }
    if (validSteps.length === 0) {
      setError(t('production.errors.steps_required'))
      return
    }
    if (validSteps.some((s) => Number(s.estimatedTimeHours) <= 0)) {
      setError(t('production.errors.zero_time'))
      return
    }
    if (Number(outputQuantity) <= 0) {
      setError(t('production.errors.invalid_output_quantity'))
      return
    }
    if (Number(outputMinStock) < 0) {
      setError(t('production.errors.invalid_output_min_stock'))
      return
    }
    const orders = validSteps.map((s) => Number(s.sequenceOrder))
    if (new Set(orders).size !== orders.length) {
      setError(t('production.errors.duplicate_sequence_order'))
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        outputQuantity: Number(outputQuantity),
        outputUnitOfMeasure,
        outputMinStock: Number(outputMinStock),
        components: validComponents.map((c) => ({
          articleId: c.articleId,
          quantity: Number(c.quantity),
        })),
        steps: validSteps.map((s) => ({
          stepName: s.stepName,
          estimatedTimeHours: Number(s.estimatedTimeHours),
          sequenceOrder: Number(s.sequenceOrder),
        })),
      }
      if (isEdit) {
        await productsApi.update(id, payload)
      } else {
        await productsApi.create(payload)
      }
      navigate('/production')
    } catch (err) {
      setError(getErrorMessage(err.code, t))
    } finally {
      setSubmitting(false)
    }
  }

  const articleLabel = (article) =>
    `${article.sku} — ${article.name} (${t(`production.articleType.${article.type}`)})`

  const articlesById = useMemo(() => {
    const byId = {}
    for (const article of articles) {
      byId[article.id] = article
    }
    return byId
  }, [articles])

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
              <span className="text-on-surface font-semibold">
                {isEdit ? t('production.editProduct') : t('production.createProduct')}
              </span>
            </li>
          </ol>
        </nav>
        <h2 className="font-headline-md text-headline-md text-on-surface">
          {isEdit ? t('production.editProduct') : t('production.createProduct')}
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          {isEdit ? t('production.editSubtitle') : t('production.createSubtitle')}
        </p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-error-container/30 border border-error/20 rounded-lg text-error font-body-md text-body-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
        <section className="bg-surface border border-outline-variant rounded-lg p-gutter">
          <h3 className="font-title-md text-title-md text-on-surface mb-4">{t('production.sectionDetails')}</h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="product-title" className="block font-label-md text-label-md text-on-surface-variant mb-1">
                {t('production.fieldTitle')}
              </label>
              <input
                id="product-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label
                htmlFor="product-description"
                className="block font-label-md text-label-md text-on-surface-variant mb-1"
              >
                {t('production.fieldDescription')}
              </label>
              <textarea
                id="product-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary/20 resize-y"
              />
            </div>
          </div>
        </section>

        <section className="bg-surface border border-outline-variant rounded-lg p-gutter">
          <h3 className="font-title-md text-title-md text-on-surface mb-4">{t('production.sectionOutput')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="output-quantity" className="block font-label-md text-label-md text-on-surface-variant mb-1">
                {t('production.outputQuantity')}
              </label>
              <input
                id="output-quantity"
                type="number"
                min="0"
                step="any"
                value={outputQuantity}
                onChange={(e) => setOutputQuantity(e.target.value)}
                className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label htmlFor="output-unit" className="block font-label-md text-label-md text-on-surface-variant mb-1">
                {t('production.outputUnit')}
              </label>
              <select
                id="output-unit"
                value={outputUnitOfMeasure}
                onChange={(e) => setOutputUnitOfMeasure(e.target.value)}
                className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {ARTICLE_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {getUnitLabel(unit, t)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="output-min-stock" className="block font-label-md text-label-md text-on-surface-variant mb-1">
                {t('production.outputMinStock')}
              </label>
              <input
                id="output-min-stock"
                type="number"
                min="0"
                step="any"
                value={outputMinStock}
                onChange={(e) => setOutputMinStock(e.target.value)}
                className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <p className="mt-3 text-body-sm text-on-surface-variant">{t('production.outputHelp')}</p>
        </section>

        <section className="bg-surface border border-outline-variant rounded-lg p-gutter">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-title-md text-title-md text-on-surface">{t('production.sectionComponents')}</h3>
            <button
              type="button"
              onClick={addComponent}
              className="flex items-center gap-1 px-3 py-1.5 text-primary font-label-md text-label-md hover:bg-primary-container/20 rounded transition-all"
            >
              <Icon name="add" className="text-[18px]" />
              {t('production.addComponent')}
            </button>
          </div>
          <div className="space-y-3">
            {components.map((component, index) => {
              const selectedArticle = articlesById[component.articleId]
              const unitLabel = selectedArticle ? getUnitLabel(selectedArticle.unitOfMeasure, t) : null
              return (
              <div key={index} className="flex flex-wrap gap-3 items-end">
                <div className="flex-1 min-w-[200px]">
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
                    {t('production.componentArticle')}
                  </label>
                  <select
                    value={component.articleId}
                    onChange={(e) => updateComponent(index, 'articleId', e.target.value)}
                    className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-sm font-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">{t('production.selectArticle')}</option>
                    {articles.map((a) => (
                      <option key={a.id} value={a.id}>
                        {articleLabel(a)} — {t('production.stockOnHandWithUnit', {
                          qty: a.quantityOnHand,
                          unit: getUnitLabel(a.unitOfMeasure, t),
                        })}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-40">
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
                    {unitLabel
                      ? t('production.componentQuantityWithUnit', { unit: unitLabel })
                      : t('production.componentQuantity')}
                  </label>
                  <div className="flex items-center bg-surface-container-low border border-outline rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary/20">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={component.quantity}
                      onChange={(e) => updateComponent(index, 'quantity', e.target.value)}
                      disabled={!selectedArticle}
                      className="flex-1 min-w-0 bg-transparent px-3 py-2 text-body-sm font-body-sm focus:outline-none disabled:opacity-50"
                    />
                    {unitLabel && (
                      <span className="px-3 py-2 text-body-sm font-body-sm text-on-surface-variant border-l border-outline shrink-0">
                        {unitLabel}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeComponent(index)}
                  className="p-2 text-on-surface-variant hover:text-error hover:bg-error-container rounded transition-all"
                >
                  <Icon name="delete" className="text-[20px]" />
                </button>
              </div>
            )})}
          </div>
        </section>

        <section className="bg-surface border border-outline-variant rounded-lg p-gutter">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-title-md text-title-md text-on-surface">{t('production.sectionSteps')}</h3>
            <button
              type="button"
              onClick={addStep}
              className="flex items-center gap-1 px-3 py-1.5 text-primary font-label-md text-label-md hover:bg-primary-container/20 rounded transition-all"
            >
              <Icon name="add" className="text-[18px]" />
              {t('production.addStep')}
            </button>
          </div>
          <div className="space-y-3">
            {steps.map((step, index) => (
              <div key={index} className="flex flex-wrap gap-3 items-end">
                <div className="w-16">
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
                    {t('production.sequenceOrder')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={step.sequenceOrder}
                    onChange={(e) => updateStep(index, 'sequenceOrder', e.target.value)}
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
                    onChange={(e) => updateStep(index, 'stepName', e.target.value)}
                    className="w-full bg-surface-container-low border border-outline rounded-lg px-3 py-2 text-body-sm font-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="w-36">
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
                    {t('production.estimatedTime')}
                  </label>
                  <div className="flex items-center bg-surface-container-low border border-outline rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary/20">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={step.estimatedTimeHours}
                      onChange={(e) => updateStep(index, 'estimatedTimeHours', e.target.value)}
                      className="flex-1 min-w-0 bg-transparent px-3 py-2 text-body-sm font-body-sm focus:outline-none"
                    />
                    <span className="px-3 py-2 text-body-sm font-body-sm text-on-surface-variant border-l border-outline shrink-0">
                      {t('production.hoursUnit')}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeStep(index)}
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
            {submitting ? t('production.saving') : isEdit ? t('production.saveChanges') : t('production.saveProduct')}
          </button>
        </div>
      </form>
    </main>
  )
}
