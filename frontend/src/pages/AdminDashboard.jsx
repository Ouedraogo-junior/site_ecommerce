// src/pages/AdminDashboard.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { productsAPI } from '../utils/api'

import Icon, { icons } from '../components/admin/shared/Icon'
import DashboardView  from '../components/admin/dashboard/DashboardView'
import ProductsView   from '../components/admin/products/ProductsView'
import ProductModal   from '../components/admin/products/ProductModal'
import ConfirmDelete  from '../components/admin/products/ConfirmDelete'
import ProfileModal        from '../components/admin/profile/ProfileModal'
import logo from '../../../frontend/src/assets/images/logo.png'

import '../styles/Admin.css'

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate          = useNavigate()
  const [view,     setView]     = useState('dashboard')
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(null)   // null | 'form' | 'delete'
  const [selected, setSelected] = useState(null)
  const [profileOpen, setProfileOpen] = useState(false)

  const fetchProducts = async () => {
    try {
      const { data } = await productsAPI.getAll()
      setProducts(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleProfileSaved = async () => {
    // Recharge l'utilisateur depuis le contexte si votre AuthContext expose un refresh,
    // sinon un simple rechargement de page suffit :
    window.location.reload()
  }


  useEffect(() => { fetchProducts() }, [])

  const handleLogout = async () => { await logout(); navigate('/login') }

  const openAdd    = ()  => { setSelected(null); setModal('form') }
  const openEdit   = (p) => { setSelected(p);    setModal('form') }
  const openDelete = (p) => { setSelected(p);    setModal('delete') }
  const closeModal = ()  => { setModal(null); setSelected(null) }

  const handleSave   = async () => { closeModal(); await fetchProducts() }
  const handleDelete = async () => {
    await productsAPI.delete(selected.id)
    closeModal()
    await fetchProducts()
  }

  return (
    <div className="admin-layout">

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <img src={logo} alt="MomoTrade" width="32" height="32" style={{ borderRadius: '8px', objectFit: 'cover' }} />
          <span>MomoTrade</span>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-section-label">Navigation</p>
          <button
            className={`nav-item ${view === 'dashboard' ? 'active' : ''}`}
            onClick={() => setView('dashboard')}
          >
            <Icon d={icons.dashboard} size={18} /> Dashboard
          </button>
          <button
            className={`nav-item ${view === 'products' ? 'active' : ''}`}
            onClick={() => setView('products')}
          >
            <Icon d={icons.products} size={18} /> Produits
            <span className="nav-badge">{products.length}</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div
            className="user-info"
            onClick={() => setProfileOpen(true)}
            style={{ cursor: 'pointer' }}
            title="Modifier le profil"
          >
            <div className="user-avatar">{user?.name?.[0] || 'A'}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">Administrateur</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <Icon d={icons.logout} size={16} /> Déconnexion
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1 className="admin-title">
              {view === 'dashboard' ? 'Dashboard' : 'Gestion des produits'}
            </h1>
            <p className="admin-subtitle">
              {view === 'dashboard'
                ? `Bonjour, ${user?.name} 👋`
                : `${products.length} produit${products.length > 1 ? 's' : ''} au total`}
            </p>
          </div>
        </header>

        <div className="admin-content">
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <span>Chargement…</span>
            </div>
          ) : view === 'dashboard' ? (
            <DashboardView products={products} />
          ) : (
            <ProductsView
              products={products}
              onAdd={openAdd}
              onEdit={openEdit}
              onDelete={openDelete}
            />
          )}
        </div>
      </main>

      {/* ── Modals ── */}
      {modal === 'form' && (
        <ProductModal product={selected} onClose={closeModal} onSave={handleSave} />
      )}
      {modal === 'delete' && selected && (
        <ConfirmDelete product={selected} onClose={closeModal} onConfirm={handleDelete} />
      )}

      {profileOpen && (
        <ProfileModal
          user={user}
          onClose={() => setProfileOpen(false)}
          onSaved={handleProfileSaved}
        />
      )}
    </div>
  )
}