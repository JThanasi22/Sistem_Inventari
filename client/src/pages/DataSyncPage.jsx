import Icon from '../components/ui/Icon'
import { useTranslation } from '../i18n'
import { fieldMappings, syncHistory } from '../data/mockProducts'

const exportSubsets = [
  'dataSync.subsetAllStock',
  'dataSync.subsetLowStock',
  'dataSync.subsetPendingOrders',
  'dataSync.subsetSupplier',
]

const fieldTargetOptions = [
  { value: 'SKU Code', labelKey: 'dataSync.fieldSku' },
  { value: 'Grade/Specification', labelKey: 'dataSync.fieldGrade' },
  { value: 'Current Quantity', labelKey: 'dataSync.fieldQuantity' },
  { value: 'Safety Stock', labelKey: 'dataSync.fieldSafetyStock' },
]

function historyTypeLabel(t, type) {
  if (type === 'import') return t('dataSync.historyTypeImport')
  if (type === 'export') return t('dataSync.historyTypeExport')
  return type
}

function historyStatusLabel(t, status) {
  if (status === 'success') return t('dataSync.historyStatusSuccess')
  if (status === 'failed') return t('dataSync.historyStatusFailed')
  return status
}

export default function DataSyncPage() {
  const { t } = useTranslation()

  return (
    <>
      <header className="fixed top-0 right-0 left-[260px] h-16 bg-surface border-b border-outline-variant flex justify-between items-center px-gutter z-40">
        <div className="flex items-center gap-8">
          <h2 className="font-headline-md text-headline-md font-bold text-primary">{t('dataSync.title')}</h2>
          <div className="relative">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="text"
              placeholder={t('dataSync.searchPlaceholder')}
              className="bg-surface-container-low border border-outline-variant rounded-lg pl-10 pr-4 py-1.5 w-[320px] font-body-md text-body-md focus:outline-none focus:border-primary transition-all"
            />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button type="button" className="flex items-center gap-2 text-primary font-label-md text-label-md hover:bg-surface-container-low px-4 py-2 transition-all">
            <Icon name="sync" className="text-[20px]" />
            {t('dataSync.syncData')}
          </button>
          <button type="button" className="flex items-center gap-2 text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-low px-4 py-2 transition-all">
            <Icon name="description" className="text-[20px]" />
            {t('dataSync.exportExcel')}
          </button>
          <div className="h-6 w-[1px] bg-outline-variant mx-2" />
          <button type="button" className="p-2 hover:bg-surface-container-low rounded-full transition-all">
            <Icon name="notifications" className="text-on-surface-variant" />
          </button>
          <button type="button" className="p-2 hover:bg-surface-container-low rounded-full transition-all">
            <Icon name="account_circle" className="text-on-surface-variant" />
          </button>
        </div>
      </header>

      <main className="ml-[260px] pt-16 p-margin min-h-screen">
        <div className="max-w-[1200px] mx-auto space-y-6">
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-surface-container-lowest border border-outline-variant p-gutter rounded-lg">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                  <Icon name="hourglass_top" className="text-primary" />
                  <h3 className="font-headline-sm text-headline-sm text-primary">{t('dataSync.activeProcess')}</h3>
                </div>
                <span className="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-2 py-1 rounded">
                  {t('dataSync.complete', { percent: 78 })}
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
                {t('dataSync.processing')}: <span className="font-bold text-on-surface">inventory_q3_final.xlsx</span>{' '}
                {t('dataSync.rowsRemaining', { count: '14,202' })}
              </p>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full w-[78%] transition-all duration-1000" />
              </div>
            </div>
            <div className="bg-primary-container p-gutter rounded-lg flex flex-col justify-center border border-primary">
              <p className="font-label-md text-label-md text-on-primary-container uppercase tracking-wider mb-2">{t('dataSync.systemCapacity')}</p>
              <p className="font-headline-lg text-headline-lg text-white font-bold">
                12.4 GB <span className="text-on-primary-container text-body-md font-normal">/ 50 GB</span>
              </p>
              <div className="mt-4 flex gap-2">
                <div className="h-1 flex-1 bg-white/40 rounded" />
                <div className="h-1 flex-1 bg-white/40 rounded" />
                <div className="h-1 flex-1 bg-white/10 rounded" />
                <div className="h-1 flex-1 bg-white/10 rounded" />
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-surface-container-lowest border-2 border-dashed border-outline-variant p-10 rounded-lg text-center group hover:border-primary transition-colors cursor-pointer">
                <div className="w-16 h-16 bg-surface-container-low rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-fixed transition-colors">
                  <Icon name="upload_file" className="text-primary text-[32px]" />
                </div>
                <h4 className="font-headline-sm text-headline-sm text-on-surface mb-2">{t('dataSync.dragDropTitle')}</h4>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-[340px] mx-auto mb-6">{t('dataSync.dragDropHint')}</p>
                <button type="button" className="bg-primary text-on-primary px-6 py-2 rounded font-label-md text-label-md hover:opacity-90 transition-all">
                  {t('dataSync.browseFiles')}
                </button>
              </div>

              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
                  <h3 className="font-headline-sm text-headline-sm text-primary">{t('dataSync.fieldMapping')}</h3>
                  <span className="font-label-sm text-label-sm text-on-surface-variant italic">{t('dataSync.template')}</span>
                </div>
                <div className="p-6">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-outline-variant">
                        <th className="pb-3 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">{t('dataSync.excelColumn')}</th>
                        <th className="pb-3 px-4 text-center">
                          <Icon name="trending_flat" className="text-outline-variant" />
                        </th>
                        <th className="pb-3 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">{t('dataSync.systemField')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {fieldMappings.map((row) => (
                        <tr key={row.source} className="hover:bg-surface-container-low transition-colors group">
                          <td className="py-3 font-data-mono text-data-mono text-on-surface tabular-nums">{row.source}</td>
                          <td className="py-3 px-4 text-center">
                            <Icon
                              name={row.valid ? 'check_circle' : 'error'}
                              className={`${row.valid ? 'text-primary' : 'text-error'} opacity-40 group-hover:opacity-100`}
                            />
                          </td>
                          <td className="py-3">
                            <select
                              defaultValue={row.target || ''}
                              className={`w-full bg-transparent border rounded p-1 font-body-sm text-body-sm focus:ring-1 focus:ring-primary focus:border-primary ${row.valid ? 'border-outline' : 'border-2 border-error bg-error-container/20'}`}
                            >
                              {!row.valid && <option value="">{t('dataSync.selectField')}</option>}
                              {fieldTargetOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {t(opt.labelKey)}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="mt-6 flex justify-end gap-3">
                    <button type="button" className="px-4 py-2 text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-low rounded">
                      {t('dataSync.saveMapping')}
                    </button>
                    <button type="button" className="px-6 py-2 bg-primary text-on-primary font-label-md text-label-md rounded shadow-sm hover:opacity-95 transition-all">
                      {t('dataSync.executeImport')}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Icon name="ios_share" className="text-primary" />
                  <h3 className="font-headline-sm text-headline-sm text-primary">{t('dataSync.exportConfig')}</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block font-label-md text-label-md text-on-surface-variant mb-2">{t('dataSync.dataSubset')}</label>
                    <div className="grid grid-cols-2 gap-2">
                      {exportSubsets.map((labelKey, i) => (
                        <label key={labelKey} className="flex items-center gap-2 p-2 border border-outline-variant rounded cursor-pointer hover:bg-surface-container-low">
                          <input type="checkbox" defaultChecked={i === 0} className="text-primary rounded-sm" />
                          <span className="font-body-sm text-body-sm">{t(labelKey)}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block font-label-md text-label-md text-on-surface-variant mb-2">{t('dataSync.fileFormat')}</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input type="radio" name="format" defaultChecked className="text-primary" />
                        <span className="font-body-sm text-body-sm">{t('dataSync.formatXlsx')}</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="radio" name="format" className="text-primary" />
                        <span className="font-body-sm text-body-sm">{t('dataSync.formatCsv')}</span>
                      </label>
                    </div>
                  </div>
                  <button type="button" className="w-full bg-secondary text-on-secondary py-3 rounded font-label-md text-label-md flex items-center justify-center gap-2 hover:opacity-90 transition-all mt-4">
                    <Icon name="file_download" className="text-[20px]" />
                    {t('dataSync.generateExport')}
                  </button>
                </div>
              </div>

              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center">
                  <h3 className="font-headline-sm text-headline-sm text-primary">{t('dataSync.activityHistory')}</h3>
                  <button type="button" className="text-primary font-label-sm text-label-sm hover:underline">
                    {t('common.viewAll')}
                  </button>
                </div>
                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                  {syncHistory.map((item) => (
                    <div key={item.file} className="p-4 border-b border-outline-variant hover:bg-surface-container-low transition-all">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-label-md text-label-md text-on-surface truncate pr-4">{item.file}</span>
                        <span className="font-label-sm text-[10px] text-on-surface-variant shrink-0 uppercase">{item.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-label-sm text-[10px] px-2 py-0.5 rounded uppercase ${item.status === 'success' ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container text-error'}`}
                        >
                          {historyTypeLabel(t, item.type)} • {historyStatusLabel(t, item.status)}
                        </span>
                        {item.rows > 0 && (
                          <span className="font-data-mono text-[11px] text-on-surface-variant tabular-nums">
                            {item.rows.toLocaleString()} {t('common.rows')}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
