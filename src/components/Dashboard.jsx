import { useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { CATEGORY_COLORS } from '../data/transactions'
import { fmt, fmtFull, getMonthKey, monthLabel } from '../utils/format'
import '../styles/Dashboard.css'

// ── Summary Cards ─────────────────────────────────────────────────────────────

function SummaryCards({ transactions }) {
  const income  = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const balance = income - expense

  return (
    <div className="cards-grid">
      <div className="summary-card">
        <p className="card-label">Total Balance</p>
        <p className={`card-value ${balance >= 0 ? 'green' : 'red'}`}>{fmt(balance)}</p>
        <p className="card-sub">{transactions.length} transactions total</p>
      </div>
      <div className="summary-card">
        <p className="card-label">Total Income</p>
        <p className="card-value green">{fmt(income)}</p>
        <p className="card-sub">{transactions.filter(t => t.type === 'income').length} entries</p>
      </div>
      <div className="summary-card">
        <p className="card-label">Total Expenses</p>
        <p className="card-value red">{fmt(expense)}</p>
        <p className="card-sub">{transactions.filter(t => t.type === 'expense').length} entries</p>
      </div>
    </div>
  )
}

// ── Chart Tooltip ─────────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="tt-label">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color || p.fill }}>
          {p.name}: {fmt(p.value)}
        </p>
      ))}
    </div>
  )
}

// ── Balance Trend Line Chart ──────────────────────────────────────────────────

function BalanceTrend({ transactions }) {
  const data = useMemo(() => {
    const months = {}
    ;[...transactions]
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach(t => {
        const k = getMonthKey(t.date)
        if (!months[k]) months[k] = { income: 0, expense: 0 }
        months[k][t.type] += t.amount
      })
    let running = 0
    return Object.entries(months).map(([k, v]) => {
      running += v.income - v.expense
      return {
        month:   monthLabel(k),
        balance: Math.round(running),
        income:  Math.round(v.income),
        expense: Math.round(v.expense),
      }
    })
  }, [transactions])

  return (
    <div className="chart-card">
      <p className="chart-title">Balance Trend</p>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} tickFormatter={v => fmt(v)} width={65} />
          <Tooltip content={<ChartTooltip />} />
          <Line type="monotone" dataKey="balance" name="Balance" stroke="#4f8ef7" strokeWidth={2.5} dot={{ fill: '#4f8ef7', r: 3.5 }} activeDot={{ r: 5 }} />
          <Line type="monotone" dataKey="income"  name="Income"  stroke="#4caf82" strokeWidth={1.5} strokeDasharray="4 2" dot={false} />
          <Line type="monotone" dataKey="expense" name="Expense" stroke="#e05c6c" strokeWidth={1.5} strokeDasharray="4 2" dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <div className="chart-legend">
        {[['#4f8ef7', 'Balance'], ['#4caf82', 'Income'], ['#e05c6c', 'Expense']].map(([c, l]) => (
          <span key={l}>
            <span className="legend-line" style={{ background: c }} />
            {l}
          </span>
        ))}
      </div>
    </div>
  )
}

// ── Spending Donut Chart ──────────────────────────────────────────────────────

function SpendingPie({ transactions }) {
  const data = useMemo(() => {
    const cats = {}
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => { cats[t.category] = (cats[t.category] || 0) + t.amount })
    return Object.entries(cats)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value: Math.round(value) }))
  }, [transactions])

  const total = data.reduce((s, d) => s + d.value, 0)

  const PieTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="chart-tooltip">
        <p style={{ fontWeight: 600 }}>{payload[0].name}</p>
        <p style={{ color: 'var(--muted)' }}>
          {fmtFull(payload[0].value)} · {Math.round((payload[0].value / total) * 100)}%
        </p>
      </div>
    )
  }

  return (
    <div className="chart-card">
      <p className="chart-title">Spending by Category</p>
      <ResponsiveContainer width="100%" height={175}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
            {data.map(entry => (
              <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#ccc'} />
            ))}
          </Pie>
          <Tooltip content={<PieTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="chart-legend">
        {data.slice(0, 6).map(d => (
          <span key={d.name}>
            <span className="legend-dot" style={{ background: CATEGORY_COLORS[d.name] || '#ccc' }} />
            {d.name}
          </span>
        ))}
      </div>
    </div>
  )
}

// ── Dashboard Page ────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { transactions } = useApp()

  return (
    <div className="content">
      <SummaryCards transactions={transactions} />
      <div className="charts-grid">
        <BalanceTrend transactions={transactions} />
        <SpendingPie transactions={transactions} />
      </div>
    </div>
  )
}
