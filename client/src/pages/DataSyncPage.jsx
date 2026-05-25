import { useCallback, useRef, useState } from 'react'
import ExcelEditorModal from '../components/excel/ExcelEditorModal'
import Icon from '../components/ui/Icon'
import { products } from '../data/mockProducts'
import { useTranslation } from '../i18n'
import { exportToCsv, exportToXlsx, getExportData } from '../utils/exportData'
import { parseImportFile, isAcceptedImportFile } from '../utils/fileParser'
import {
  SYSTEM_FIELDS,
  suggestFieldMapping,
  validateMappings,
  isMappingComplete,
} from '../utils/fieldMapping'

const MAPPING_STORAGE_KEY = 'dataSyncFieldMapping'

const exportSubsetOptions = [
  { key: 'subsetAllStock', labelKey: 'dataSync.subsetAllStock' },
  { key: 'subsetLowStock', labelKey: 'dataSync.subsetLowStock' },
  { key: 'subsetPendingOrders', labelKey: 'dataSync.subsetPendingOrders' },
  { key: 'subsetSupplier', labelKey: 'dataSync.subsetSupplier' },
]

const defaultExportSubsets = {
  subsetAllStock: true,
  subsetLowStock: false,
  subsetPendingOrders: false,
  subsetSupplier: false,
}

export default function DataSyncPage() {
  const { t } = useTranslation()
  const fileInputRef = useRef(null)
  const [uploadedFileName, setUploadedFileName] = useState('')
  const [rowCount, setRowCount] = useState(0)
  const [parsedRows, setParsedRows] = useState([])
  const [mappings, setMappings] = useState([])
  const [parsing, setParsing] = useState(false)
  const [parseError, setParseError] = useState('')
  const [importMessage, setImportMessage] = useState('')
  const [mappingSaved, setMappingSaved] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [exportSubsets, setExportSubsets] = useState(defaultExportSubsets)
  const [exportFormat, setExportFormat] = useState('xlsx')
  const [exportMessage, setExportMessage] = useState('')
  const [excelModalOpen, setExcelModalOpen] = useState(false)
  const [excelModalData, setExcelModalData] = useState(null)

  const buildColumnLabels = useCallback(
    () => ({
      sku: t('dataSync.exportColumns.sku'),
      name: t('dataSync.exportColumns.name'),
      category: t('dataSync.exportColumns.category'),
      dimensions: t('dataSync.exportColumns.dimensions'),
      currentStock: t('dataSync.exportColumns.currentStock'),
      stockLimit: t('dataSync.exportColumns.stockLimit'),
      orderId: t('dataSync.exportColumns.orderId'),
      productSku: t('dataSync.exportColumns.productSku'),
      quantity: t('dataSync.exportColumns.quantity'),
      status: t('dataSync.exportColumns.status'),
      expectedDate: t('dataSync.exportColumns.expectedDate'),
      supplierName: t('dataSync.exportColumns.supplierName'),
      contactEmail: t('dataSync.exportColumns.contactEmail'),
      leadTimeDays: t('dataSync.exportColumns.leadTimeDays'),
    }),
    [t],
  )

  const buildExportPayload = useCallback(() => {
    return getExportData(exportSubsets, products, buildColumnLabels())
  }, [exportSubsets, buildColumnLabels])

  const handleSubsetChange = (key) => (event) => {
    setExportSubsets((current) => ({ ...current, [key]: event.target.checked }))
    setExportMessage('')
  }

  const handleGenerateExport = () => {
    const { headers, rows } = buildExportPayload()
    if (!rows.length) {
      setExportMessage(t('dataSync.noDataToExport'))
      return
    }
    const filename = `inventory_export_${Date.now()}`
    if (exportFormat === 'csv') {
      exportToCsv(headers, rows, `${filename}.csv`)
    } else {
      exportToXlsx(headers, rows, `${filename}.xlsx`)
    }
    setExportMessage(t('dataSync.exportSuccess'))
  }

  const handleOpenInExcel = () => {
    const { headers, rows } = buildExportPayload()
    if (!rows.length) {
      setExportMessage(t('dataSync.noDataToExport'))
      return
    }
    setExcelModalData({ headers, rows, sheetName: t('dataSync.exportConfig') })
    setExcelModalOpen(true)
    setExportMessage('')
  }

  const handleFile = useCallback(
    async (file) => {
      if (!file) return
      setParseError('')
      setImportMessage('')
      setMappingSaved(false)

      if (!isAcceptedImportFile(file)) {
        setParseError(t('dataSync.invalidFile'))
        return
      }

      setParsing(true)
      try {
        const { headers, rows } = await parseImportFile(file)
        if (!headers.length) {
          setParseError(t('dataSync.invalidFile'))
          setUploadedFileName('')
          setRowCount(0)
          setParsedRows([])
          setMappings([])
          return
        }

        setUploadedFileName(file.name)
        setRowCount(rows.length)
        setParsedRows(rows)
        setMappings(suggestFieldMapping(headers))
      } catch (err) {
        const key =
          err?.message === 'FILE_TOO_LARGE'
            ? 'dataSync.fileTooLarge'
            : err?.message === 'INVALID_FILE'
              ? 'dataSync.invalidFile'
              : 'dataSync.invalidFile'
        setParseError(t(key))
        setUploadedFileName('')
        setRowCount(0)
        setParsedRows([])
        setMappings([])
      } finally {
        setParsing(false)
      }
    },
    [t],
  )

  const onFileInputChange = (e) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  const onDragOver = (e) => {
    e.preventDefault()
    setDragActive(true)
  }

  const onDragLeave = (e) => {
    e.preventDefault()
    setDragActive(false)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const onMappingChange = (source, target) => {
    setMappingSaved(false)
    setImportMessage('')
    setMappings((prev) =>
      validateMappings(
        prev.map((row) => (row.source === source ? { ...row, target } : row)),
      ),
    )
  }

  const onSaveMapping = () => {
    try {
      localStorage.setItem(MAPPING_STORAGE_KEY, JSON.stringify(mappings))
      setMappingSaved(true)
      setImportMessage('')
    } catch {
      setMappingSaved(false)
    }
  }

  const onExecuteImport = () => {
    const validated = validateMappings(mappings)
    if (!uploadedFileName || !parsedRows.length) {
      setImportMessage(t('dataSync.noFileSelected'))
      return
    }
    if (!isMappingComplete(validated)) {
      setMappings(validated)
      setImportMessage('')
      return
    }

    const payload = parsedRows.map((row) => {
      const record = {}
      validated.forEach((mapRow, index) => {
        if (mapRow.valid && mapRow.target) {
          record[mapRow.target] = row[index] ?? ''
        }
      })
      return record
    })

    console.log('Import preview', { file: uploadedFileName, rows: payload.length, payload })
    setImportMessage(t('dataSync.importReady', { count: payload.length }))
  }

  const validatedMappings = validateMappings(mappings)
  const canImport = uploadedFileName && rowCount > 0 && isMappingComplete(validatedMappings)

  return (
    <main className="p-margin min-h-screen">
      <div className="mx-auto space-y-6 animate-fade-in-up stagger-2">
        <h2 className="font-headline-md text-headline-md font-bold text-primary">{t('dataSync.title')}</h2>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 stagger-children">
          <div className="lg:col-span-7 space-y-6">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.csv"
              className="hidden"
              onChange={onFileInputChange}
            />
            <div
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click()
              }}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`bg-surface-container-lowest border-2 border-dashed p-10 rounded-lg text-center group transition-colors cursor-pointer ${
                dragActive ? 'border-primary bg-primary-fixed/10' : 'border-outline-variant hover:border-primary'
              }`}
            >
              <div className="w-16 h-16 bg-surface-container-low rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-fixed transition-colors">
                <Icon name="upload_file" className="text-primary text-[32px]" />
              </div>
              <h4 className="font-headline-sm text-headline-sm text-on-surface mb-2">{t('dataSync.dragDropTitle')}</h4>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-[340px] mx-auto mb-2">
                {t('dataSync.dragDropHint')}
              </p>
              {parsing && (
                <p className="font-label-md text-label-md text-primary mb-4">{t('dataSync.parsing')}</p>
              )}
              {uploadedFileName && !parsing && (
                <p className="font-label-md text-label-md text-primary mb-4">
                  {t('dataSync.fileUploaded', { name: uploadedFileName })}
                </p>
              )}
              {rowCount > 0 && !parsing && (
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
                  {t('dataSync.rowsDetected', { count: rowCount })}
                </p>
              )}
              {parseError && (
                <p className="font-label-md text-label-md text-error mb-4">{parseError}</p>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  fileInputRef.current?.click()
                }}
                className="bg-primary text-on-primary px-6 py-2 rounded font-label-md text-label-md hover:opacity-90 transition-all"
              >
                {t('dataSync.browseFiles')}
              </button>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
                <h3 className="font-headline-sm text-headline-sm text-primary">{t('dataSync.fieldMapping')}</h3>
                <span className="font-label-sm text-label-sm text-on-surface-variant italic">
                  {uploadedFileName ? uploadedFileName : t('dataSync.noFileSelected')}
                </span>
              </div>
              <div className="p-6">
                {mappings.length === 0 ? (
                  <p className="font-body-md text-body-md text-on-surface-variant text-center py-8">
                    {t('dataSync.noFileSelected')}
                  </p>
                ) : (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-outline-variant">
                        <th className="pb-3 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                          {t('dataSync.excelColumn')}
                        </th>
                        <th className="pb-3 px-4 text-center">
                          <Icon name="trending_flat" className="text-outline-variant" />
                        </th>
                        <th className="pb-3 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                          {t('dataSync.systemField')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {validatedMappings.map((row) => (
                        <tr key={row.source} className="hover:bg-surface-container-low transition-colors group">
                          <td className="py-3 font-data-mono text-data-mono text-on-surface tabular-nums">
                            {row.source}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Icon
                              name={row.valid ? 'check_circle' : 'error'}
                              className={`${row.valid ? 'text-primary' : 'text-error'} opacity-40 group-hover:opacity-100`}
                            />
                          </td>
                          <td className="py-3">
                            <select
                              value={row.target || ''}
                              onChange={(e) => onMappingChange(row.source, e.target.value)}
                              className={`w-full bg-transparent border rounded p-1 font-body-sm text-body-sm focus:ring-1 focus:ring-primary focus:border-primary ${row.valid ? 'border-outline' : 'border-2 border-error bg-error-container/20'}`}
                            >
                              <option value="">{t('dataSync.selectField')}</option>
                              {SYSTEM_FIELDS.map((opt) => (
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
                )}
                {mappingSaved && (
                  <p className="mt-4 font-label-sm text-label-sm text-primary">{t('dataSync.mappingSaved')}</p>
                )}
                {importMessage && (
                  <p className="mt-4 font-label-md text-label-md text-primary">{importMessage}</p>
                )}
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    disabled={mappings.length === 0}
                    onClick={onSaveMapping}
                    className="px-4 py-2 text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-low rounded disabled:opacity-40"
                  >
                    {t('dataSync.saveMapping')}
                  </button>
                  <button
                    type="button"
                    disabled={!canImport}
                    onClick={onExecuteImport}
                    className="px-6 py-2 bg-primary text-on-primary font-label-md text-label-md rounded shadow-sm hover:opacity-95 transition-all disabled:opacity-40"
                  >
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
                  <label className="block font-label-md text-label-md text-on-surface-variant mb-2">
                    {t('dataSync.dataSubset')}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {exportSubsetOptions.map(({ key, labelKey }) => (
                      <label
                        key={key}
                        className="flex items-center gap-2 p-2 border border-outline-variant rounded cursor-pointer hover:bg-surface-container-low"
                      >
                        <input
                          type="checkbox"
                          checked={exportSubsets[key]}
                          onChange={handleSubsetChange(key)}
                          className="text-primary rounded-sm"
                        />
                        <span className="font-body-sm text-body-sm">{t(labelKey)}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block font-label-md text-label-md text-on-surface-variant mb-2">
                    {t('dataSync.fileFormat')}
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="format"
                        checked={exportFormat === 'xlsx'}
                        onChange={() => setExportFormat('xlsx')}
                        className="text-primary"
                      />
                      <span className="font-body-sm text-body-sm">{t('dataSync.formatXlsx')}</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="format"
                        checked={exportFormat === 'csv'}
                        onChange={() => setExportFormat('csv')}
                        className="text-primary"
                      />
                      <span className="font-body-sm text-body-sm">{t('dataSync.formatCsv')}</span>
                    </label>
                  </div>
                </div>
                {exportMessage && (
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{exportMessage}</p>
                )}
                <button
                  type="button"
                  onClick={handleGenerateExport}
                  className="w-full bg-secondary text-on-secondary py-3 rounded font-label-md text-label-md flex items-center justify-center gap-2 hover:opacity-90 transition-all mt-4"
                >
                  <Icon name="file_download" className="text-[20px]" />
                  {t('dataSync.generateExport')}
                </button>
                <button
                  type="button"
                  onClick={handleOpenInExcel}
                  className="w-full border border-outline-variant text-on-surface py-3 rounded font-label-md text-label-md flex items-center justify-center gap-2 hover:bg-surface-container-low transition-all"
                >
                  <Icon name="table_chart" className="text-[20px]" />
                  {t('dataSync.openInExcel')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ExcelEditorModal
        open={excelModalOpen}
        onClose={() => setExcelModalOpen(false)}
        title={t('dataSync.exportConfig')}
        initialData={excelModalData}
      />
    </main>
  )
}
