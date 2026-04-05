import { useApp, AppProvider } from './context/AppContext'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './components/Dashboard'
import Transactions from './components/Transactions'
import Insights from './components/Insights'
import TransactionModal from './components/TransactionModal'

function AppShell() {
  const { section, modal } = useApp()

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar />
        <div className="page">
          {section === 'dashboard'    && <Dashboard />}
          {section === 'transactions' && <Transactions />}
          {section === 'insights'     && <Insights />}
        </div>
      </div>
      {modal && <TransactionModal />}
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}
