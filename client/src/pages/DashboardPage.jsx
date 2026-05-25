import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import { useTranslation } from '../i18n'
import { alerts, dashboardKpis, products } from '../data/mockProducts'

export default function DashboardPage() {
  const { t } = useTranslation()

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
    <main className="ml-[260px] pt-24 px-gutter pb-margin">
      <div className="grid grid-cols-12 gap-gutter">
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-gutter">
          <div className="bg-surface-container-lowest border border-outline-variant p-margin rounded-xl shadow-sm relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="font-headline-lg text-headline-lg mb-2">{t('dashboard.title')}</h2>
              <p className="text-on-surface-variant font-body-md max-w-xl">{t('dashboard.subtitle')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            <div className="bg-surface-container-lowest border border-outline-variant p-gutter rounded-lg">
              <div className="flex items-center gap-2 text-on-surface-variant mb-2">
                <Icon name="payments" className="text-[18px]" />
                <span className="font-label-md text-label-md">{t('dashboard.totalStockValue')}</span>
              </div>
              <div className="font-headline-md text-headline-md text-primary">{dashboardKpis.stockValue}</div>
              <div className="flex items-center gap-1 text-green-600 font-label-sm mt-1">
                <Icon name="arrow_upward" className="text-[14px]" />
                <span>{dashboardKpis.stockValueChange}</span>
              </div>
            </div>

            <div className="bg-error-container/20 border border-error p-gutter rounded-lg">
              <div className="flex items-center gap-2 text-error mb-2">
                <Icon name="warning" className="text-[18px]" filled />
                <span className="font-label-md text-label-md">{t('dashboard.lowStockAlerts')}</span>
              </div>
              <div className="font-headline-md text-headline-md text-error">
                {dashboardKpis.lowStockAlerts} {t('common.items')}
              </div>
              <div className="text-on-error-container font-label-sm mt-1">{t('dashboard.immediateAction')}</div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant p-gutter rounded-lg">
              <div className="flex items-center gap-2 text-on-surface-variant mb-2">
                <Icon name="trending_up" className="text-[18px]" />
                <span className="font-label-md text-label-md">{t('dashboard.monthlyThroughput')}</span>
              </div>
              <div className="font-headline-md text-headline-md text-primary">{dashboardKpis.monthlyThroughput}</div>
              <div className="flex items-center gap-1 text-on-surface-variant font-label-sm mt-1">
                <Icon name="sync" className="text-[14px]" />
                <span>{dashboardKpis.importExport}</span>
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
          <div className="bg-surface-container-lowest border border-outline-variant p-gutter rounded-xl">
            <h3 className="font-label-md text-label-md text-on-surface-variant mb-4 uppercase tracking-wider">{t('dashboard.quickActions')}</h3>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((action) => (
                <Link
                  key={action.labelKey}
                  to="/import-export"
                  className="flex flex-col items-center justify-center gap-2 p-4 border border-outline-variant rounded-lg hover:bg-surface-container-low transition-all group"
                >
                  <Icon name={action.icon} className="text-primary text-[32px] group-hover:scale-110 transition-transform" />
                  <span className="font-label-md text-label-md">{t(action.labelKey)}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl flex flex-col flex-1">
            <div className="p-gutter border-b border-outline-variant flex justify-between items-center">
              <h3 className="font-headline-sm text-headline-sm">{t('dashboard.recentAlerts')}</h3>
              <span className="bg-error text-on-error text-label-sm px-2 py-0.5 rounded-full">{t('common.new')}</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {alerts.map((alert, i) => (
                <div
                  key={alert.id}
                  className={`p-gutter hover:bg-surface-container-low transition-colors cursor-pointer group ${i < alerts.length - 1 ? 'border-b border-outline-variant' : ''}`}
                >
                  <div className="flex gap-3">
                    <div
                      className={`w-10 h-10 rounded flex items-center justify-center ${alert.type === 'critical' ? 'bg-error-container/30 text-error' : 'bg-secondary-container/30 text-on-secondary-container'}`}
                    >
                      <Icon name={alert.type === 'critical' ? 'priority_high' : 'event_repeat'} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <span className="font-label-md text-label-md text-primary">{alert.title}</span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">{alert.time}</span>
                      </div>
                      <p className="text-body-sm text-on-surface-variant mt-1">{alert.message}</p>
                    </div>
                  </div>
                </div>
              ))}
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
              {products
                .filter((p) => p.status !== 'optimal')
                .map((product) => (
                  <Link
                    key={product.id}
                    to={`/inventory/${product.id}/edit`}
                    className="p-gutter flex justify-between items-center hover:bg-surface-container-low transition-colors block"
                  >
                    <div>
                      <p className="font-label-md text-label-md text-on-surface">{product.name}</p>
                      <p className="font-data-mono text-data-mono text-on-surface-variant">{product.sku}</p>
                    </div>
                    <span className="font-body-md font-semibold text-error">{product.currentStock}</span>
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
