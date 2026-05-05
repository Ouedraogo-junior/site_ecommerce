import { Routes, Route, useLocation, Navigate, BrowserRouter } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Repair from './pages/Repair'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  if (user === undefined) return null
  if (!user) return <Navigate to="/login" replace />
  return children
}

function Layout() {
  const location = useLocation()
  const hideNavbar = ['/login'].includes(location.pathname)
  return (
    <>
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/"           element={<Home />} />
        <Route path="/boutique"   element={<Shop />} />
        <Route path="/reparation" element={<Repair />} />
        <Route path="/login"      element={<Login />} />
        <Route path="/admin/produits"      element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Home />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Layout />
      </AuthProvider>
    </BrowserRouter>
  )
}