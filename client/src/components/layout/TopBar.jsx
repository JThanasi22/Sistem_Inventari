import { useTranslation } from '../../i18n'
import Icon from '../ui/Icon'

export default function TopBar({ title, searchPlaceholder, showTitle = false }) {
  const { t } = useTranslation()
  const placeholder = searchPlaceholder ?? t('topbar.searchPlaceholder')

  return (
    <header className="app-header">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        {showTitle && title && (
          <h2 className="font-headline-md text-headline-md font-bold text-primary mr-4 shrink-0">{title}</h2>
        )}
        <div className="relative w-full max-w-md">
          <Icon
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-medium"
          />
          <input
            type="text"
            placeholder={placeholder}
            className="w-full pl-10 pr-4 py-2 bg-surface-container-low border border-outline rounded-lg text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <div className="h-6 w-[1px] bg-outline-variant mx-2" />
        <button type="button" className="p-2 text-on-surface-variant hover:bg-surface-container-low rounded-full transition-all">
          <Icon name="account_circle" />
        </button>
      </div>
    </header>
  )
}
