export function getUnitLabel(unit, t) {
  const key = `production.units.${unit}`
  const translated = t(key)
  return translated === key ? unit : translated
}

export function formatQuantityWithUnit(quantity, unit, t) {
  if (quantity == null || quantity === '') return '—'
  const unitLabel = unit ? getUnitLabel(unit, t) : ''
  return unitLabel ? `${quantity} ${unitLabel}` : String(quantity)
}
