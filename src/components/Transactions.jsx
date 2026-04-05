import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { CATEGORIES, CATEGORY_COLORS } from '../data/transactions'
import { fmtFull } from '../utils/format'
import { IcSearch, IcEdit, IcTrash, IcSort } from './Icons'
import '../styles/Transactions.css'

export default function Transactions() {
  const {
    transactions, role, setModal, deleteTransaction,
    search, setSearch, typeFilter, setTypeFilter,
    catFilter, setCatFilter, sortBy, setSortBy,
    sortDir, setSortDir,
  } = useApp()

  // Filter + sort
  const filtered = useMemo(() => {
    let list = [...transactions]

    if (typeFilter !== 'all')   list = list.filter(t => t.type === typeFilter)
    if (catFilter !== 'all')    list = list.filter(t => t.category === catFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(t =>
        t.category.toLowerCase().includes(q) ||
        (t.note || '').toLowerCase().includes(q)
      )
    }
    list.sort((a, b) => {
      const v = sortBy === 'date'
        ? a.date.localeCompare(b.date)
        : a.amount - b.amount
      return sortDir === 'asc' ? v : -v
    })
    return list
  }, [transactions, typeFilter, catFilter, search, sortBy, sortDir])

  function toggleSort(col) {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(col); setSortDir('desc') }
  }

  return (
    <div className="content">
      <div className="section-header">
        <h2 className="section-title">Transactions</h2>
      </div>

      {/* Filters */}
      <div className="filters-row">
        <div className="search-wrap">
          <span className="search-icon"><IcSearch /></span>
          <input
            className="search-input"
            type="text"
            placeholder="Search by category or note…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="filter-select">
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="filter-select">
          <option value="all">All categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="table-wrap">
        {filtered.length === 0 ? (
          <div className="empty-state">No transactions match your filters.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th onClick={() => toggleSort('date')} className="sortable">
                  Date {sortBy === 'date' && <IcSort dir={sortDir} />}
                </th>
                <th>Category</th>
                <th>Note</th>
                <th>Type</th>
                <th onClick={() => toggleSort('amount')} className="sortable" style={{ textAlign: 'right' }}>
                  Amount {sortBy === 'amount' && <IcSort dir={sortDir} />}
                </th>
                {role === 'admin' && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id}>
                  <td className="date-cell">{t.date}</td>
                  <td>
                    <span className="cat-dot" style={{ background: CATEGORY_COLORS[t.category] || '#ccc' }} />
                    {t.category}
                  </td>
                  <td className="note-cell">{t.note || '—'}</td>
                  <td>
                    <span className={`pill ${t.type === 'income' ? 'pill-green' : 'pill-red'}`}>
                      {t.type}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <span className={`amount-cell ${t.type === 'income' ? 'green' : 'red'}`}>
                      {t.type === 'income' ? '+' : '-'}{fmtFull(t.amount)}
                    </span>
                  </td>
                  {role === 'admin' && (
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button className="btn btn-icon" onClick={() => setModal(t)} title="Edit">
                        <IcEdit />
                      </button>
                      <button className="btn btn-ghost danger" onClick={() => deleteTransaction(t.id)} title="Delete">
                        <IcTrash />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="count-info">Showing {filtered.length} of {transactions.length} transactions</p>
    </div>
  )
}
