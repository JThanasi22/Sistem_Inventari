import * as XLSX from 'xlsx'

const STOCK_COLUMNS = ['sku', 'name', 'category', 'dimensions', 'currentStock', 'stockLimit']
const ORDER_COLUMNS = ['orderId', 'productSku', 'quantity', 'status', 'expectedDate']
const SUPPLIER_COLUMNS = ['supplierName', 'contactEmail', 'productSku', 'leadTimeDays']

const MOCK_PENDING_ORDERS = [
  {
    orderId: 'PO-2026-001',
    productSku: 'AL-6061-B-050',
    quantity: '500 kg',
    status: 'Pending',
    expectedDate: '2026-06-15',
  },
  {
    orderId: 'PO-2026-002',
    productSku: 'CS-A36-C-200',
    quantity: '200 pcs',
    status: 'Awaiting approval',
    expectedDate: '2026-07-01',
  },
]

const MOCK_SUPPLIERS = [
  {
    supplierName: 'SteelWorks International',
    contactEmail: 'supply@steelworks.com',
    productSku: 'SS-304L-P-025',
    leadTimeDays: '14',
  },
  {
    supplierName: 'AluMet Trading',
    contactEmail: 'orders@alumet.com',
    productSku: 'AL-6061-B-050',
    leadTimeDays: '21',
  },
  {
    supplierName: 'Titan Alloys Corp',
    contactEmail: 'procurement@titanalloys.com',
    productSku: 'TI-GR5-S-010',
    leadTimeDays: '45',
  },
]

function isLowStock(product) {
  if (product.status === 'low-stock' || product.status === 'reorder-warning') return true
  if (product.currentStockNum != null && product.minThreshold != null) {
    return product.currentStockNum < product.minThreshold
  }
  return false
}

function alignRow(record, columns, uniqueKeys) {
  const normalized = Array(uniqueKeys.length).fill('')
  columns.forEach((key, columnIndex) => {
    const headerIndex = uniqueKeys.indexOf(key)
    if (headerIndex >= 0) normalized[headerIndex] = String(record[columnIndex] ?? '')
  })
  return normalized
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export function getExportData(subsets, products, labels) {
  const selectedKeys = []
  const rows = []

  if (subsets.subsetAllStock) {
    selectedKeys.push(...STOCK_COLUMNS)
    products.forEach((product) => {
      rows.push([
        product.sku,
        product.name,
        product.category,
        product.dimensions,
        product.currentStock,
        product.stockLimit,
      ])
    })
  }

  if (subsets.subsetLowStock) {
    selectedKeys.push(...STOCK_COLUMNS)
    products.filter(isLowStock).forEach((product) => {
      rows.push([
        product.sku,
        product.name,
        product.category,
        product.dimensions,
        product.currentStock,
        product.stockLimit,
      ])
    })
  }

  if (subsets.subsetPendingOrders) {
    selectedKeys.push(...ORDER_COLUMNS)
    MOCK_PENDING_ORDERS.forEach((order) => {
      rows.push(ORDER_COLUMNS.map((key) => order[key] ?? ''))
    })
  }

  if (subsets.subsetSupplier) {
    selectedKeys.push(...SUPPLIER_COLUMNS)
    MOCK_SUPPLIERS.forEach((supplier) => {
      rows.push(SUPPLIER_COLUMNS.map((key) => supplier[key] ?? ''))
    })
  }

  const uniqueKeys = [...new Set(selectedKeys)]
  const headers = uniqueKeys.map((key) => labels[key] ?? key)

  if (!uniqueKeys.length) {
    return { headers: [], rows: [] }
  }

  const onlyStock =
    uniqueKeys.every((key) => STOCK_COLUMNS.includes(key)) &&
    !subsets.subsetPendingOrders &&
    !subsets.subsetSupplier

  if (onlyStock) {
    return { headers, rows }
  }

  let rowIndex = 0
  const alignedRows = []

  if (subsets.subsetAllStock) {
    products.forEach(() => {
      alignedRows.push(alignRow(rows[rowIndex], STOCK_COLUMNS, uniqueKeys))
      rowIndex += 1
    })
  }

  if (subsets.subsetLowStock) {
    products.filter(isLowStock).forEach(() => {
      alignedRows.push(alignRow(rows[rowIndex], STOCK_COLUMNS, uniqueKeys))
      rowIndex += 1
    })
  }

  if (subsets.subsetPendingOrders) {
    MOCK_PENDING_ORDERS.forEach(() => {
      alignedRows.push(alignRow(rows[rowIndex], ORDER_COLUMNS, uniqueKeys))
      rowIndex += 1
    })
  }

  if (subsets.subsetSupplier) {
    MOCK_SUPPLIERS.forEach(() => {
      alignedRows.push(alignRow(rows[rowIndex], SUPPLIER_COLUMNS, uniqueKeys))
      rowIndex += 1
    })
  }

  return { headers, rows: alignedRows }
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
