import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../ui/Icon'
import { articlesApi, productsApi } from '../../services/api'
import { useTranslation } from '../../i18n'
import { formatQuantityWithUnit } from '../../utils/units'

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

export default function ProductDetailModal({ productId, open, onClose, onDeleted }) {
  const { t, language } = useTranslation()
  const [product, setProduct] = useState(null)
  const [articlesById, setArticlesById] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState('')

  const loadData = useCallback(async () => {
    if (!productId) return
    setLoading(true)
    setError('')
    setActionError('')
    try {
      const [productRes, articlesRes] = await Promise.all([productsApi.get(productId), articlesApi.list()])
      const byId = {}
      for (const article of articlesRes.articles) {
        byId[article.id] = article
      }
      setArticlesById(byId)
      setProduct(productRes.product)
    } catch (err) {
      setError(getErrorMessage(err.code, t))
      setProduct(null)
    } finally {
      setLoading(false)
    }
  }, [productId, t])

  useEffect(() => {
    if (open && productId) {
      loadData()
    } else if (!open) {
      setProduct(null)
      setError('')
      setActionError('')
    }
  }, [open, productId, loadData])

  const estimatedCost = useMemo(() => {
    if (!product) return null
    let total = 0
    for (const component of product.components) {
      const article = articlesById[component.articleId]
      if (article) {
        total += component.quantity * article.averageUnitCost
      }
    }
    return total
  }, [product, articlesById])

  const totalEstimatedTime = useMemo(() => {
    if (!product?.steps?.length) return null
    return product.steps.reduce((sum, step) => sum + (step.estimatedTimeHours ?? 0), 0)
  }, [product])

  const handleDelete = async () => {
    if (!window.confirm(t('production.deleteConfirm'))) return
    setActionError('')
    setDeleting(true)
    try {
      await productsApi.remove(productId)
      onDeleted?.()
      onClose()
    } catch (err) {
      setActionError(getErrorMessage(err.code, t))
    } finally {
      setDeleting(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-margin bg-[#121c2c]/50 animate-fade-in">
      <div
        className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface shadow-lg animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-outline-variant px-gutter py-density-md">
          <div className="min-w-0 flex-1">
            {loading ? (
              <div className="h-8 w-48 animate-pulse rounded bg-surface-container-low" />
            ) : product ? (
              <>
                <h3 className="font-headline-md text-headline-md text-on-surface truncate">{product.title}</h3>
                {product.description && (
                  <p className="font-body-md text-body-md text-on-surface-variant mt-1">{product.description}</p>
                )}
              </>
            ) : (
              <h3 className="font-headline-md text-headline-md text-on-surface">{t('production.productDetail')}</h3>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {product && (
              <>
                <Link
                  to={`/production/${productId}/edit`}
                  onClick={onClose}
                  className="flex items-center gap-2 px-3 py-1.5 border border-outline text-on-surface font-label-md text-label-md rounded hover:bg-surface-container-low transition-all"
                >
                  <Icon name="edit" />
                  {t('common.edit')}
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex items-center gap-2 px-3 py-1.5 border border-error/30 text-error font-label-md text-label-md rounded hover:bg-error-container/20 transition-all disabled:opacity-50"
                >
                  <Icon name="delete" />
                  {deleting ? t('production.deleting') : t('common.delete')}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded transition-all"
              aria-label={t('production.closeDetail')}
            >
              <Icon name="close" className="text-[22px]" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto custom-scrollbar px-gutter py-gutter">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <p className="font-body-md text-body-md text-error text-center py-12">{error}</p>
          ) : product ? (
            <>
              {actionError && (
                <div className="mb-4 p-4 bg-error-container/30 border border-error/20 rounded-lg text-error font-body-md text-body-md">
                  {actionError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter mb-6">
                <div className="p-4 bg-surface-container-low border border-outline-variant rounded-lg">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
                    {t('production.colComponents')}
                  </span>
                  <p className="text-headline-md font-headline-md mt-1 tabular-nums">{product.components.length}</p>
                </div>
                <div className="p-4 bg-surface-container-low border border-outline-variant rounded-lg">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
                    {t('production.colSteps')}
                  </span>
                  <p className="text-headline-md font-headline-md mt-1 tabular-nums">{product.steps?.length ?? 0}</p>
                </div>
                <div className="p-4 bg-surface-container-low border border-outline-variant rounded-lg">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
                    {t('production.totalEstimatedTime')}
                  </span>
                  <p className="text-headline-md font-headline-md mt-1 tabular-nums">
                    {totalEstimatedTime != null
                      ? t('production.estimatedTimeValue', { hours: formatNumber(totalEstimatedTime, language, 1) })
                      : '—'}
                  </p>
                </div>
                <div className="p-4 bg-surface-container-low border border-outline-variant rounded-lg">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
                    {t('production.estimatedCost')}
                  </span>
                  <p className="text-headline-md font-headline-md mt-1 tabular-nums">{formatNumber(estimatedCost, language)}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
                <section className="bg-surface-container-low border border-outline-variant rounded-lg overflow-hidden">
                  <h4 className="font-title-md text-title-md text-on-surface p-density-md border-b border-outline-variant">
                    {t('production.sectionComponents')}
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-surface-container border-b border-outline-variant">
                          <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                            {t('production.componentArticle')}
                          </th>
                          <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                            {t('production.componentQuantity')}
                          </th>
                          <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                            {t('production.lineCost')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {product.components.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="p-density-md text-on-surface-variant">
                              {t('production.noComponents')}
                            </td>
                          </tr>
                        ) : (
                          product.components.map((component) => {
                            const article = articlesById[component.articleId]
                            const lineCost = article ? component.quantity * article.averageUnitCost : null
                            return (
                              <tr key={component.id}>
                                <td className="p-density-md">
                                  <div className="font-body-md text-on-surface">{article?.name ?? component.articleId}</div>
                                  {article?.sku && (
                                    <div className="text-label-sm text-on-surface-variant font-data-mono">{article.sku}</div>
                                  )}
                                </td>
                                <td className="p-density-md tabular-nums">
                                  {formatQuantityWithUnit(component.quantity, article?.unitOfMeasure, t)}
                                </td>
                                <td className="p-density-md tabular-nums">{formatNumber(lineCost, language)}</td>
                              </tr>
                            )
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="bg-surface-container-low border border-outline-variant rounded-lg overflow-hidden">
                  <h4 className="font-title-md text-title-md text-on-surface p-density-md border-b border-outline-variant">
                    {t('production.sectionSteps')}
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-surface-container border-b border-outline-variant">
                          <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase w-12">#</th>
                          <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                            {t('production.stepName')}
                          </th>
                          <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                            {t('production.estimatedTime')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {!product.steps?.length ? (
                          <tr>
                            <td colSpan={3} className="p-density-md text-on-surface-variant">
                              {t('production.noSteps')}
                            </td>
                          </tr>
                        ) : (
                          [...product.steps]
                            .sort((a, b) => a.sequenceOrder - b.sequenceOrder)
                            .map((step) => (
                              <tr key={step.id}>
                                <td className="p-density-md tabular-nums">{step.sequenceOrder}</td>
                                <td className="p-density-md">{step.stepName}</td>
                                <td className="p-density-md tabular-nums">
                                  {t('production.estimatedTimeValue', {
                                    hours: formatNumber(step.estimatedTimeHours, language, 1),
                                  })}
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              {product.updatedAt && product.updatedAt !== product.createdAt && (
                <p className="mt-4 font-body-sm text-body-sm text-on-surface-variant">
                  {t('production.updatedAt', { date: formatDate(product.updatedAt, language) })}
                </p>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
