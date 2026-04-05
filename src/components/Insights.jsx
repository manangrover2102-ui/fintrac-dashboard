import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { CATEGORY_COLORS } from '../data/transactions'
import { fmt, getMonthKey, monthLabel } from '../utils/format'
import '../styles/Insights.css'

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="tt-label">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.fill }}>{p.name}: {fmt(p.value)}</p>
      ))}
    </div>
  )
}

export default function Insights() {
  const { transactions } = useApp()

  // ── Compute all insight metrics ──────────────────────────────────────────
  const metrics = useMemo(() => {
    // Top spending category
    const catTotals = {}
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => { catTotals[t.category] = (catTotals[t.category] || 0) + t.amount })
    const topCat = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0]

    // Monthly breakdowns
    const monthExp = {}
    const monthInc = {}
    transactions.forEach(t => {
      const k = getMonthKey(t.date)
      if (t.type === 'expense') monthExp[k] = (monthExp[k] || 0) + t.amount
      if (t.type === 'income')  monthInc[k] = (monthInc[k] || 0) + t.amount
    })
    const expKeys = Object.keys(monthExp).sort()
    const lastKey = expKeys[expKeys.length - 1]
    const prevKey = expKeys[expKeys.length - 2]
    const lastExp = monthExp[lastKey] || 0
    const prevExp = monthExp[prevKey] || 0
    const expChange = prevExp > 0 ? ((lastExp - prevExp) / prevExp) * 100 : null

    const lastInc = monthInc[lastKey] || 0
    const savingsRate = lastInc > 0 ? ((lastInc - lastExp) / lastInc) * 100 : null

    const avgMonthlyExp = expKeys.length
      ? Math.round(Object.values(monthExp).reduce((s, v) => s + v, 0) / expKeys.length)
      : 0

    // Bar chart data
    const allKeys = [...new Set([...Object.keys(monthExp), ...Object.keys(monthInc)])].sort()
    const barData = allKeys.map(k => ({
      month:   monthLabel(k),
      income:  Math.round(monthInc[k] || 0),
      expense: Math.round(monthExp[k] || 0),
    }))

    return { topCat, expChange, lastExp, prevExp, lastInc, savingsRate, avgMonthlyExp, barData }
  }, [transactions])

  const { topCat, expChange, lastExp, prevExp, lastInc, savingsRate, avgMonthlyExp, barData } = metrics

  return (
    <div className="content">
      <div className="section-header">
        <h2 className="section-title">Insights</h2>
      </div>

      <div className="insights-grid">

        {/* Top Category */}
        <div className="insight-card">
          <p className="insight-label">Top Spending Category</p>
          <p className="insight-value" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {topCat && (
              <span className="cat-dot-lg" style={{ background: CATEGORY_COLORS[topCat[0]] || '#ccc' }} />
            )}
            {topCat ? topCat[0] : '—'}
          </p>
          <p className="insight-note">
            {topCat
              ? <><span className="hl red">{fmt(topCat[1])}</span> total across all time</>
              : 'No expense data yet'}
          </p>
        </div>

        {/* Month over month */}
        <div className="insight-card">
          <p className="insight-label">Spending Change (Latest Month)</p>
          <p className={`insight-value ${expChange === null ? '' : expChange > 0 ? 'red' : 'green'}`}>
            {expChange !== null ? `${expChange > 0 ? '+' : ''}${Math.round(expChange)}%` : '—'}
          </p>
          <p className="insight-note">
            {expChange !== null
              ? `${expChange > 0 ? 'Spent more' : 'Spent less'} vs prior month · ${fmt(lastExp)} vs ${fmt(prevExp)}`
              : 'Not enough monthly data'}
          </p>
        </div>

        {/* Savings rate */}
        <div className="insight-card">
          <p className="insight-label">Savings Rate (Latest Month)</p>
          <p className={`insight-value ${savingsRate === null ? '' : savingsRate >= 20 ? 'green' : 'red'}`}>
            {savingsRate !== null ? `${Math.round(savingsRate)}%` : '—'}
          </p>
          <p className="insight-note">
            {savingsRate !== null
              ? `Income ${fmt(lastInc)} · ${savingsRate >= 20 ? 'Great savings rate!' : 'Consider reducing expenses'}`
              : 'No income data for latest month'}
          </p>
        </div>

        {/* Average expenses */}
        <div className="insight-card">
          <p className="insight-label">Avg Monthly Expenses</p>
          <p className="insight-value">{fmt(avgMonthlyExp)}</p>
          <p className="insight-note">
            Based on{' '}
            <span className="hl blue">{transactions.filter(t => t.type === 'expense').length}</span>{' '}
            expense entries
          </p>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="chart-card">
        <p className="chart-title">Monthly Income vs Expenses</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData} margin={{ top: 4, right: 8, bottom: 4, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} tickFormatter={v => fmt(v)} width={65} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="income"  name="Income"  fill="#4caf82" radius={[3, 3, 0, 0]} />
            <Bar dataKey="expense" name="Expense" fill="#e05c6c" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="chart-legend">
          {[['#4caf82', 'Income'], ['#e05c6c', 'Expense']].map(([c, l]) => (
            <span key={l}>
              <span className="legend-dot" style={{ background: c }} />
              {l}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
