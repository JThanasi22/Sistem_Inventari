import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import ProductDetailModal from '../components/production/ProductDetailModal'
import { productsApi } from '../services/api'
import { useTranslation } from '../i18n'

function formatDate(dateStr, locale) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString(locale === 'sq' ? 'sq-AL' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function getErrorMessage(code, t) {
  const key = `production.errors.${code}`
  const translated = t(key)
  return translated === key ? t('auth.errors.request_failed') : translated
}

export default function ProductionPage() {
  const { t, language } = useTranslation()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewProductId, setViewProductId] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { products: list } = await productsApi.list()
      setProducts(list)
    } catch (err) {
      setError(getErrorMessage(err.code, t))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    loadData()
  }, [loadData])

  return (
    <main className="min-h-screen bg-background p-margin">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <nav aria-label="Breadcrumb" className="flex text-on-surface-variant font-label-sm text-label-sm mb-2">
            <ol className="flex items-center space-x-2">
              <li>{t('production.breadcrumbProduction')}</li>
              <li className="flex items-center space-x-2">
                <Icon name="chevron_right" className="text-[14px]" />
                <span className="text-on-surface font-semibold">{t('production.breadcrumbProducts')}</span>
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
          {t('production.createProduct')}
        </Link>
      </div>

      <div className="bg-surface border border-outline-variant rounded-lg overflow-hidden">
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
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.colTitle')}
                  </th>
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.colComponents')}
                  </th>
                  <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                    {t('production.colSteps')}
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
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-gutter text-center font-body-md text-body-md text-on-surface-variant">
                      {t('production.noProducts')}
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id} className="hover:bg-secondary-container/10 transition-colors">
                      <td className="p-density-md">
                        <div className="font-body-md text-on-surface font-semibold">{product.title}</div>
                        {product.description && (
                          <div className="text-label-sm text-on-surface-variant line-clamp-1">{product.description}</div>
                        )}
                      </td>
                      <td className="p-density-md font-body-md tabular-nums">{product.components.length}</td>
                      <td className="p-density-md font-body-md tabular-nums">{product.steps?.length ?? 0}</td>
                      <td className="p-density-md text-body-sm text-on-surface-variant">
                        {formatDate(product.createdAt, language)}
                      </td>
                      <td className="p-density-md text-right whitespace-nowrap">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setViewProductId(product.id)}
                            className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded transition-all"
                            title={t('production.viewProduct')}
                            aria-label={t('production.viewProduct')}
                          >
                            <Icon name="visibility" className="text-[18px]" />
                          </button>
                          <Link
                            to={`/production/${product.id}/edit`}
                            className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded transition-all inline-flex"
                            title={t('common.edit')}
                            aria-label={t('common.edit')}
                          >
                            <Icon name="edit" className="text-[18px]" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ProductDetailModal
        productId={viewProductId}
        open={Boolean(viewProductId)}
        onClose={() => setViewProductId(null)}
        onDeleted={loadData}
      />
    </main>
  )
}
