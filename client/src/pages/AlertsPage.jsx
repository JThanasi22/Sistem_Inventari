import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import { useTranslation } from '../i18n'
import { articlesApi } from '../services/api'

export default function AlertsPage() {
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

  const emptyArticles = articles.filter((a) => a.minStock > 0 && a.quantityOnHand < a.minStock)

  return (
    <main className="min-h-screen bg-background p-margin">
      <div className="mb-6">
        <h2 className="font-headline-md text-headline-md text-on-surface">{t('alerts.title')}</h2>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">{t('alerts.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter stagger-children">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <div className="p-gutter border-b border-outline-variant flex justify-between items-center">
            <h3 className="font-headline-sm text-headline-sm">{t('alerts.activeAlerts')}</h3>
            <span className="bg-error text-on-error text-label-sm px-2 py-0.5 rounded-full">0</span>
          </div>
          <div className="p-gutter flex items-center justify-center min-h-[120px]">
            <p className="text-body-sm text-on-surface-variant">No active alerts</p>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <div className="p-gutter border-b border-outline-variant">
            <h3 className="font-headline-sm text-headline-sm">{t('alerts.lowStockProducts')}</h3>
          </div>
          {loading ? (
            <div className="p-gutter text-center text-body-sm text-on-surface-variant">Loading…</div>
          ) : emptyArticles.length === 0 ? (
            <div className="p-gutter flex items-center justify-center min-h-[120px]">
              <p className="text-body-sm text-on-surface-variant">No articles below minimum stock</p>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant">
              {emptyArticles.map((article) => (
                <Link
                  key={article.id}
                  to={`/inventory/${article.id}/edit`}
                  className="p-gutter flex justify-between items-center hover:bg-surface-container-low transition-colors block"
                >
                  <div>
                    <p className="font-label-md text-label-md text-on-surface">{article.name}</p>
                    <p className="font-data-mono text-data-mono text-on-surface-variant tabular-nums">{article.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-body-md font-semibold text-error tabular-nums">
                      {article.quantityOnHand} / {article.minStock} {article.unitOfMeasure}
                    </p>
                    <p className="font-label-sm text-label-sm text-error/70">
                      {t('alerts.limit')}: {article.minStock} {article.unitOfMeasure}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
