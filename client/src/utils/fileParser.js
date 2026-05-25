import * as XLSX from 'xlsx'

const MAX_FILE_BYTES = 250 * 1024 * 1024
const ACCEPTED_EXTENSIONS = ['.xlsx', '.csv']

export function isAcceptedImportFile(file) {
  if (!file?.name) return false
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
  return ACCEPTED_EXTENSIONS.includes(ext)
}

export async function parseImportFile(file) {
  if (!file) throw new Error('NO_FILE')
  if (file.size > MAX_FILE_BYTES) throw new Error('FILE_TOO_LARGE')
  if (!isAcceptedImportFile(file)) throw new Error('INVALID_FILE')

  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array', raw: false })
  const sheetName = workbook.SheetNames[0]
  if (!sheetName) return { headers: [], rows: [] }

  const sheet = workbook.Sheets[sheetName]
  const grid = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' })
  if (!grid.length) return { headers: [], rows: [] }

  const headers = grid[0].map((cell) => String(cell ?? '').trim())
  const rows = grid.slice(1).filter((row) => row.some((cell) => String(cell ?? '').trim() !== ''))

  return { headers, rows }
}
