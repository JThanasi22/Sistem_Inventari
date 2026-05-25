import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Workbook } from '@fortune-sheet/react'
import '@fortune-sheet/react/dist/index.css'
import Icon from '../ui/Icon'
import { useTranslation } from '../../i18n'
import {
  attachColumnAutoFitListeners,
  autoFitAllColumns,
  autoFitSelectedColumns,
} from '../../utils/excelColumnAutoFit'
import {
  fortuneSheetDataToXlsxBlob,
  normalizeInitialData,
  triggerBlobDownload,
} from '../../utils/spreadsheetData'

function ExcelEditorInner({
  initialData,
  onChange,
  readOnly = false,
  showDownload = false,
  downloadFileName = 'export.xlsx',
  onDownload,
  hasHeaderRow = true,
}) {
  const { language, t } = useTranslation()
  const workbookRef = useRef(null)
  const hostRef = useRef(null)
  const sheetDataRef = useRef(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const initialSheetData = useMemo(
    () => normalizeInitialData(initialData, { hasHeaderRow }),
    [initialData, hasHeaderRow],
  )

  useEffect(() => {
    sheetDataRef.current = initialSheetData
  }, [initialSheetData])

  const handleChange = useCallback((data) => {
    sheetDataRef.current = data
    onChangeRef.current?.(data)
  }, [])

  const handleAutoFitColumn = useCallback(() => {
    autoFitSelectedColumns(workbookRef.current)
  }, [])

  const handleAutoFitAll = useCallback(() => {
    autoFitAllColumns(workbookRef.current)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      attachColumnAutoFitListeners(hostRef.current, workbookRef)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [])

  const handleDownload = useCallback(() => {
    try {
      const blob = fortuneSheetDataToXlsxBlob(sheetDataRef.current ?? initialSheetData)
      triggerBlobDownload(blob, downloadFileName)
      onDownload?.(sheetDataRef.current ?? initialSheetData, blob)
    } catch {
      return
    }
  }, [initialSheetData, downloadFileName, onDownload])

  return (
    <div className="flex flex-col w-full h-full min-h-0">
      <div className="flex shrink-0 items-center justify-end gap-2 px-gutter py-2 border-b border-outline-variant bg-surface-container-low">
        <button
          type="button"
          onClick={handleAutoFitColumn}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-sm text-label-sm hover:bg-surface-container transition-colors"
          title={t('excelEditor.autoFitColumn')}
        >
          <Icon name="width_wide" className="text-[18px]" />
          {t('excelEditor.autoFitColumnShort')}
        </button>
        <button
          type="button"
          onClick={handleAutoFitAll}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-sm text-label-sm hover:bg-surface-container transition-colors"
          title={t('excelEditor.autoFitAllColumns')}
        >
          <Icon name="view_column" className="text-[18px]" />
          {t('excelEditor.autoFitAllColumnsShort')}
        </button>
        {showDownload && (
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors"
          >
            <Icon name="download" className="text-[20px]" />
            {t('excelEditor.download')}
          </button>
        )}
      </div>
      <div
        ref={hostRef}
        className="flex-1 min-h-0 w-full fortune-sheet-host fortune-sheet-host--enhanced"
        lang={language === 'en' ? 'en' : 'sq'}
      >
        <Workbook
          ref={workbookRef}
          data={initialSheetData}
          onChange={handleChange}
          lang="en"
          showToolbar
          showFormulaBar
          showSheetTabs
          allowEdit={!readOnly}
          row={100}
          column={60}
          rowHeaderWidth={46}
          columnHeaderHeight={24}
          defaultColWidth={88}
          defaultRowHeight={22}
          defaultFontSize={11}
          devicePixelRatio={typeof window !== 'undefined' ? window.devicePixelRatio : 1}
        />
      </div>
    </div>
  )
}

export default function ExcelEditor(props) {
  const remountKey = useMemo(() => {
    try {
      return JSON.stringify(props.initialData ?? null)
    } catch {
      return 'default'
    }
  }, [props.initialData])

  return <ExcelEditorInner key={remountKey} {...props} />
}
