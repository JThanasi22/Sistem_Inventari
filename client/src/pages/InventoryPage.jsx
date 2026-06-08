import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import { useTranslation } from '../i18n'
import { articlesApi } from '../services/api'

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50]

const TYPE_FILTER_MAP = {
  all: null,
  Raw: 'Raw',
  Finished: 'Finished',
  SemiFinished: 'SemiFinished',
  Scrap: 'Scrap',
}

function matchesSearch(article, query) {
  if (!query) return true
  const haystack = [article.sku, article.name, article.type, article.unitOfMeasure]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(query)
}

function matchesType(article, typeFilter) {
  const type = TYPE_FILTER_MAP[typeFilter]
  if (!type) return true
  return article.type === type
}

export default function InventoryPage() {
  const { t } = useTranslation()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(new Set())
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [pageSize, setPageSize] = useState(5)
  const [page, setPage] = useState(1)

  useEffect(() => {
    setLoading(true)
    articlesApi
      .list()
      .then((data) => setArticles(data.articles ?? []))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false))
  }, [])

  const query = search.trim().toLowerCase()
  const activeFilterCount = useMemo(() => {
    let count = 0
    if (query) count += 1
    if (typeFilter !== 'all') count += 1
    return count
  }, [query, typeFilter])

  const filteredArticles = useMemo(
    () => articles.filter((a) => matchesSearch(a, query) && matchesType(a, typeFilter)),
    [articles, query, typeFilter],
  )

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / pageSize))

  useEffect(() => {
    setPage(1)
  }, [query, typeFilter, pageSize])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const paginatedArticles = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredArticles.slice(start, start + pageSize)
  }, [filteredArticles, page, pageSize])

  const toggleAll = (checked) => {
    setSelected(checked ? new Set(paginatedArticles.map((a) => a.id)) : new Set())
  }

  const toggleRow = (id) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const allSelected = selected.size === paginatedArticles.length && paginatedArticles.length > 0

  const paginationFrom = filteredArticles.length === 0 ? 0 : (page - 1) * pageSize + 1
  const paginationTo = Math.min(page * pageSize, filteredArticles.length)
  const canGoPrev = page > 1
  const canGoNext = page < totalPages

  const totalValue = articles.reduce((acc, a) => acc + a.quantityOnHand * a.averageUnitCost, 0)

  const typeOptions = [
    { value: 'all', labelKey: 'inventory.typeAllMetals' },
    { value: 'Raw', label: 'Raw' },
    { value: 'Finished', label: 'Finished' },
    { value: 'SemiFinished', label: 'Semi-Finished' },
    { value: 'Scrap', label: 'Scrap' },
  ]

  return (
    <main className="min-h-screen bg-background p-margin">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <nav aria-label="Breadcrumb" className="flex text-on-surface-variant font-label-sm text-label-sm mb-2">
            <ol className="flex items-center space-x-2">
              <li>{t('inventory.breadcrumbInventory')}</li>
              <li className="flex items-center space-x-2">
                <Icon name="chevron_right" className="text-[14px]" />
                <span className="text-on-surface font-semibold">{t('inventory.breadcrumbMaster')}</span>
              </li>
            </ol>
          </nav>
          <h2 className="font-headline-md text-headline-md text-on-surface">{t('inventory.title')}</h2>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            className="flex items-center gap-2 px-4 py-2 border border-outline text-on-surface font-label-md text-label-md rounded hover:bg-surface-container-low transition-all"
          >
            <Icon name="filter_list" />
            {t('inventory.advancedFilters')}
          </button>
          <Link
            to="/inventory/new/edit"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary font-label-md text-label-md rounded hover:bg-primary-container transition-all"
          >
            <Icon name="add" />
            {t('inventory.addProduct')}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-gutter mb-6 stagger-children">
        <div className="p-4 bg-surface border border-outline-variant rounded-lg flex flex-col justify-between h-24">
          <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">{t('inventory.totalItems')}</span>
          <div className="flex items-baseline gap-2">
            <span className="text-headline-md font-headline-md">{loading ? '—' : articles.length.toLocaleString()}</span>
          </div>
        </div>
        <div className="p-4 bg-surface border border-outline-variant rounded-lg flex flex-col justify-between h-24">
          <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">{t('inventory.lowStockAlerts')}</span>
          <div className="flex items-baseline gap-2">
            <span className="text-headline-md font-headline-md text-error">
              {loading ? '—' : articles.filter((a) => a.minStock > 0 && a.quantityOnHand < a.minStock).length}
            </span>
            <span className="text-label-sm font-label-sm text-error/60">{t('inventory.requiresAttention')}</span>
          </div>
        </div>
        <div className="p-4 bg-surface border border-outline-variant rounded-lg flex flex-col justify-between h-24">
          <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">{t('inventory.inventoryValue')}</span>
          <div className="flex items-baseline gap-2">
            <span className="text-headline-md font-headline-md">
              {loading ? '—' : `$${totalValue.toLocaleString('en', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-surface border border-outline-variant rounded-t-lg px-gutter py-density-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 lg:gap-6">
          <div className="relative w-full sm:w-72 min-w-[200px]">
            <Icon
              name="search"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px] pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('inventory.searchPlaceholder')}
              className="w-full pl-10 pr-4 py-2 bg-surface-container-low border border-outline rounded-lg text-body-md font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="type-filter" className="font-label-md text-label-md text-on-surface-variant">
              {t('common.type')}:
            </label>
            <select
              id="type-filter"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-surface border border-outline text-body-sm font-body-sm rounded px-2 py-1 focus:ring-1 focus:ring-primary"
            >
              {typeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.labelKey ? t(opt.labelKey) : opt.label}
                </option>
              ))}
            </select>
          </div>
          {activeFilterCount > 0 && (
            <div className="flex items-center gap-2 text-on-surface-variant">
              <Icon name="info" className="text-[18px]" />
              <span className="text-label-sm font-label-sm">{t('inventory.filtersApplied', { count: activeFilterCount })}</span>
            </div>
          )}
        </div>
        {selected.size > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-label-md font-label-md text-primary-fixed-variant mr-2">{t('common.selected', { count: selected.size })}</span>
            <button
              type="button"
              className="flex items-center gap-1.5 px-3 py-1 bg-surface-container-highest text-error font-label-md text-label-md rounded border border-error/20 hover:bg-error-container transition-all"
            >
              <Icon name="delete" className="text-[18px]" />
              {t('common.delete')}
            </button>
            <button
              type="button"
              className="flex items-center gap-1.5 px-3 py-1 bg-primary text-on-primary font-label-md text-label-md rounded hover:bg-primary-container transition-all"
            >
              <Icon name="file_download" className="text-[18px]" />
              {t('inventory.exportExcel')}
            </button>
          </div>
        )}
      </div>

      <div className="bg-surface border-x border-b border-outline-variant rounded-b-lg overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th className="p-density-md w-10">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => toggleAll(e.target.checked)}
                    className="rounded border-outline text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">{t('inventory.colSku')}</th>
                <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">{t('inventory.colProductName')}</th>
                <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">{t('common.type')}</th>
                <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">Unit</th>
                <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">{t('inventory.colCurrentStock')}</th>
                <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase">Avg Cost</th>
                <th className="p-density-md font-label-md text-label-md text-on-surface-variant uppercase text-right">{t('inventory.colActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-gutter text-center font-body-md text-body-md text-on-surface-variant">
                    Loading…
                  </td>
                </tr>
              ) : paginatedArticles.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-gutter text-center font-body-md text-body-md text-on-surface-variant">
                    {t('inventory.noResults')}
                  </td>
                </tr>
              ) : (
                paginatedArticles.map((article) => (
                  <tr key={article.id} className="hover:bg-secondary-container/10 transition-colors group">
                    <td className="p-density-md">
                      <input
                        type="checkbox"
                        checked={selected.has(article.id)}
                        onChange={() => toggleRow(article.id)}
                        className="rounded border-outline text-primary w-4 h-4 cursor-pointer"
                      />
                    </td>
                    <td className="p-density-md font-data-mono text-data-mono text-on-surface tabular-nums">{article.sku}</td>
                    <td className="p-density-md">
                      <div className="font-body-md text-on-surface font-semibold">{article.name}</div>
                    </td>
                    <td className="p-density-md text-body-sm">{article.type}</td>
                    <td className="p-density-md text-body-sm font-data-mono text-on-surface-variant tabular-nums">{article.unitOfMeasure}</td>
                    <td
                      className={`p-density-md font-body-md font-semibold tabular-nums ${article.minStock > 0 && article.quantityOnHand < article.minStock ? 'text-error' : 'text-on-surface'}`}
                    >
                      {article.quantityOnHand.toLocaleString()}
                    </td>
                    <td className="p-density-md text-body-sm text-on-surface-variant tabular-nums">
                      ${article.averageUnitCost.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="p-density-md text-right whitespace-nowrap">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/inventory/${article.id}/edit`}
                          className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded transition-all inline-flex"
                        >
                          <Icon name="edit" className="text-[18px]" />
                        </Link>
                        <button
                          type="button"
                          className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container rounded transition-all"
                        >
                          <Icon name="delete" className="text-[18px]" />
                        </button>
                        <Link
                          to={`/inventory/${article.id}/edit`}
                          className="p-1.5 text-primary hover:underline font-label-md text-label-md"
                        >
                          {t('common.details')}
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-gutter py-density-md border-t border-outline-variant flex flex-wrap items-center justify-between gap-4 bg-surface-container-low">
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            {t('inventory.pagination', {
              from: paginationFrom,
              to: paginationTo,
              total: filteredArticles.length.toLocaleString(),
            })}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="page-size" className="font-label-sm text-label-sm text-on-surface-variant whitespace-nowrap">
                {t('inventory.rowsPerPage')}
              </label>
              <select
                id="page-size"
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="bg-surface border border-outline text-body-sm font-body-sm rounded px-2 py-1 focus:ring-1 focus:ring-primary min-w-[4.5rem]"
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!canGoPrev}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 border border-outline rounded font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-high transition-all disabled:opacity-40 disabled:pointer-events-none"
              >
                {t('common.previous')}
              </button>
              <button
                type="button"
                disabled={!canGoNext}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 bg-primary text-on-primary rounded font-label-md text-label-md hover:bg-primary-container transition-all disabled:opacity-40 disabled:pointer-events-none"
              >
                {t('common.next')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
