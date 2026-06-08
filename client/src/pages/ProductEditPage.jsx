import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import { useTranslation } from '../i18n'
import { articlesApi } from '../services/api'

const ARTICLE_TYPES = ['Raw', 'Finished', 'SemiFinished', 'Scrap']
const ARTICLE_UNITS = ['MT', 'KG', 'LM', 'SQM', 'PCS']

const emptyForm = {
  sku: '',
  name: '',
  description: '',
  type: 'Raw',
  unitOfMeasure: 'PCS',
  quantityOnHand: '0',
  minStock: '0',
  averageUnitCost: '0',
}

function articleToForm(a) {
  return {
    sku: a.sku ?? '',
    name: a.name ?? '',
    description: a.description ?? '',
    type: a.type ?? 'Raw',
    unitOfMeasure: a.unitOfMeasure ?? 'PCS',
    quantityOnHand: String(a.quantityOnHand ?? 0),
    minStock: String(a.minStock ?? 0),
    averageUnitCost: String(a.averageUnitCost ?? 0),
  }
}

export default function ProductEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const isNew = id === 'new'

  const [article, setArticle] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(!isNew)
  const [notFound, setNotFound] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState(false)

  useEffect(() => {
    if (isNew) return
    articlesApi
      .get(id)
      .then((data) => {
        setArticle(data.article)
        setForm(articleToForm(data.article))
      })
      .catch((err) => {
        if (err.status === 404) setNotFound(true)
      })
      .finally(() => setLoading(false))
  }, [id, isNew])

  const set = (field) => (e) => {
    setSaveError('')
    setSaveSuccess(false)
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSave = async () => {
    setSaveError('')
    setSaveSuccess(false)
    setSaving(true)
    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      type: form.type,
      unitOfMeasure: form.unitOfMeasure,
      quantityOnHand: Number(form.quantityOnHand),
      minStock: Number(form.minStock),
      averageUnitCost: Number(form.averageUnitCost),
    }
    try {
      if (isNew) {
        await articlesApi.create(payload)
        navigate('/inventory')
      } else {
        const data = await articlesApi.update(id, payload)
        setArticle(data.article)
        setForm(articleToForm(data.article))
        setSaveSuccess(true)
      }
    } catch (err) {
      const msgMap = {
        sku_required: 'SKU is required.',
        name_required: 'Name is required.',
        invalid_type: 'Invalid article type.',
        invalid_unit: 'Invalid unit of measure.',
        invalid_quantity: 'Quantity on hand must be ≥ 0.',
        invalid_min_stock: 'Minimum stock must be ≥ 0.',
        invalid_cost: 'Average unit cost must be ≥ 0.',
        sku_exists: 'This SKU is already in use by another article.',
        not_found: 'Article not found.',
      }
      setSaveError(msgMap[err.code] ?? 'Failed to save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const displayName = isNew ? t('productEdit.newProduct') : (article?.name ?? '…')

  if (loading) {
    return (
      <main className="p-margin min-h-screen flex items-center justify-center">
        <p className="text-body-md text-on-surface-variant">Loading…</p>
      </main>
    )
  }

  if (notFound) {
    return (
      <main className="p-margin min-h-screen flex items-center justify-center">
        <p className="text-body-md text-error">Article not found.</p>
      </main>
    )
  }

  const isLowStock = !isNew && article && article.minStock > 0 && article.quantityOnHand < article.minStock

  return (
    <main className="p-margin min-h-screen">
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
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2 bg-primary text-on-primary font-label-md text-label-md rounded shadow-sm hover:opacity-90 transition-all disabled:opacity-50"
              >
                {saving ? t('productEdit.saving') : t('productEdit.saveProduct')}
              </button>
            </div>
          </div>
        </div>

        {saveError && (
          <div className="mb-6 p-4 bg-error-container/30 border border-error/20 rounded-lg text-error font-body-md text-body-md">
            {saveError}
          </div>
        )}

        {saveSuccess && (
          <div className="mb-6 p-4 bg-primary-container/30 border border-primary/20 rounded-lg text-primary font-body-md text-body-md flex items-center gap-2">
            <Icon name="check_circle" className="text-[20px]" />
            {t('productEdit.saveSuccess')}
          </div>
        )}

        <div className="grid grid-cols-12 gap-gutter stagger-children">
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
                    value={form.sku}
                    onChange={set('sku')}
                    className="w-full border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 rounded p-density-sm font-data-mono text-data-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('productEdit.productName')}</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={set('name')}
                    className="w-full border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 rounded p-density-sm font-body-md text-body-md"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('production.fieldDescription')}</label>
                  <textarea
                    value={form.description}
                    onChange={set('description')}
                    rows={3}
                    className="w-full border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 rounded p-density-sm font-body-md text-body-md resize-y"
                  />
                </div>
                <div>
                  <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('common.type')}</label>
                  <select
                    value={form.type}
                    onChange={set('type')}
                    className="w-full border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 rounded p-density-sm font-body-md text-body-md bg-transparent"
                  >
                    {ARTICLE_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('productEdit.unitOfMeasure')}</label>
                  <select
                    value={form.unitOfMeasure}
                    onChange={set('unitOfMeasure')}
                    className="w-full border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 rounded p-density-sm font-body-md text-body-md bg-transparent"
                  >
                    {ARTICLE_UNITS.map((unit) => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <section className="bg-surface-container-lowest border border-outline-variant p-gutter rounded shadow-sm">
              <div className="flex items-center gap-2 mb-6 border-b border-outline-variant pb-3">
                <Icon name="inventory" className="text-primary" />
                <h3 className="font-headline-sm text-headline-sm">{t('productEdit.stockManagement')}</h3>
              </div>
              <div className="grid grid-cols-2 gap-gutter mb-gutter">
                <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
                  <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">{t('productEdit.currentStockLevel')}</label>
                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={form.quantityOnHand}
                      onChange={set('quantityOnHand')}
                      className="w-full border border-outline focus:border-primary rounded p-4 text-headline-md font-bold text-primary bg-surface-container-lowest tabular-nums"
                    />
                    <span className="font-label-md text-label-md text-on-surface-variant">{form.unitOfMeasure}</span>
                  </div>
                  <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant italic">{t('productEdit.lastPhysicalCount')}</p>
                </div>
                <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
                  <label className="block font-label-md text-label-md mb-2 text-on-surface-variant">Avg Unit Cost</label>
                  <div className="flex items-center gap-4">
                    <div className="relative w-full">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-label-md">$</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={form.averageUnitCost}
                        onChange={set('averageUnitCost')}
                        className="w-full border border-outline focus:border-primary rounded p-4 pl-8 text-headline-md font-bold text-primary bg-surface-container-lowest tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className={`p-4 border rounded ${isLowStock ? 'bg-error-container/10 border-error/30' : 'bg-surface-container-low border-outline-variant'}`}>
                <label className={`block font-label-md text-label-md mb-2 ${isLowStock ? 'text-error' : 'text-on-surface-variant'}`}>
                  {t('productEdit.minThreshold')}
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={form.minStock}
                    onChange={set('minStock')}
                    className={`w-full border rounded p-4 text-headline-md font-bold bg-surface-container-lowest tabular-nums focus:ring-2 ${isLowStock ? 'border-error text-error focus:border-error focus:ring-error/20' : 'border-outline text-primary focus:border-primary focus:ring-primary/20'}`}
                  />
                  <span className={`font-label-md text-label-md ${isLowStock ? 'text-error' : 'text-on-surface-variant'}`}>{form.unitOfMeasure}</span>
                </div>
                <p className={`mt-2 font-body-sm text-body-sm italic ${isLowStock ? 'text-error/80' : 'text-on-surface-variant'}`}>
                  {isLowStock
                    ? `⚠ Stock is below minimum (${article.quantityOnHand} / ${article.minStock} ${article.unitOfMeasure})`
                    : t('productEdit.criticalLowHint')}
                </p>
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
                <Icon name="history" className="text-outline" />
              </div>
              <p className="text-body-sm text-on-surface-variant text-center py-4">No adjustment history</p>
            </section>

            {!isNew && article?.createdAt && (
              <div className="bg-primary-container/10 border border-primary-container/20 p-gutter rounded">
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <span className="font-label-sm text-label-sm text-on-primary-container">{t('productEdit.created')}</span>
                    <span className="font-data-mono text-[11px] text-primary">
                      {new Date(article.createdAt).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-label-sm text-label-sm text-on-primary-container">{t('productEdit.lastModified')}</span>
                    <span className="font-data-mono text-[11px] text-primary">
                      {new Date(article.updatedAt).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
