import { useTranslation } from '../../i18n'

const variants = {
  optimal: 'bg-on-primary-fixed-variant/10 text-on-primary-fixed-variant border-on-primary-fixed-variant/20',
  'low-stock': 'bg-error-container text-error border-error/20',
  'reorder-warning': 'bg-secondary-fixed text-on-secondary-container border-outline-variant',
}

const statusKeys = {
  optimal: 'status.optimal',
  'low-stock': 'status.lowStock',
  'reorder-warning': 'status.reorderWarning',
}

export default function StatusBadge({ status }) {
  const { t } = useTranslation()
  const labelKey = statusKeys[status]

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded font-label-sm text-label-sm border ${variants[status] || variants.optimal}`}
    >
      {labelKey ? t(labelKey) : status}
    </span>
  )
}
