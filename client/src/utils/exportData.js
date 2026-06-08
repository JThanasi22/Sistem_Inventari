import * as XLSX from 'xlsx'

const STOCK_COLUMNS = ['sku', 'name', 'type', 'unitOfMeasure', 'quantityOnHand', 'averageUnitCost']

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export function getExportData(subsets, articles, labels) {
  const rows = []

  const stockArticles = subsets.subsetLowStock
    ? articles.filter((a) => a.quantityOnHand === 0)
    : subsets.subsetAllStock
      ? articles
      : []

  stockArticles.forEach((article) => {
    rows.push([
      article.sku,
      article.name,
      article.type,
      article.unitOfMeasure,
      article.quantityOnHand,
      article.averageUnitCost,
    ])
  })

  const headers = STOCK_COLUMNS.map((key) => labels[key] ?? key)
  return { headers, rows }
}

export function exportToCsv(headers, rows, filename = 'export.csv') {
  const escapeCell = (value) => {
    const text = String(value ?? '')
    if (text.includes(',') || text.includes('"') || text.includes('\n')) {
      return `"${text.replace(/"/g, '""')}"`
    }
    return text
  }

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  triggerDownload(blob, filename)
}

export function exportToXlsx(headers, rows, filename = 'export.xlsx') {
  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows])
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Export')
  const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  triggerDownload(blob, filename)
}
