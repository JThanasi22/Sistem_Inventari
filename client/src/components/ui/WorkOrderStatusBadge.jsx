import { useTranslation } from '../../i18n'

const variants = {
  Draft: 'bg-surface-container-high text-on-surface-variant border-outline-variant',
  In_Progress: 'bg-secondary-container/30 text-on-secondary-container border-outline-variant',
  Completed: 'bg-on-primary-fixed-variant/10 text-on-primary-fixed-variant border-on-primary-fixed-variant/20',
}

const statusKeys = {
  Draft: 'production.statusDraft',
  In_Progress: 'production.statusInProgress',
  Completed: 'production.statusCompleted',
}

export default function WorkOrderStatusBadge({ status }) {
  const { t } = useTranslation()
  const labelKey = statusKeys[status]

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded font-label-sm text-label-sm border ${variants[status] || variants.Draft}`}
    >
      {labelKey ? t(labelKey) : status}
    </span>
  )
}
