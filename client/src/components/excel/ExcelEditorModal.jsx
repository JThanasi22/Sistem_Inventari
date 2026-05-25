import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from '../ui/Icon'
import { useExcelEditor } from '../../context/ExcelEditorContext'
import { useTranslation } from '../../i18n'
import {
  fortuneSheetDataToXlsxBlob,
  triggerBlobDownload,
} from '../../utils/spreadsheetData'
import ExcelEditor from './ExcelEditor'

export default function ExcelEditorModal({
  open,
  onClose,
  title,
  initialData,
  onDownload,
  readOnly = false,
  downloadFileName = 'export.xlsx',
}) {
  const { t } = useTranslation()
  const { setIsOpen: setExcelEditorOpen } = useExcelEditor()
  const sheetDataRef = useRef(null)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    setExcelEditorOpen(open)
    return () => setExcelEditorOpen(false)
  }, [open, setExcelEditorOpen])

  useEffect(() => {
    if (!feedback) return undefined
    const timer = window.setTimeout(() => setFeedback(null), 3000)
    return () => window.clearTimeout(timer)
  }, [feedback])

  const handleSheetChange = useCallback((data) => {
    sheetDataRef.current = data
  }, [])

  const handleDownload = useCallback(() => {
    const data = sheetDataRef.current
    if (!data) {
      setFeedback({ type: 'error', message: t('excelEditor.downloadError') })
      return
    }
    try {
      const blob = fortuneSheetDataToXlsxBlob(data)
      triggerBlobDownload(blob, downloadFileName)
      onDownload?.(data, blob)
      setFeedback({ type: 'success', message: t('excelEditor.downloadSuccess') })
    } catch {
      setFeedback({ type: 'error', message: t('excelEditor.downloadError') })
    }
  }, [downloadFileName, onDownload, t])

  const handleClose = useCallback(() => {
    setFeedback(null)
    sheetDataRef.current = null
    onClose()
  }, [onClose])

  if (!open) {
    return null
  }

  const modalTitle = title || t('excelEditor.defaultTitle')

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-surface-container-lowest animate-fade-in-up">
      <div className="shrink-0 p-gutter border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-headline-sm text-headline-sm text-on-surface">{modalTitle}</h2>
        <div className="flex items-center gap-2">
          {feedback && (
            <span
              className={`font-label-sm text-label-sm px-3 py-1 rounded-lg border ${
                feedback.type === 'success'
                  ? 'bg-on-primary-fixed-variant/10 text-on-primary-fixed-variant border-on-primary-fixed-variant/20'
                  : 'bg-error-container/20 text-error border-error/20'
              }`}
            >
              {feedback.message}
            </span>
          )}
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors"
          >
            <Icon name="download" className="text-[20px]" />
            {t('excelEditor.download')}
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-label-md text-label-md hover:bg-surface-container transition-colors"
          >
            <Icon name="close" className="text-[20px]" />
            {t('excelEditor.close')}
          </button>
        </div>
      </div>
      <div className="flex-1 min-h-0 overflow-hidden">
        <ExcelEditor
          key={open ? JSON.stringify(initialData ?? null) : 'closed'}
          initialData={initialData}
          onChange={handleSheetChange}
          readOnly={readOnly}
        />
      </div>
    </div>
  )
}
