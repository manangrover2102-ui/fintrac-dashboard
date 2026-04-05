import { useApp } from '../context/AppContext'
import { IcExport, IcMoon, IcPlus } from './Icons'
import Toggle from './Toggle'
import '../styles/Topbar.css'

const SECTION_TITLES = {
  dashboard:    'Dashboard',
  transactions: 'Transactions',
  insights:     'Insights',
}

export default function Topbar() {
  const { role, setRole, dark, setDark, exportJSON, setModal, section } = useApp()

  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="topbar-title">{SECTION_TITLES[section]}</span>
        <span className="role-badge">{role}</span>
      </div>

      <div className="topbar-right">
        <div className="dark-toggle">
          <IcMoon />
          <Toggle on={dark} onToggle={() => setDark(d => !d)} />
        </div>

        <select
          className="role-select"
          value={role}
          onChange={e => setRole(e.target.value)}
        >
          <option value="viewer">Viewer</option>
          <option value="admin">Admin</option>
        </select>

        <button className="btn btn-sm" onClick={exportJSON}>
          <IcExport /> Export
        </button>

        {role === 'admin' && (
          <button className="btn btn-primary btn-sm" onClick={() => setModal('add')}>
            <IcPlus /> Add
          </button>
        )}
      </div>
    </header>
  )
}
