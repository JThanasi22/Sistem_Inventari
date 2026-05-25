import { useState } from 'react'
import { ExcelEditorModal } from '../components/excel'
import { useTranslation } from '../i18n'

const sampleData = {
  headers: ['SKU', 'Name', 'Quantity', 'Unit'],
  rows: [
    ['RAW-001', 'Steel coil', 120, 'kg'],
    ['FIN-042', 'Bracket assembly', 45, 'pcs'],
    ['SEM-010', 'Welded frame', 18, 'pcs'],
  ],
}

export default function ExcelEditorTestPage() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <main className="p-margin animate-fade-in-up">
      <h1 className="font-headline-md text-headline-md text-on-surface mb-2">{t('excelEditor.testPageTitle')}</h1>
      <p className="font-body-md text-body-md text-on-surface-variant mb-6">{t('excelEditor.testPageDescription')}</p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors"
      >
        {t('excelEditor.openEditor')}
      </button>
      <ExcelEditorModal
        open={open}
        onClose={() => setOpen(false)}
        title={t('excelEditor.title')}
        initialData={sampleData}
        downloadFileName="inventory-sample.xlsx"
      />
    </main>
  )
}
