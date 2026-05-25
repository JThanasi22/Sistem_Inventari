const MIN_COL_WIDTH = 48
const MAX_COL_WIDTH = 420
const COL_PADDING = 22
const BORDER_HIT_PX = 8

let measureCanvas = null

function getMeasureContext() {
  if (!measureCanvas && typeof document !== 'undefined') {
    measureCanvas = document.createElement('canvas')
  }
  return measureCanvas?.getContext('2d') ?? null
}

export function measureCellTextWidth(text, fontSize = 11, bold = false) {
  const ctx = getMeasureContext()
  const value = String(text ?? '')
  if (!ctx) return value.length * (fontSize * 0.62)
  ctx.font = `${bold ? '700' : '400'} ${fontSize}px Consolas, "Courier New", monospace`
  return ctx.measureText(value).width
}

function getSheetColumnWidth(workbook, columnIndex, sheet) {
  const widths = workbook.getColumnWidth([columnIndex])
  if (widths?.[columnIndex]) return widths[columnIndex]
  const configWidth = sheet?.config?.columnlen?.[String(columnIndex)]
  if (configWidth) return configWidth
  return sheet?.defaultColWidth ?? 73
}

function getMaxUsedRow(workbook) {
  const sheet = workbook.getSheet()
  if (!sheet) return 0

  if (sheet.data?.length) {
    let maxRow = 0
    sheet.data.forEach((row, rowIndex) => {
      if (!row) return
      row.forEach((cell) => {
        if (cell == null) return
        const value = typeof cell === 'object' ? cell.m ?? cell.v : cell
        if (value !== '' && value != null) maxRow = Math.max(maxRow, rowIndex)
      })
    })
    return maxRow
  }

  let maxRow = 0
  ;(sheet.celldata || []).forEach(({ r, v }) => {
    const value = typeof v === 'object' ? v?.m ?? v?.v : v
    if (value !== '' && value != null) maxRow = Math.max(maxRow, r)
  })
  return maxRow
}

function getColumnCount(workbook) {
  const sheet = workbook.getSheet()
  if (!sheet) return 0
  if (sheet.data?.[0]?.length) return sheet.data[0].length
  let maxCol = 0
  ;(sheet.celldata || []).forEach(({ c }) => {
    maxCol = Math.max(maxCol, c)
  })
  return Math.max(maxCol + 1, sheet.column ?? 26)
}

export function calculateAutoColumnWidth(workbook, columnIndex) {
  const maxRow = getMaxUsedRow(workbook)
  let maxWidth = MIN_COL_WIDTH

  for (let rowIndex = 0; rowIndex <= maxRow; rowIndex += 1) {
    const display =
      workbook.getCellValue(rowIndex, columnIndex, { type: 'm' }) ??
      workbook.getCellValue(rowIndex, columnIndex)
    if (display === '' || display == null) continue
    const bold = rowIndex === 0
    maxWidth = Math.max(maxWidth, measureCellTextWidth(display, 11, bold) + COL_PADDING)
  }

  return Math.min(Math.ceil(maxWidth), MAX_COL_WIDTH)
}

export function autoFitColumn(workbook, columnIndex) {
  if (!workbook || columnIndex < 0) return
  const width = calculateAutoColumnWidth(workbook, columnIndex)
  workbook.setColumnWidth({ [String(columnIndex)]: width }, undefined, true)
}

export function autoFitAllColumns(workbook) {
  if (!workbook) return
  const columnCount = getColumnCount(workbook)
  const columnInfo = {}
  for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
    columnInfo[String(columnIndex)] = calculateAutoColumnWidth(workbook, columnIndex)
  }
  workbook.setColumnWidth(columnInfo, undefined, true)
}

export function autoFitSelectedColumns(workbook) {
  if (!workbook) return
  const selection = workbook.getSelection()
  if (!selection?.length) return
  const columnInfo = {}
  selection.forEach(({ column }) => {
    if (!column?.length) return
    const start = Math.min(column[0], column[1] ?? column[0])
    const end = Math.max(column[0], column[1] ?? column[0])
    for (let columnIndex = start; columnIndex <= end; columnIndex += 1) {
      columnInfo[String(columnIndex)] = calculateAutoColumnWidth(workbook, columnIndex)
    }
  })
  if (Object.keys(columnInfo).length) {
    workbook.setColumnWidth(columnInfo, undefined, true)
  }
}

function resolveColumnIndexFromX(workbook, clientX, headerElement) {
  const sheet = workbook.getSheet()
  if (!sheet || !headerElement) return -1

  const rect = headerElement.getBoundingClientRect()
  const scrollLeft = sheet.scrollLeft ?? 0
  let position = clientX - rect.left + scrollLeft
  const columnCount = getColumnCount(workbook)

  for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
    const width = getSheetColumnWidth(workbook, columnIndex, sheet)
    if (position <= width) return columnIndex
    position -= width
  }

  return Math.max(columnCount - 1, 0)
}

function resolveColumnBorderIndex(workbook, clientX, headerElement) {
  const sheet = workbook.getSheet()
  if (!sheet || !headerElement) return -1

  const rect = headerElement.getBoundingClientRect()
  const scrollLeft = sheet.scrollLeft ?? 0
  const pointerX = clientX - rect.left + scrollLeft
  const columnCount = getColumnCount(workbook)
  let edge = 0

  for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
    const width = getSheetColumnWidth(workbook, columnIndex, sheet)
    edge += width
    if (Math.abs(pointerX - edge) <= BORDER_HIT_PX) {
      return columnIndex
    }
  }

  return -1
}

export function attachColumnAutoFitListeners(hostElement, workbookRef) {
  if (!hostElement || !workbookRef) {
    return () => {}
  }

  const handleDoubleClick = (event) => {
    const workbook = workbookRef.current
    if (!workbook) return

    const resizeHandle = event.target.closest?.('.fortune-cols-change-size')
    const headerWrap = hostElement.querySelector('.fortune-col-header-wrap')
    if (!headerWrap) return

    const headerRect = headerWrap.getBoundingClientRect()
    const inHeaderBand =
      event.clientY >= headerRect.top &&
      event.clientY <= headerRect.bottom

    if (!inHeaderBand && !resizeHandle) return

    const columnIndex = resizeHandle
      ? resolveColumnIndexFromX(workbook, event.clientX, headerWrap)
      : resolveColumnBorderIndex(workbook, event.clientX, headerWrap)

    if (columnIndex < 0) return
    event.preventDefault()
    event.stopPropagation()
    autoFitColumn(workbook, columnIndex)
  }

  hostElement.addEventListener('dblclick', handleDoubleClick, true)

  return () => {
    hostElement.removeEventListener('dblclick', handleDoubleClick, true)
  }
}

export function buildInitialColumnWidths(matrix, { headerRow = true } = {}) {
  if (!matrix?.length) return {}

  const maxCols = matrix.reduce((max, row) => Math.max(max, row?.length ?? 0), 0)
  const columnlen = {}

  for (let columnIndex = 0; columnIndex < maxCols; columnIndex += 1) {
    let maxWidth = MIN_COL_WIDTH
    for (let rowIndex = 0; rowIndex < matrix.length; rowIndex += 1) {
      const value = matrix[rowIndex]?.[columnIndex]
      if (value === '' || value == null) continue
      const bold = headerRow && rowIndex === 0
      maxWidth = Math.max(maxWidth, measureCellTextWidth(value, 11, bold) + COL_PADDING)
    }
    columnlen[String(columnIndex)] = Math.min(Math.ceil(maxWidth), MAX_COL_WIDTH)
  }

  return columnlen
}
