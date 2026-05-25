import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import { useTranslation } from '../i18n'
import { alerts, products } from '../data/mockProducts'

export default function AlertsPage() {
  const { t } = useTranslation()
  const lowStockProducts = products.filter((p) => p.status !== 'optimal')

  return (
    <main className="ml-[260px] pt-16 min-h-screen bg-background p-margin">
      <div className="mb-6">
        <h2 className="font-headline-md text-headline-md text-on-surface">{t('alerts.title')}</h2>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">{t('alerts.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <div className="p-gutter border-b border-outline-variant flex justify-between items-center">
            <h3 className="font-headline-sm text-headline-sm">{t('alerts.activeAlerts')}</h3>
            <span className="bg-error text-on-error text-label-sm px-2 py-0.5 rounded-full">{t('alerts.newCount', { count: alerts.length })}</span>
          </div>
          <div className="divide-y divide-outline-variant">
            {alerts.map((alert) => (
              <div key={alert.id} className="p-gutter hover:bg-surface-container-low transition-colors">
                <div className="flex gap-3">
                  <div
                    className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${alert.type === 'critical' ? 'bg-error-container/30 text-error' : 'bg-secondary-container/30 text-on-secondary-container'}`}
                  >
                    <Icon name={alert.type === 'critical' ? 'priority_high' : 'event_repeat'} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start gap-4">
                      <span className="font-label-md text-label-md text-primary">{alert.title}</span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant shrink-0">{alert.time}</span>
                    </div>
                    <p className="text-body-sm text-on-surface-variant mt-1">{alert.message}</p>
                    <div className="mt-3 flex gap-3">
                      <button type="button" className="text-label-sm font-bold text-primary underline decoration-2 underline-offset-4">
                        {alert.type === 'critical' ? t('alerts.reorderNow') : t('alerts.viewSchedule')}
                      </button>
                      {alert.type === 'critical' && (
                        <button type="button" className="text-label-sm text-on-surface-variant">
                          {t('alerts.dismiss')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <div className="p-gutter border-b border-outline-variant">
            <h3 className="font-headline-sm text-headline-sm">{t('alerts.lowStockProducts')}</h3>
          </div>
          <div className="divide-y divide-outline-variant">
            {lowStockProducts.map((product) => (
              <Link
                key={product.id}
                to={`/inventory/${product.id}/edit`}
                className="p-gutter flex justify-between items-center hover:bg-surface-container-low transition-colors block"
              >
                <div>
                  <p className="font-label-md text-label-md text-on-surface">{product.name}</p>
                  <p className="font-data-mono text-data-mono text-on-surface-variant tabular-nums">{product.sku}</p>
                </div>
                <div className="text-right">
                  <p className="font-body-md font-semibold text-error tabular-nums">{product.currentStock}</p>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">
                    {t('alerts.limit')}: {product.stockLimit}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
