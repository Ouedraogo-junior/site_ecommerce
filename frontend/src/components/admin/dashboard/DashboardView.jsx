import StatCard from './StatCard'
import CatBadge from '../shared/CatBadge'
import { icons } from '../shared/Icon'
import { CATEGORIES, CAT_COLOR } from '../constants'

export default function DashboardView({ products }) {
  const total     = products.length
  const available = products.filter(p => p.available).length
  const outStock  = products.filter(p => (p.stock ?? 0) === 0).length

  // Valeur totale : somme sur toutes les variantes
  const totalVal = products.reduce((sum, p) => {
    const variants = p.variants ?? []
    if (variants.length === 0) return sum
    return sum + variants.reduce((s, v) => s + parseFloat(v.price || 0) * (v.stock || 0), 0)
  }, 0)

  const byCategory = CATEGORIES.map(c => ({
    ...c,
    count: products.filter(p => p.category === c.key).length,
  }))

  const recent = [...products]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)

  return (
    <div className="dashboard-view">
      <div className="stats-grid">
        <StatCard label="Total produits"   value={total}     color="#1D9E75" iconPath={icons.products} />
        <StatCard label="Disponibles"      value={available} color="#185FA5" iconPath={icons.check}    sub={`${total - available} indisponibles`} />
        <StatCard label="Rupture de stock" value={outStock}  color="#E07B00" iconPath={icons.box}      />
        <StatCard
          label="Valeur stock"
          value={`${totalVal.toLocaleString('fr-FR')} F`}
          color="#7B5EA7"
          iconPath={icons.tag}
        />
      </div>

      <div className="dash-bottom">
        <div className="dash-section">
          <h3 className="section-title">Par catégorie</h3>
          <div className="cat-bars">
            {byCategory.map(c => (
              <div key={c.key} className="cat-bar-row">
                <span className="cat-bar-label">{c.label}</span>
                <div className="cat-bar-track">
                  <div
                    className="cat-bar-fill"
                    style={{
                      width:      total ? `${(c.count / total) * 100}%` : '0%',
                      background: CAT_COLOR[c.key],
                    }}
                  />
                </div>
                <span className="cat-bar-count">{c.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-section">
          <h3 className="section-title">Ajouts récents</h3>
          <div className="recent-list">
            {recent.length === 0 && <p className="empty-msg">Aucun produit.</p>}
            {recent.map(p => {
              const thumb = p.images?.[0]?.url ?? null
              const minPrice = p.variants?.length
                ? Math.min(...p.variants.map(v => parseFloat(v.price || 0)))
                : null
              return (
                <div key={p.id} className="recent-item">
                  <div className="recent-thumb">
                    {thumb ? <img src={thumb} alt={p.name} /> : <span>{p.name[0]}</span>}
                  </div>
                  <div className="recent-info">
                    <span className="recent-name">{p.name}</span>
                    <CatBadge cat={p.category} />
                  </div>
                  {minPrice !== null && (
                    <span className="recent-price">
                      {p.variants.length > 1 ? 'À partir de ' : ''}
                      {minPrice.toLocaleString('fr-FR')} F
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}