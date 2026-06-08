import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import { useTranslation } from '../i18n'
import { articlesApi } from '../services/api'

export default function DashboardPage() {
  const { t } = useTranslation()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    articlesApi
      .list()
      .then((data) => setArticles(data.articles ?? []))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false))
  }, [])

  const totalValue = articles.reduce((acc, a) => acc + a.quantityOnHand * a.averageUnitCost, 0)
  const lowStockCount = articles.filter((a) => a.minStock > 0 && a.quantityOnHand < a.minStock).length
  const lowestStock = [...articles]
    .filter((a) => a.minStock > 0 && a.quantityOnHand < a.minStock)
    .sort((a, b) => a.quantityOnHand - a.minStock - (b.quantityOnHand - b.minStock))
    .slice(0, 5)

  const chartBars = [
    { labelKey: 'dashboard.steel', height: '85%', fill: '75%' },
    { labelKey: 'dashboard.aluminum', height: '60%', fill: '66%' },
    { labelKey: 'dashboard.copper', height: '45%', fill: '50%' },
    { labelKey: 'dashboard.nickel', height: '30%', fill: '33%' },
  ]

  const quickActions = [
    { icon: 'upload_file', labelKey: 'dashboard.importExcel' },
    { icon: 'download_for_offline', labelKey: 'dashboard.exportCsv' },
    { icon: 'inventory', labelKey: 'dashboard.stockCount' },
    { icon: 'local_shipping', labelKey: 'dashboard.scheduleLog' },
  ]

  return (
    <main className="pt-margin px-gutter pb-margin min-h-screen bg-background">
      <div className="grid grid-cols-12 gap-gutter stagger-children">
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-gutter">
          <div className="bg-surface-container-lowest border border-outline-variant p-margin rounded-xl shadow-sm relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="font-headline-lg text-headline-lg mb-2">{t('dashboard.title')}</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter stagger-children">
            <div className="bg-surface-container-lowest border border-outline-variant p-gutter rounded-lg">
              <div className="flex items-center gap-2 text-on-surface-variant mb-2">
                <Icon name="payments" className="text-[18px]" />
                <span className="font-label-md text-label-md">{t('dashboard.totalStockValue')}</span>
              </div>
              <div className="font-headline-md text-headline-md text-primary">
                {loading ? '—' : `$${totalValue.toLocaleString('en', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
              </div>
            </div>

            <div className="bg-error-container/20 border border-error p-gutter rounded-lg">
              <div className="flex items-center gap-2 text-error mb-2">
                <Icon name="warning" className="text-[18px]" filled />
                <span className="font-label-md text-label-md">{t('dashboard.lowStockAlerts')}</span>
              </div>
              <div className="font-headline-md text-headline-md text-error">
                {loading ? '—' : lowStockCount} {t('common.items')}
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant p-gutter rounded-lg">
              <div className="flex items-center gap-2 text-on-surface-variant mb-2">
                <Icon name="inventory_2" className="text-[18px]" />
                <span className="font-label-md text-label-md">{t('inventory.totalItems')}</span>
              </div>
              <div className="font-headline-md text-headline-md text-primary">
                {loading ? '—' : articles.length}
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant p-margin rounded-xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-sm text-headline-sm">{t('dashboard.stockByCategory')}</h3>
              <div className="flex gap-2">
                <button type="button" className="px-3 py-1 font-label-md text-label-md bg-surface-container-high rounded border border-outline-variant">
                  {t('common.week')}
                </button>
                <button type="button" className="px-3 py-1 font-label-md text-label-md border border-outline-variant">
                  {t('common.month')}
                </button>
              </div>
            </div>
            <div className="h-[240px] flex items-end justify-around gap-4 px-4">
              {chartBars.map((bar) => (
                <div key={bar.labelKey} className="flex flex-col items-center w-full gap-2">
                  <div
                    className="w-full bg-primary-container/20 border-x border-t border-primary-container relative group rounded-t-lg"
                    style={{ height: bar.height }}
                  >
                    <div
                      className="absolute inset-x-0 bottom-0 bg-primary rounded-t-sm group-hover:opacity-80 transition-all"
                      style={{ height: bar.fill }}
                    />
                  </div>
                  <span className="font-label-md text-label-md text-on-surface-variant">{t(bar.labelKey)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 flex flex-col gap-gutter">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl flex flex-col flex-1">
            <div className="p-gutter border-b border-outline-variant flex justify-between items-center">
              <h3 className="font-headline-sm text-headline-sm">{t('dashboard.recentAlerts')}</h3>
            </div>
            <div className="flex-1 flex items-center justify-center p-gutter">
              <p className="text-body-sm text-on-surface-variant text-center">No alerts configured</p>
            </div>
            <Link
              to="/alerts"
              className="p-gutter text-center border-t border-outline-variant text-label-md text-primary font-bold hover:bg-surface-container-low transition-all block"
            >
              {t('dashboard.viewAllAlerts')}
            </Link>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
            <div className="p-gutter border-b border-outline-variant flex justify-between items-center">
              <h3 className="font-headline-sm text-headline-sm">{t('dashboard.lowStockItems')}</h3>
              <Link to="/inventory" className="text-primary font-label-sm text-label-sm hover:underline">
                {t('common.viewAll')}
              </Link>
            </div>
            <div className="divide-y divide-outline-variant">
              {loading ? (
                <div className="p-gutter text-center text-body-sm text-on-surface-variant">Loading…</div>
              ) : lowestStock.length === 0 ? (
                <div className="p-gutter text-center text-body-sm text-on-surface-variant">No articles below minimum stock</div>
              ) : (
                lowestStock.map((article) => (
                  <Link
                    key={article.id}
                    to={`/inventory/${article.id}/edit`}
                    className="p-gutter flex justify-between items-center hover:bg-surface-container-low transition-colors block"
                  >
                    <div>
                      <p className="font-label-md text-label-md text-on-surface">{article.name}</p>
                      <p className="font-data-mono text-data-mono text-on-surface-variant">{article.sku}</p>
                    </div>
                    <span className={`font-body-md font-semibold ${article.quantityOnHand === 0 ? 'text-error' : 'text-on-surface'}`}>
                      {article.quantityOnHand} {article.unitOfMeasure}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
