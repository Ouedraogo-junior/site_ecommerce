import { useState, useEffect } from 'react'
import { productsAPI } from '../utils/api'
import ProductCard from '../components/ProductCard'
import './Shop.css'

const CATEGORIES = [
  { key: 'all', label: 'Tout' },
  { key: 'laptop', label: 'Laptops' },
  { key: 'desktop', label: 'PC Bureau' },
  { key: 'accessoire', label: 'Accessoires' },
  { key: 'composant', label: 'Composants' },
]

export default function Shop() {
  const [products, setProducts] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    productsAPI.getAll({ available: true })
      .then(res => {
        setProducts(res.data)
        setFiltered(res.data)
      })
      .catch(() => setError('Impossible de charger les produits. Veuillez réessayer.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let result = products

    if (activeCategory !== 'all') {
      result = result.filter(p => p.category === activeCategory)
    }

    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      )
    }

    setFiltered(result)
  }, [activeCategory, search, products])

  return (
    <main className="shop">
      <div className="shop__inner">
        {/* Header */}
        <div className="shop__header">
          <div>
            <h1 className="shop__title">Boutique</h1>
            <p className="shop__sub">
              {loading ? '…' : `${filtered.length} produit${filtered.length > 1 ? 's' : ''} disponible${filtered.length > 1 ? 's' : ''}`}
            </p>
          </div>

          {/* Search */}
          <div className="shop__search">
            <SearchIcon />
            <input
              type="search"
              placeholder="Rechercher un produit…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Rechercher"
            />
          </div>
        </div>

        {/* Category tabs */}
        <div className="shop__tabs" role="tablist">
          {CATEGORIES.map(cat => (
            <button
              key={cat.key}
              role="tab"
              aria-selected={activeCategory === cat.key}
              className={`shop__tab ${activeCategory === cat.key ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.key)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Products */}
        {loading && (
          <div className="products-grid">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="skeleton-card" />
            ))}
          </div>
        )}

        {error && (
          <div className="shop__error" role="alert">
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>Réessayer</button>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="shop__empty">
            <p>Aucun produit trouvé.</p>
            {(search || activeCategory !== 'all') && (
              <button onClick={() => { setSearch(''); setActiveCategory('all') }}>
                Réinitialiser les filtres
              </button>
            )}
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="products-grid">
            {filtered.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  )
}
