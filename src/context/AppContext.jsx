import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { SEED_TRANSACTIONS } from '../data/transactions'

const AppContext = createContext(null)

function loadFromStorage() {
  try {
    const saved = localStorage.getItem('fintrac_transactions')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export function AppProvider({ children }) {
  const [transactions, setTransactions] = useState(() => loadFromStorage() || SEED_TRANSACTIONS)
  const [role, setRole]           = useState('viewer')   // 'viewer' | 'admin'
  const [dark, setDark]           = useState(false)
  const [section, setSection]     = useState('dashboard') // 'dashboard' | 'transactions' | 'insights'
  const [modal, setModal]         = useState(null)        // null | 'add' | transaction object (edit)

  // Transactions filters
  const [search, setSearch]       = useState('')
  const [typeFilter, setTypeFilter] = useState('all')     // 'all' | 'income' | 'expense'
  const [catFilter, setCatFilter] = useState('all')
  const [sortBy, setSortBy]       = useState('date')      // 'date' | 'amount'
  const [sortDir, setSortDir]     = useState('desc')      // 'asc' | 'desc'

  // Persist transactions to localStorage
  useEffect(() => {
    try { localStorage.setItem('fintrac_transactions', JSON.stringify(transactions)) } catch {}
  }, [transactions])

  // Apply dark class on body
  useEffect(() => {
    document.body.className = dark ? 'dark' : ''
  }, [dark])

  const addTransaction = useCallback((t) => {
    setTransactions(prev => [...prev, { ...t, id: Date.now() }])
  }, [])

  const editTransaction = useCallback((t) => {
    setTransactions(prev => prev.map(x => x.id === t.id ? t : x))
  }, [])

  const deleteTransaction = useCallback((id) => {
    setTransactions(prev => prev.filter(x => x.id !== id))
  }, [])

  const exportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(transactions, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'transactions.json'
    a.click()
  }, [transactions])

  return (
    <AppContext.Provider value={{
      transactions, addTransaction, editTransaction, deleteTransaction, exportJSON,
      role, setRole,
      dark, setDark,
      section, setSection,
      modal, setModal,
      search, setSearch,
      typeFilter, setTypeFilter,
      catFilter, setCatFilter,
      sortBy, setSortBy,
      sortDir, setSortDir,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
