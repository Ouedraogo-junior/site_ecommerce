import { useState, Fragment } from 'react'
import Icon, { icons } from '../shared/Icon'
import CatBadge from '../shared/CatBadge'
import { CATEGORIES } from '../constants'

export default function ProductsView({ products, onAdd, onEdit, onDelete }) {
  const [search,    setSearch]    = useState('')
  const [catFilter, setCat]       = useState('all')
  const [lightbox,  setLightbox]  = useState(null)
  const [expanded,  setExpanded]  = useState({}) // { [productId]: bool }

  const filtered = products.filter(p => {
    const matchCat    = catFilter === 'all' || p.category === catFilter
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const toggleExpand = id =>
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }))

  return (
    <div className="products-view">

      {/* Lightbox */}
      {lightbox && (
        <div className="lightbox-overlay" onClick={() => setLightbox(null)}>
          <button className="lightbox-close" onClick={() => setLightbox(null)}>
            <Icon d={icons.close} size={20} />
          </button>
          <img
            src={lightbox} alt="Aperçu" className="lightbox-img"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}

      {/* Toolbar */}
      <div className="products-toolbar">
        <div className="search-wrap">
          <Icon d={icons.search} size={16} />
          <input
            className="search-input"
            placeholder="Rechercher un produit…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="cat-tabs">
          <button
            className={`cat-tab ${catFilter === 'all' ? 'active' : ''}`}
            onClick={() => setCat('all')}
          >Tous</button>
          {CATEGORIES.map(c => (
            <button
              key={c.key}
              className={`cat-tab ${catFilter === c.key ? 'active' : ''}`}
              onClick={() => setCat(c.key)}
            >{c.label}</button>
          ))}
        </div>
        <button className="btn-primary" onClick={onAdd}>
          <Icon d={icons.plus} size={16} /> Ajouter
        </button>
      </div>

      {/* Table */}
      <div className="products-table-wrap">
        <table className="products-table">
          <thead>
            <tr>
              <th>Produit</th>
              <th>Catégorie</th>
              <th>Variantes</th>
              <th>Prix</th>
              <th>Stock total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="empty-msg">Aucun produit trouvé.</td></tr>
            )}

            {filtered.map(p => {
              const thumb    = p.images?.[0]?.url ?? null
              const variants = p.variants ?? []
              const prices   = variants.map(v => parseFloat(v.price || 0))
              const minPrice = prices.length ? Math.min(...prices) : null
              const maxPrice = prices.length ? Math.max(...prices) : null
              const totalStock = variants.reduce((s, v) => s + (v.stock || 0), 0)
              const isOpen   = !!expanded[p.id]

              return (
                <>
                  {/* Ligne produit */}
                  <Fragment key={p.id}>
                  <tr className={`product-row ${isOpen ? 'expanded' : ''}`}>
                    <td>
                      <div className="product-cell">
                        <div
                          className={`product-thumb ${thumb ? 'clickable' : ''}`}
                          onClick={() => thumb && setLightbox(thumb)}
                          title={thumb ? 'Voir en grand' : ''}
                        >
                          {thumb
                            ? <img src={thumb} alt={p.name} />
                            : <span>{p.name[0]}</span>}
                        </div>
                        <div>
                          <div className="product-name">{p.name}</div>
                          {p.description && (
                            <div className="product-desc">
                              {p.description.slice(0, 60)}{p.description.length > 60 ? '…' : ''}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td><CatBadge cat={p.category} /></td>

                    <td>
                      <span className="variant-count">
                        {variants.length} variante{variants.length !== 1 ? 's' : ''}
                      </span>
                    </td>

                    <td className="price-cell">
                      {minPrice === null ? '—' : minPrice === maxPrice
                        ? `${minPrice.toLocaleString('fr-FR')} F`
                        : `${minPrice.toLocaleString('fr-FR')} – ${maxPrice.toLocaleString('fr-FR')} F`}
                    </td>

                    <td>
                      <span className={`stock-badge ${totalStock === 0 ? 'out' : totalStock < 5 ? 'low' : ''}`}>
                        {totalStock}
                      </span>
                    </td>

                    <td>
                      <div className="row-actions">
                        {variants.length > 0 && (
                          <button
                            className="icon-btn"
                            onClick={() => toggleExpand(p.id)}
                            title={isOpen ? 'Réduire' : 'Voir les variantes'}
                          >
                            <Icon d={isOpen ? icons.chevronU : icons.chevronD} size={16} />
                          </button>
                        )}
                        <button className="icon-btn" onClick={() => onEdit(p)} title="Modifier">
                          <Icon d={icons.edit} size={16} />
                        </button>
                        <button className="icon-btn danger" onClick={() => onDelete(p)} title="Supprimer">
                          <Icon d={icons.trash} size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Lignes variantes (expandable) */}
                  {isOpen && variants.map(v => {
                    const attrs = v.attribute_values ?? []
                    const vThumb = v.images?.[0]?.url ?? null
                    return (
                      <tr key={`v-${v.id}`} className="variant-row">
                        <td colSpan={1}>
                          <div className="variant-cell">
                            <div
                              className={`variant-thumb ${vThumb ? 'clickable' : ''}`}
                              onClick={() => vThumb && setLightbox(vThumb)}
                            >
                              {vThumb
                                ? <img src={vThumb} alt="variante" />
                                : <span className="variant-thumb-placeholder">—</span>}
                            </div>
                            <div className="variant-attrs">
                              {attrs.map(a => (
                                <span key={a.id} className="attr-chip">
                                  <span className="attr-type">{a.attribute_type?.name}</span>
                                  <span className="attr-value">{a.value}</span>
                                </span>
                              ))}
                              {attrs.length === 0 && <span className="attr-chip">Variante #{v.id}</span>}
                            </div>
                          </div>
                        </td>
                        <td></td>
                        <td>
                          {v.sku && <span className="sku-label">SKU: {v.sku}</span>}
                        </td>
                        <td className="price-cell">
                          {parseFloat(v.price || 0).toLocaleString('fr-FR')} F
                        </td>
                        <td>
                          <span className={`stock-badge ${v.stock === 0 ? 'out' : v.stock < 5 ? 'low' : ''}`}>
                            {v.stock}
                          </span>
                        </td>
                        <td>
                          <span className={`status-dot ${v.available ? 'on' : 'off'}`}>
                            {v.available ? 'Dispo' : 'Indispo'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                  </Fragment>
                </>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}