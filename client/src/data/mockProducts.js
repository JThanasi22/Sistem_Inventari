export const inventoryStats = {
  totalItems: 1482,
  totalItemsDelta: '+12 this week',
  lowStockAlerts: 14,
  inventoryValue: '$2.4M',
  inTransit: 82,
}

export const dashboardKpis = {
  stockValue: '$4,821,092',
  stockValueChange: '+4.2% vs last month',
  lowStockAlerts: 24,
  monthlyThroughput: '1.2k Tons',
  importExport: '840 Import / 360 Export',
}

export const alerts = [
  {
    id: 1,
    title: 'ST-402 Carbon Plate',
    time: '2m ago',
    message: 'Stock dropped below 500kg safety limit. Current: 420kg.',
    type: 'critical',
  },
  {
    id: 2,
    title: 'AL-90 Structural Beam',
    time: '45m ago',
    message: 'Critical: Only 12 units remaining in Warehouse B.',
    type: 'critical',
  },
  {
    id: 3,
    title: 'Quarterly Audit',
    time: '2h ago',
    message: 'Scheduled stock count for Copper alloys starts tomorrow.',
    type: 'info',
  },
]

export const products = [
  {
    id: 'ss-304l-p-025',
    sku: 'SS-304L-P-025',
    name: 'Grade A Stainless Steel Plate',
    subtitle: 'Hot Rolled Finish',
    category: 'Flat Products',
    dimensions: '2500 x 1250 x 2.5mm',
    currentStock: '1,240 kg',
    stockLimit: '500 kg',
    status: 'optimal',
    metalType: 'Stainless Steel',
    grade: '304L / UNS S30403',
    unitPrice: 2450,
    currentStockNum: 48.5,
    minThreshold: 12,
    unit: 'MT',
  },
  {
    id: 'al-6061-b-050',
    sku: 'AL-6061-B-050',
    name: 'Aluminum Round Bar 6061-T6',
    subtitle: 'Extruded Profile',
    category: 'Bar Products',
    dimensions: 'Ø 50mm x 6000mm',
    currentStock: '125 kg',
    stockLimit: '250 kg',
    status: 'low-stock',
    metalType: 'Aluminum',
    grade: '6061-T6',
    unitPrice: 890,
    currentStockNum: 125,
    minThreshold: 250,
    unit: 'KG',
  },
  {
    id: 'ti-gr5-s-010',
    sku: 'TI-GR5-S-010',
    name: 'Titanium Grade 5 Sheet',
    subtitle: 'Aerospace Grade',
    category: 'Specialty Alloys',
    dimensions: '1000 x 2000 x 1.0mm',
    currentStock: '42 units',
    stockLimit: '10 units',
    status: 'optimal',
    metalType: 'Titanium',
    grade: 'Grade 5',
    unitPrice: 5200,
    currentStockNum: 42,
    minThreshold: 10,
    unit: 'units',
  },
  {
    id: 'cs-a36-c-200',
    sku: 'CS-A36-C-200',
    name: 'Carbon Steel Channel A36',
    subtitle: 'Standard Structural',
    category: 'Structural',
    dimensions: '200 x 75 x 6000mm',
    currentStock: '85 pcs',
    stockLimit: '100 pcs',
    status: 'reorder-warning',
    metalType: 'Carbon Steel',
    grade: 'A36',
    unitPrice: 420,
    currentStockNum: 85,
    minThreshold: 100,
    unit: 'pcs',
  },
  {
    id: 'ss-316l-t-015',
    sku: 'SS-316L-T-015',
    name: 'Stainless Steel Tube 316L',
    subtitle: 'Seamless Marine Grade',
    category: 'Tubular Products',
    dimensions: 'Ø 15mm x 1.5wt x 6m',
    currentStock: '580m',
    stockLimit: '200m',
    status: 'optimal',
    metalType: 'Stainless Steel',
    grade: '316L',
    unitPrice: 185,
    currentStockNum: 580,
    minThreshold: 200,
    unit: 'LM',
  },
]

export function getProductById(id) {
  return products.find((p) => p.id === id)
}

export const syncHistory = [
  { file: 'inventory_audit_july.xlsx', time: '2 hours ago', type: 'import', status: 'success', rows: 8420 },
  { file: 'stock_export_q2.csv', time: 'Yesterday', type: 'export', status: 'success', rows: 3200 },
  { file: 'supplier_update.xlsx', time: '3 days ago', type: 'import', status: 'failed', rows: 0 },
]

export const fieldMappings = [
  { source: 'part_id_code', target: 'SKU Code', valid: true },
  { source: 'material_grade_desc', target: 'Grade/Specification', valid: true },
  { source: 'stock_q_curr', target: '', valid: false },
]
