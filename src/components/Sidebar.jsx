import { useApp } from '../context/AppContext'
import { IcDashboard, IcTransactions, IcInsights, LogoIcon } from './Icons'
import '../styles/Sidebar.css'

const NAV_ITEMS = [
  { id: 'dashboard',    label: 'Dashboard',     Icon: IcDashboard },
  { id: 'transactions', label: 'Transactions',  Icon: IcTransactions },
  { id: 'insights',     label: 'Insights',      Icon: IcInsights },
]

export default function Sidebar() {
  const { section, setSection } = useApp()

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <LogoIcon />
        Fintrac
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`nav-item ${section === id ? 'active' : ''}`}
            onClick={() => setSection(id)}
          >
            <Icon />
            {label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p className="sidebar-version">v1.0.0</p>
      </div>
    </aside>
  )
}
