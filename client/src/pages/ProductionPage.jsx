import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import ProductDetailModal from '../components/production/ProductDetailModal'
import { articlesApi, productsApi } from '../services/api'
import { useTranslation } from '../i18n'

function getErrorMessage(code, t) {
  const key = `production.errors.${code}`
  const translated = t(key)
  return translated === key ? t('auth.errors.request_failed') : translated
}

export default function ProductionPage() {
  const { t } = useTranslation()

  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState('')

  const [finishedArticles, setFinishedArticles] = useState([])
  const [articlesLoading, setArticlesLoading] = useState(true)

  const [viewProductId, setViewProductId] = useState(null)

  const loadProducts = useCallback(async () => {
    setProductsLoading(true)
    setProductsError('')
    try {
      const { products: list } = await productsApi.list()
      setProducts(list)
    } catch (err) {
      setProductsError(getErrorMessage(err.code, t))
    } finally {
      setProductsLoading(false)
    }
  }, [t])

  const loadFinished = useCallback(async () => {
    setArticlesLoading(true)
    try {
      const { articles } = await articlesApi.list({ type: 'Finished' })
      setFinishedArticles(articles)
    } catch {
      setFinishedArticles([])
    } finally {
      setArticlesLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProducts()
    loadFinished()
  }, [loadProducts, loadFinished])

  return (
    <main className="min-h-screen bg-background p-margin">
      <div className="mb-6">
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

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-gutter items-start">
        {/* ── Product definitions ── */}
        <div className="bg-surface border border-outline-variant rounded-lg overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-gutter py-density-md border-b border-outline-variant">
            <h3 className="font-title-md text-title-md text-on-surface">{t('production.tableProductDefs')}</h3>
            <Link
              to="/production/new"
              className="flex items-center gap-2 px-3 py-1.5 bg-primary text-on-primary font-label-md text-label-md rounded hover:bg-primary-container transition-all"
            >
              <Icon name="add" />
              {t('production.createProduct')}
            </Link>
          </div>

          {productsLoading ? (
            <div className="p-gutter flex justify-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : productsError ? (
            <div className="p-gutter text-center">
              <p className="font-body-md text-body-md text-error mb-3">{productsError}</p>
              <button
                type="button"
                onClick={loadProducts}
                className="px-4 py-2 bg-primary text-on-primary rounded font-label-md text-label-md hover:bg-primary-container transition-all"
              >
                {t('production.retry')}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[420px]">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant">
                    <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                      {t('production.colTitle')}
                    </th>
                    <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase text-center">
                      {t('production.colComponents')}
                    </th>
                    <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase text-center">
                      {t('production.colSteps')}
                    </th>
                    <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase text-right">
                      {t('inventory.colActions')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-gutter text-center font-body-md text-body-md text-on-surface-variant">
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
                        <td className="p-density-md font-body-md tabular-nums text-center">{product.components.length}</td>
                        <td className="p-density-md font-body-md tabular-nums text-center">{product.steps?.length ?? 0}</td>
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

        {/* ── Finished articles ── */}
        <div className="bg-surface border border-outline-variant rounded-lg overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-gutter py-density-md border-b border-outline-variant">
            <h3 className="font-title-md text-title-md text-on-surface">{t('production.tableFinishedGoods')}</h3>
            <Link
              to="/inventory/new/edit"
              className="flex items-center gap-2 px-3 py-1.5 border border-outline text-on-surface font-label-md text-label-md rounded hover:bg-surface-container-low transition-all"
            >
              <Icon name="add" />
              {t('inventory.addProduct')}
            </Link>
          </div>

          {articlesLoading ? (
            <div className="p-gutter flex justify-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[420px]">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant">
                    <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">
                      {t('inventory.colProductName')}
                    </th>
                    <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase text-right">
                      {t('inventory.colCurrentStock')}
                    </th>
                    <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase text-right">
                      {t('productEdit.minThreshold')}
                    </th>
                    <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase text-right">
                      {t('inventory.colActions')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {finishedArticles.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-gutter text-center font-body-md text-body-md text-on-surface-variant">
                        {t('production.noFinishedGoods')}
                      </td>
                    </tr>
                  ) : (
                    finishedArticles.map((article) => {
                      const belowMin = article.minStock > 0 && article.quantityOnHand < article.minStock
                      return (
                        <tr key={article.id} className={`transition-colors ${belowMin ? 'bg-error-container/10 hover:bg-error-container/20' : 'hover:bg-secondary-container/10'}`}>
                          <td className="p-density-md">
                            <div className="font-body-md text-on-surface font-semibold">{article.name}</div>
                            {article.description && (
                              <div className="text-label-sm text-on-surface-variant line-clamp-1">{article.description}</div>
                            )}
                            <div className="text-label-sm font-data-mono text-on-surface-variant">{article.sku}</div>
                          </td>
                          <td className={`p-density-md text-right tabular-nums font-semibold ${belowMin ? 'text-error' : 'text-on-surface'}`}>
                            {article.quantityOnHand.toLocaleString()}
                            <span className="font-label-sm font-normal ml-1">{article.unitOfMeasure}</span>
                            {belowMin && <Icon name="warning" className="text-error text-[14px] ml-1 inline" />}
                          </td>
                          <td className="p-density-md text-right tabular-nums text-on-surface-variant text-body-sm">
                            {article.minStock > 0 ? (
                              <>
                                {article.minStock.toLocaleString()}
                                <span className="ml-1">{article.unitOfMeasure}</span>
                              </>
                            ) : (
                              <span className="text-outline">—</span>
                            )}
                          </td>
                          <td className="p-density-md text-right">
                            <Link
                              to={`/inventory/${article.id}/edit`}
                              className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded transition-all inline-flex"
                              title={t('common.edit')}
                              aria-label={t('common.edit')}
                            >
                              <Icon name="edit" className="text-[18px]" />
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
      </div>

      <ProductDetailModal
        productId={viewProductId}
        open={Boolean(viewProductId)}
        onClose={() => setViewProductId(null)}
        onDeleted={() => { loadProducts(); setViewProductId(null) }}
        onProduced={() => { loadFinished() }}
      />
    </main>
  )
}
