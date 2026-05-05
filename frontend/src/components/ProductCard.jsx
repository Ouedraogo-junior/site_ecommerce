import { useState } from 'react'
import ProductDetailModal from './ProductDetailModal'
import './ProductCard.css'

const CATEGORY_LABELS = {
  laptop:     'Laptop',
  desktop:    'PC Bureau',
  accessoire: 'Accessoire',
  composant:  'Composant',
}

const PLACEHOLDER_ICONS = {
  laptop: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <rect x="3" y="4" width="18" height="12" rx="1.5"/>
      <polyline points="8 20 12 16 16 20"/>
      <line x1="2" y1="20" x2="22" y2="20"/>
    </svg>
  ),
  desktop: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <rect x="2" y="3" width="20" height="14" rx="2"/>
      <path d="M8 21h8M12 17v4"/>
    </svg>
  ),
  accessoire: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
    </svg>
  ),
  composant: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <rect x="5" y="2" width="14" height="20" rx="2"/>
      <line x1="9" y1="9" x2="15" y2="9"/>
      <line x1="9" y1="13" x2="15" y2="13"/>
      <line x1="9" y1="17" x2="12" y2="17"/>
    </svg>
  ),
}

function ChevronIcon({ dir }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={dir === 'left' ? '15 18 9 12 15 6' : '9 18 15 12 9 6'} />
    </svg>
  )
}

export default function ProductCard({ product, size = 'normal' }) {
  const images = product.images?.length ? product.images : []
  const [current, setCurrent]   = useState(0)
  const [modalOpen, setModal]   = useState(false)

  // Prix affiché sur la card : min des variantes
  const variants = product.variants ?? []
  const prices   = variants.map(v => parseFloat(v.price || 0)).filter(Boolean)
  const minPrice = prices.length ? Math.min(...prices) : null
  const maxPrice = prices.length ? Math.max(...prices) : null
  const hasRange = minPrice !== null && minPrice !== maxPrice

  const available = variants.some(v => v.available && v.stock > 0)

  const icon          = PLACEHOLDER_ICONS[product.category] || PLACEHOLDER_ICONS.accessoire
  const categoryLabel = CATEGORY_LABELS[product.category]   || product.category

  const prev = e => { e.stopPropagation(); setCurrent(i => (i - 1 + images.length) % images.length) }
  const next = e => { e.stopPropagation(); setCurrent(i => (i + 1) % images.length) }

  return (
    <>
      <article
        className={`product-card product-card--${size}`}
        onClick={() => setModal(true)}
        style={{ cursor: 'pointer' }}
      >
        <div className="product-card__img">
          {images.length > 0 ? (
            <>
              <img
                src={images[current].url}
                alt={`${product.name} ${current + 1}`}
                loading="lazy"
                className="product-card__slide"
              />
              {images.length > 1 && (
                <>
                  <button className="product-card__nav product-card__nav--prev" onClick={prev} aria-label="Image précédente">
                    <ChevronIcon dir="left" />
                  </button>
                  <button className="product-card__nav product-card__nav--next" onClick={next} aria-label="Image suivante">
                    <ChevronIcon dir="right" />
                  </button>
                  <div className="product-card__dots">
                    {images.map((_, i) => (
                      <button
                        key={i}
                        className={`product-card__dot ${i === current ? 'active' : ''}`}
                        onClick={e => { e.stopPropagation(); setCurrent(i) }}
                        aria-label={`Image ${i + 1}`}
                      />
                    ))}
                  </div>
                  <span className="product-card__counter">{current + 1}/{images.length}</span>
                </>
              )}
            </>
          ) : (
            <div className="product-card__placeholder">{icon}</div>
          )}
          <span className="product-card__badge">{categoryLabel}</span>
        </div>

        <div className="product-card__body">
          <h3 className="product-card__name">{product.name}</h3>
          {product.description && (
            <p className="product-card__desc">{product.description}</p>
          )}
          <div className="product-card__footer">
            <span className="product-card__price">
              {minPrice === null ? '—' : (
                <>
                  {hasRange ? 'À partir de ' : ''}
                  {minPrice.toLocaleString('fr-FR')} <small>FCFA</small>
                </>
              )}
            </span>
            <span className={`product-card__status ${available ? 'avail' : 'unavail'}`}>
              {available ? 'Voir les options' : 'Indisponible'}
            </span>
          </div>
        </div>
      </article>

      {modalOpen && (
        <ProductDetailModal product={product} onClose={() => setModal(false)} />
      )}
    </>
  )
}