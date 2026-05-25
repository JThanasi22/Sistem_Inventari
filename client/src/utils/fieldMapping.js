export const SYSTEM_FIELDS = [
  { value: 'sku', labelKey: 'dataSync.fieldSku' },
  { value: 'grade', labelKey: 'dataSync.fieldGrade' },
  { value: 'quantityOnHand', labelKey: 'dataSync.fieldQuantity' },
  { value: 'safetyStock', labelKey: 'dataSync.fieldSafetyStock' },
]

const HEADER_RULES = [
  { target: 'sku', patterns: [/sku/i, /part[_\s-]?id/i, /\bcode\b/i, /item[_\s-]?id/i, /product[_\s-]?id/i] },
  { target: 'grade', patterns: [/grade/i, /spec/i, /material/i, /\bname\b/i, /description/i] },
  { target: 'quantityOnHand', patterns: [/qty/i, /quantity/i, /on[_\s-]?hand/i, /stock[_\s-]?q/i, /current[_\s-]?stock/i] },
  { target: 'safetyStock', patterns: [/safety/i, /\bmin\b/i, /minimum/i, /threshold/i, /reorder/i] },
]

function normalizeHeader(header) {
  return String(header ?? '')
    .toLowerCase()
    .replace(/[\s_-]+/g, '')
}

function suggestTargetForHeader(header) {
  const normalized = normalizeHeader(header)
  if (!normalized) return ''

  for (const rule of HEADER_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(header) || pattern.test(normalized))) {
      return rule.target
    }
  }
  return ''
}

export function suggestFieldMapping(headers) {
  const usedTargets = new Set()

  return headers.map((source) => {
    let target = suggestTargetForHeader(source)
    if (target && usedTargets.has(target)) target = ''
    if (target) usedTargets.add(target)

    return {
      source,
      target,
      valid: Boolean(target),
    }
  })
}

export function validateMappings(mappings) {
  return mappings.map((row) => ({
    ...row,
    valid: Boolean(row.target) && SYSTEM_FIELDS.some((field) => field.value === row.target),
  }))
}

export function isMappingComplete(mappings) {
  const validated = validateMappings(mappings)
  const required = SYSTEM_FIELDS.map((field) => field.value)
  const mapped = new Set(validated.filter((row) => row.valid).map((row) => row.target))
  return required.every((target) => mapped.has(target))
}
