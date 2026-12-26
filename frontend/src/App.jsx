import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AuthGate from './components/AuthGate'
import { ConnectionProvider } from './context/ConnectionContext'
import AppLayout from './layouts/AppLayout'
import Analytics from './pages/Analytics'
import ComingSoon from './pages/ComingSoon'
import Connections from './pages/Connections'
import Dashboard from './pages/Dashboard'
import History from './pages/History'
import SchemaDiagram from './pages/SchemaDiagram'
import Settings from './pages/Settings'
import Workspace from './pages/Workspace'

export default function App() {
  return (
    <BrowserRouter>
      <AuthGate>
        <ConnectionProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="connections" element={<Connections />} />
              <Route path="schema" element={<SchemaDiagram />} />
              <Route path="workspace" element={<Workspace />} />
              <Route path="history" element={<History />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<ComingSoon title="Page not found" />} />
            </Route>
          </Routes>
        </ConnectionProvider>
      </AuthGate>
    </BrowserRouter>
  )
}
