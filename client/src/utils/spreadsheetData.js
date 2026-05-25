import * as XLSX from 'xlsx'
import { buildInitialColumnWidths } from './excelColumnAutoFit'

const HEADER_BG = '#dce3ec'
const HEADER_TEXT = '#1a1c1e'
const HEADER_BORDER = '#5c5f66'
const HEADER_BOTTOM_BORDER = '#45474f'
const HEADER_ROW_HEIGHT = 32

function scalarToCellValue(value) {
  if (value === null || value === undefined || value === '') {
    return null
  }
  if (typeof value === 'number' && !Number.isNaN(value)) {
    return { v: value, m: String(value), ct: { fa: 'General', t: 'n' } }
  }
  const str = String(value)
  const num = Number(str)
  if (str !== '' && !Number.isNaN(num) && str.trim() === String(num)) {
    return { v: num, m: str, ct: { fa: 'General', t: 'n' } }
  }
  return { v: str, m: str, ct: { fa: 'General', t: 'g' } }
}

function applyHeaderCellStyle(cellValue) {
  if (!cellValue) return cellValue
  return {
    ...cellValue,
    bl: 1,
    bg: HEADER_BG,
    fc: HEADER_TEXT,
    fs: 11,
    ht: 1,
    vt: 0,
  }
}

function buildHeaderBorderInfo(maxCol) {
  if (maxCol <= 0) return []
  return [
    {
      rangeType: 'range',
      borderType: 'border-all',
      style: '8',
      color: HEADER_BORDER,
      range: [{ row: [0, 0], column: [0, maxCol - 1] }],
    },
    {
      rangeType: 'range',
      borderType: 'border-bottom',
      style: '13',
      color: HEADER_BOTTOM_BORDER,
      range: [{ row: [0, 0], column: [0, maxCol - 1] }],
    },
  ]
}

function matrixFromSheet(sheet) {
  const { headers, rows } = fortuneSheetDataToRows([sheet])
  if (!headers.length && !rows.length) return []
  if (headers.some((value) => value !== '')) {
    return [headers, ...rows]
  }
  return rows.length ? rows : [headers]
}

function enhanceSheetPresentation(sheet, { hasHeaderRow = true } = {}) {
  if (!sheet || !hasHeaderRow) return sheet
  if (sheet.frozen?.type === 'row' && sheet.config?.rowlen?.[0] === HEADER_ROW_HEIGHT) {
    return sheet
  }
  const matrix = matrixFromSheet(sheet)
  const maxCol = matrix.reduce((max, row) => Math.max(max, row?.length ?? 0), 0)
  if (maxCol <= 0) return sheet

  const styledCelldata = (sheet.celldata || []).map((entry) => {
    if (entry.r !== 0) return entry
    return {
      ...entry,
      v: applyHeaderCellStyle(typeof entry.v === 'object' ? entry.v : scalarToCellValue(entry.v)),
    }
  })

  if (sheet.data?.length) {
    const nextData = sheet.data.map((row, rowIndex) => {
      if (rowIndex !== 0 || !row) return row
      return row.map((cell) => {
        if (cell == null) return cell
        if (typeof cell === 'object') {
          return applyHeaderCellStyle(cell)
        }
        return applyHeaderCellStyle(scalarToCellValue(cell))
      })
    })
    sheet.data = nextData
  }

  sheet.celldata = styledCelldata
  sheet.config = {
    ...(sheet.config || {}),
    rowlen: {
      ...(sheet.config?.rowlen || {}),
      0: HEADER_ROW_HEIGHT,
    },
    columnlen: {
      ...(sheet.config?.columnlen || {}),
      ...buildInitialColumnWidths(matrix, { headerRow: true }),
    },
    borderInfo: [...(sheet.config?.borderInfo || []), ...buildHeaderBorderInfo(maxCol)],
  }
  sheet.frozen = {
    type: 'row',
    range: { row_focus: 0, column_focus: 0 },
  }
  sheet.defaultRowHeight = sheet.defaultRowHeight ?? 22

  return sheet
}

function cellToScalar(cell) {
  if (cell === null || cell === undefined) return ''
  if (typeof cell !== 'object') return cell
  if (cell.v !== undefined && cell.v !== null && typeof cell.v === 'object' && 'v' in cell.v) {
    return cell.v.v ?? cell.v.m ?? ''
  }
  if (cell.v !== undefined && cell.v !== null) return cell.v
  return cell.m ?? ''
}

export function isSheetConfig(data) {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    typeof data[0] === 'object' &&
    data[0] !== null &&
    'name' in data[0]
  )
}

export function rowsToFortuneSheetData(headers, rows, sheetName = 'Sheet1') {
  const matrix = headers ? [headers, ...(rows || [])] : rows || []
  const celldata = []

  for (let r = 0; r < matrix.length; r += 1) {
    const row = matrix[r]
    if (!row) continue
    for (let c = 0; c < row.length; c += 1) {
      let cellValue = scalarToCellValue(row[c])
      if (cellValue) {
        if (headers && r === 0) {
          cellValue = applyHeaderCellStyle(cellValue)
        }
        celldata.push({ r, c, v: cellValue })
      }
    }
  }

  const maxCol = matrix.reduce((max, row) => Math.max(max, row?.length ?? 0), 0)

  return [
    enhanceSheetPresentation(
      {
        name: sheetName,
        celldata,
        row: Math.max(matrix.length + 20, 84),
        column: Math.max(maxCol + 5, 26),
        order: 0,
        status: 1,
      },
      { hasHeaderRow: Boolean(headers) },
    ),
  ]
}

export function normalizeInitialData(initialData, options = {}) {
  const { hasHeaderRow = true } = options

  if (!initialData) {
    return [{ name: 'Sheet1', celldata: [], row: 84, column: 26 }]
  }

  if (isSheetConfig(initialData)) {
    return initialData
  }

  if (typeof initialData === 'object' && !Array.isArray(initialData)) {
    if (initialData.sheets && isSheetConfig(initialData.sheets)) {
      return initialData.sheets
    }
    if (initialData.rows) {
      return rowsToFortuneSheetData(initialData.headers ?? null, initialData.rows, initialData.sheetName)
    }
  }

  if (Array.isArray(initialData) && (initialData.length === 0 || Array.isArray(initialData[0]))) {
    return rowsToFortuneSheetData(null, initialData)
  }

  return [{ name: 'Sheet1', celldata: [], row: 84, column: 26 }]
}

export function fortuneSheetDataToRows(sheetData) {
  const sheets = Array.isArray(sheetData) ? sheetData : [sheetData]
  const sheet = sheets[0]
  if (!sheet) {
    return { headers: [], rows: [] }
  }

  if (sheet.data && Array.isArray(sheet.data)) {
    const matrix = sheet.data.map((row) => (row || []).map((cell) => cellToScalar(cell)))
    while (matrix.length > 0 && matrix[matrix.length - 1].every((v) => v === '' || v == null)) {
      matrix.pop()
    }
    if (matrix.length === 0) {
      return { headers: [], rows: [] }
    }
    return { headers: matrix[0], rows: matrix.slice(1) }
  }

  const cellMap = new Map()
  let maxRow = 0
  let maxColumn = 0
  const source = sheet.celldata || []

  source.forEach(({ r, c, v }) => {
    cellMap.set(`${r}:${c}`, String(cellToScalar(v)))
    maxRow = Math.max(maxRow, r)
    maxColumn = Math.max(maxColumn, c)
  })

  const headers = []
  for (let columnIndex = 0; columnIndex <= maxColumn; columnIndex += 1) {
    headers.push(cellMap.get(`0:${columnIndex}`) ?? '')
  }

  const rows = []
  for (let rowIndex = 1; rowIndex <= maxRow; rowIndex += 1) {
    const row = []
    for (let columnIndex = 0; columnIndex <= maxColumn; columnIndex += 1) {
      row.push(cellMap.get(`${rowIndex}:${columnIndex}`) ?? '')
    }
    rows.push(row)
  }

  return { headers, rows }
}

export function arrayToXlsxBlob(headers, rows, sheetName = 'Sheet1') {
  const aoa = headers?.length ? [headers, ...(rows || [])] : rows || []
  const worksheet = XLSX.utils.aoa_to_sheet(aoa)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
  const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
  return new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
}

export function fortuneSheetDataToXlsxBlob(sheetData, sheetName = 'Sheet1') {
  const { headers, rows } = fortuneSheetDataToRows(sheetData)
  return arrayToXlsxBlob(headers, rows, sheetName)
}

export function triggerBlobDownload(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  URL.revokeObjectURL(url)
}
