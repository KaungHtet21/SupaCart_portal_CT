import { Layout, Menu } from 'antd'
import { Link, Outlet, Route, Routes, useLocation, Navigate } from 'react-router-dom'
import Packages from './pages/Packages'
import Memberships from './pages/Memberships'
import Users from './pages/Users'
import Login from './pages/Login'
import QrCheckInApprove from './pages/QrCheckInApprove'
import { useAppSelector, type RootState } from './store'

function Shell() {
  const location = useLocation()
  const selected = [location.pathname]
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Sider collapsible>
        <div style={{ color: 'white', padding: 16, fontWeight: 600 }}>Gym Portal</div>
        <Menu theme="dark" mode="inline" selectedKeys={selected} items={[
          { key: '/', label: <Link to="/">Packages</Link> },
          { key: '/memberships', label: <Link to="/memberships">Memberships</Link> },
          { key: '/users', label: <Link to="/users">Users</Link> },
        ]} />
      </Layout.Sider>
      <Layout.Content style={{ padding: 24 }}>
        <Outlet />
      </Layout.Content>
    </Layout>
  )
}

function App() {
  const user = useAppSelector((s: RootState) => s.auth.user)
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* Public entry for scanned QR; will redirect to login if not authed, then resume */}
      <Route path="/qr/checkin/:token" element={<QrCheckInApprove />} />
      <Route element={user ? <Shell /> : <Navigate to="/login" replace />}>
        <Route index element={<Packages />} />
        <Route path="/memberships" element={<Memberships />} />
        <Route path="/users" element={<Users />} />
      </Route>
    </Routes>
  )
}

export default App
