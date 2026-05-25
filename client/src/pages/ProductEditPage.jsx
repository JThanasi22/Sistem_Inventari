import { useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import { useTranslation } from '../i18n'
import { getProductById } from '../data/mockProducts'

const adjustments = [
  { type: 'add', label: 'Import Batch #A92', detail: '+12.4 MT • 2h ago' },
  { type: 'remove', label: 'Sales Order #SO-4042', detail: '-4.2 MT • Yesterday' },
  { type: 'add', label: 'Return to Stock (Defect check)', detail: '+0.8 MT • 3 days ago' },
  { type: 'edit', label: 'Manual Correction', detail: '-0.1 MT • Oct 21' },
]

const metalOptions = [
  { value: 'Stainless Steel', labelKey: 'productEdit.metalStainless' },
  { value: 'Aluminum', labelKey: 'productEdit.metalAluminum' },
  { value: 'Carbon Steel', labelKey: 'productEdit.metalCarbon' },
  { value: 'Copper', labelKey: 'productEdit.metalCopper' },
  { value: 'Titanium', labelKey: 'productEdit.metalTitanium' },
]

const unitOptions = [
  { value: 'Metric Ton (MT)', labelKey: 'productEdit.unitMt' },
  { value: 'Kilogram (KG)', labelKey: 'productEdit.unitKg' },
  { value: 'Linear Meter (LM)', labelKey: 'productEdit.unitLm' },
  { value: 'Square Meter (SQM)', labelKey: 'productEdit.unitSqm' },
]

export default function ProductEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const product = getProductById(id) || {
    id: 'new',
    sku: '',
    name: '',
    subtitle: '',
    metalType: 'Stainless Steel',
    grade: '',
    unitPrice: 0,
    currentStockNum: 0,
    minThreshold: 0,
    unit: 'MT',
  }

  const displayName = product.id === 'new' ? t('productEdit.newProduct') : product.name

  return (
    <>
      <header className="fixed top-0 right-0 left-[260px] h-16 bg-surface border-b border-outline-variant flex justify-between items-center px-gutter z-40">
        <div className="flex items-center gap-4">
          <Icon name="search" className="text-primary cursor-pointer" />
          <input
            type="text"
            placeholder={t('productEdit.searchPlaceholder')}
            className="bg-transparent border-none focus:ring-0 text-body-md font-body-md w-64 outline-none"
          />
        </div>
        <div className="flex items-center gap-4">
          <button type="button" className="bg-primary text-on-primary font-label-md text-label-md px-4 py-2 rounded hover:bg-primary-container transition-all">
            {t('productEdit.syncData')}
          </button>
          <button type="button" className="border border-outline text-primary font-label-md text-label-md px-4 py-2 rounded hover:bg-surface-container-low transition-all">
            {t('productEdit.exportExcel')}
          </button>
          <div className="h-8 w-[1px] bg-outline-variant mx-2" />
          <Icon name="notifications" className="text-on-surface-variant cursor-pointer hover:bg-surface-container-low p-2 rounded" />
          <Icon name="account_circle" className="text-on-surface-variant cursor-pointer hover:bg-surface-container-low p-2 rounded" />
        </div>
      </header>

      <main className="ml-[260px] pt-16 p-margin min-h-screen">
        <div className="max-w-[1000px] mx-auto">
          <div className="mb-8">
            <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm mb-2">
              <span>{t('productEdit.breadcrumbInventory')}</span>
              <Icon name="chevron_right" className="text-[14px]" />
              <span>{t('productEdit.breadcrumbProducts')}</span>
              <Icon name="chevron_right" className="text-[14px]" />
              <span className="text-primary">{t('productEdit.breadcrumbEdit')}</span>
            </div>
            <div className="flex justify-between items-end">
              <div>
                <h2 className="font-headline-lg text-headline-lg text-primary">{displayName}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">{t('productEdit.subtitle')}</p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/inventory')}
                  className="px-6 py-2 border border-outline text-on-surface font-label-md text-label-md rounded hover:bg-surface-container-low transition-all"
                >
                  {t('common.cancel')}
                </button>
                <button type="button" className="px-6 py-2 bg-primary text-on-primary font-label-md text-label-md rounded shadow-sm hover:opacity-90 transition-all">
                  {t('productEdit.saveProduct')}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-gutter">
            <div className="col-span-8 space-y-gutter">
              <section className="bg-surface-container-lowest border border-outline-variant p-gutter rounded shadow-sm">
                <div className="flex items-center gap-2 mb-6 border-b border-outline-variant pb-3">
                  <Icon name="analytics" className="text-primary" />
                  <h3 className="font-headline-sm text-headline-sm">{t('productEdit.specifications')}</h3>
                </div>
                <div className="grid grid-cols-2 gap-x-gutter gap-y-4">
                  <div>
                    <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('productEdit.skuCode')}</label>
                    <input
                      type="text"
                      defaultValue={product.sku}
                      className="w-full border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 rounded p-density-sm font-data-mono text-data-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('productEdit.productName')}</label>
                    <input
                      type="text"
                      defaultValue={product.id === 'new' ? '' : product.name}
                      className="w-full border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 rounded p-density-sm font-body-md text-body-md"
                    />
                  </div>
                  <div>
                    <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('productEdit.metalType')}</label>
                    <select defaultValue={product.metalType} className="w-full border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 rounded p-density-sm font-body-md text-body-md bg-transparent">
                      {metalOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(opt.labelKey)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('productEdit.grade')}</label>
                    <input
                      type="text"
                      defaultValue={product.grade}
                      className="w-full border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 rounded p-density-sm font-body-md text-body-md"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('productEdit.dimensions')}</label>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" placeholder={t('productEdit.thickPlaceholder')} className="border border-outline focus:border-primary rounded p-density-sm font-body-md text-body-md" />
                      <input type="text" placeholder={t('productEdit.widthPlaceholder')} className="border border-outline focus:border-primary rounded p-density-sm font-body-md text-body-md" />
                      <input type="text" placeholder={t('productEdit.lengthPlaceholder')} className="border border-outline focus:border-primary rounded p-density-sm font-body-md text-body-md" />
                    </div>
                  </div>
                  <div>
                    <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('productEdit.unitOfMeasure')}</label>
                    <select defaultValue={product.unit === 'MT' ? 'Metric Ton (MT)' : product.unit} className="w-full border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 rounded p-density-sm font-body-md text-body-md bg-transparent">
                      {unitOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(opt.labelKey)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('productEdit.unitPrice')}</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-label-md">$</span>
                      <input
                        type="number"
                        defaultValue={product.unitPrice}
                        className="w-full border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 rounded p-density-sm pl-8 font-data-mono text-data-mono tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="bg-surface-container-lowest border border-outline-variant p-gutter rounded shadow-sm">
                <div className="flex items-center gap-2 mb-6 border-b border-outline-variant pb-3">
                  <Icon name="inventory" className="text-primary" />
                  <h3 className="font-headline-sm text-headline-sm">{t('productEdit.stockManagement')}</h3>
                </div>
                <div className="grid grid-cols-2 gap-gutter">
                  <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
                    <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('productEdit.currentStockLevel')}</label>
                    <div className="flex items-center gap-4">
                      <input
                        type="number"
                        defaultValue={product.currentStockNum}
                        className="w-full border border-outline focus:border-primary rounded p-4 text-headline-md font-bold text-primary bg-surface-container-lowest tabular-nums"
                      />
                      <span className="font-label-md text-label-md text-on-surface-variant">{product.unit}</span>
                    </div>
                    <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant italic">{t('productEdit.lastPhysicalCount')}</p>
                  </div>
                  <div className="p-4 bg-error-container/10 border border-error/20 rounded">
                    <label className="block font-label-md text-label-md mb-2 text-error">{t('productEdit.minThreshold')}</label>
                    <div className="flex items-center gap-4">
                      <input
                        type="number"
                        defaultValue={product.minThreshold}
                        className="w-full border border-error focus:ring-error/20 rounded p-4 text-headline-md font-bold text-error bg-surface-container-lowest tabular-nums"
                      />
                      <span className="font-label-md text-label-md text-error">{product.unit}</span>
                    </div>
                    <p className="mt-2 font-body-sm text-body-sm text-error/80">{t('productEdit.criticalLowHint')}</p>
                  </div>
                </div>
              </section>
            </div>

            <div className="col-span-4 space-y-gutter">
              <div className="bg-surface-container-lowest border border-outline-variant p-density-sm rounded shadow-sm">
                <div className="w-full h-48 bg-surface-container-low rounded-sm mb-density-sm flex items-center justify-center">
                  <Icon name="image" className="text-outline text-[48px]" />
                </div>
                <button type="button" className="w-full py-2 border border-dashed border-outline text-label-md font-label-md text-on-surface-variant hover:bg-surface-container-low transition-all">
                  {t('productEdit.changeImage')}
                </button>
              </div>

              <section className="bg-surface-container-lowest border border-outline-variant p-gutter rounded shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-label-md text-label-md text-on-surface-variant">{t('productEdit.recentAdjustments')}</h3>
                  <Icon name="history" className="text-outline cursor-pointer hover:text-primary" />
                </div>
                <div className="space-y-4">
                  {adjustments.map((item) => (
                    <div key={item.label} className="flex gap-3">
                      <Icon
                        name={item.type === 'add' ? 'add_circle' : item.type === 'remove' ? 'remove_circle' : 'edit'}
                        className={`text-[20px] mt-1 ${item.type === 'remove' ? 'text-error' : item.type === 'edit' ? 'text-outline' : 'text-on-secondary-container'}`}
                      />
                      <div>
                        <p className="font-body-sm text-body-sm text-on-surface">{item.label}</p>
                        <p className="font-data-mono text-[11px] text-on-surface-variant tabular-nums">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button type="button" className="w-full mt-6 text-primary font-label-md text-label-md hover:underline decoration-2 underline-offset-4">
                  {t('productEdit.viewAuditLog')}
                </button>
              </section>

              <div className="bg-primary-container/10 border border-primary-container/20 p-gutter rounded">
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <span className="font-label-sm text-label-sm text-on-primary-container">{t('productEdit.created')}</span>
                    <span className="font-data-mono text-[11px] text-primary">JAN 14, 2023</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-label-sm text-label-sm text-on-primary-container">{t('productEdit.lastModified')}</span>
                    <span className="font-data-mono text-[11px] text-primary">OCT 24, 2023</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-label-sm text-label-sm text-on-primary-container">{t('productEdit.modifiedBy')}</span>
                    <span className="font-data-mono text-[11px] text-primary">J. CARTER</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
