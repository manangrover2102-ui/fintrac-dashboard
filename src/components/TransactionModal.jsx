import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { CATEGORIES } from '../data/transactions'
import '../styles/Modal.css'

export default function TransactionModal() {
  const { modal, setModal, addTransaction, editTransaction } = useApp()
  const isEditing = modal && modal !== 'add'

  const [form, setForm] = useState(
    isEditing
      ? { ...modal }
      : {
          date: new Date().toISOString().slice(0, 10),
          amount: '',
          category: 'Salary',
          type: 'income',
          note: '',
        }
  )

  const [error, setError] = useState('')

  function set(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
    setError('')
  }

  function handleSubmit() {
    if (!form.amount || parseFloat(form.amount) <= 0) {
      setError('Please enter a valid amount.')
      return
    }
    if (!form.date) {
      setError('Please select a date.')
      return
    }
    const t = { ...form, amount: parseFloat(form.amount) }
    isEditing ? editTransaction(t) : addTransaction(t)
    setModal(null)
  }

  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) setModal(null)
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal">
        <h2 className="modal-title">{isEditing ? 'Edit Transaction' : 'Add Transaction'}</h2>

        {/* Type selector */}
        <div className="form-row">
          <label className="form-label">Type</label>
          <div className="type-toggle">
            {['income', 'expense'].map(t => (
              <button
                key={t}
                className={`btn btn-sm ${form.type === t ? 'btn-primary' : ''}`}
                onClick={() => set('type', t)}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Amount + Date */}
        <div className="form-grid-2">
          <div className="form-row">
            <label className="form-label">Amount ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={e => set('amount', e.target.value)}
            />
          </div>
          <div className="form-row">
            <label className="form-label">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={e => set('date', e.target.value)}
            />
          </div>
        </div>

        {/* Category */}
        <div className="form-row">
          <label className="form-label">Category</label>
          <select value={form.category} onChange={e => set('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        {/* Note */}
        <div className="form-row">
          <label className="form-label">Note (optional)</label>
          <input
            type="text"
            placeholder="Short description…"
            value={form.note}
            onChange={e => set('note', e.target.value)}
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="modal-actions">
          <button className="btn btn-sm" onClick={() => setModal(null)}>Cancel</button>
          <button className="btn btn-primary btn-sm" onClick={handleSubmit}>
            {isEditing ? 'Save Changes' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </div>
  )
}
