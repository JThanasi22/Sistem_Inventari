import { useTranslation } from '../../i18n'
import Icon from '../ui/Icon'

export default function TopBar({ title, searchPlaceholder, showTitle = false }) {
  const { t } = useTranslation()
  const placeholder = searchPlaceholder ?? t('topbar.searchPlaceholder')

  return (
    <header className="fixed top-0 right-0 left-[260px] h-16 bg-surface border-b border-outline-variant flex justify-between items-center px-gutter z-40">
      <div className="flex items-center gap-4 flex-1">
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
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="flex items-center gap-2 px-4 py-1.5 bg-surface-container-low text-primary font-label-md text-label-md rounded border border-outline hover:bg-surface-container-high transition-all"
        >
          <Icon name="sync" />
          {t('topbar.syncData')}
        </button>
        <button
          type="button"
          className="flex items-center gap-2 px-4 py-1.5 bg-primary text-on-primary font-label-md text-label-md rounded hover:bg-primary-container transition-all"
        >
          <Icon name="description" />
          {t('topbar.exportExcel')}
        </button>
        <div className="h-6 w-[1px] bg-outline-variant mx-2" />
        <button type="button" className="p-2 text-on-surface-variant hover:bg-surface-container-low rounded-full transition-all relative">
          <Icon name="notifications" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full" />
        </button>
        <button type="button" className="p-2 text-on-surface-variant hover:bg-surface-container-low rounded-full transition-all">
          <Icon name="account_circle" />
        </button>
      </div>
    </header>
  )
}
