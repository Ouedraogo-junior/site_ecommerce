import { useState, useEffect, useCallback } from 'react'
import { openWhatsApp, buyMessage, formatPrice } from '../utils/whatsapp'
import './ProductDetailModal.css'

// ── Icons ──────────────────────────────────────────────────────────────────

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/>
      <line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  )
}

function ChevronIcon({ dir }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={dir === 'left' ? '15 18 9 12 15 6' : '9 18 15 12 9 6'} />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  )
}

// ── Helpers ────────────────────────────────────────────────────────────────

// Regroupe les attributs par type pour construire les sélecteurs
// ex: { RAM: ['8GB','16GB'], Couleur: ['Noir','Blanc'] }
function groupAttributeTypes(variants) {
  const map = {}
  variants.forEach(v => {
    (v.attribute_values ?? []).forEach(a => {
      const type = a.attribute_type?.name ?? 'Option'
      if (!map[type]) map[type] = new Set()
      map[type].add(a.value)
    })
  })
  return Object.fromEntries(Object.entries(map).map(([k, v]) => [k, [...v]]))
}

// Trouve la variante qui correspond à la sélection courante
function findMatchingVariant(variants, selection) {
  return variants.find(v => {
    const attrs = v.attribute_values ?? []
    return Object.entries(selection).every(([type, value]) =>
      attrs.some(a => a.attribute_type?.name === type && a.value === value)
    )
  }) ?? null
}

// ── Modal ──────────────────────────────────────────────────────────────────

export default function ProductDetailModal({ product, onClose }) {
  const variants    = product.variants ?? []
  const attrTypes   = groupAttributeTypes(variants)
  const hasVariants = Object.keys(attrTypes).length > 0

  // Sélection courante : { RAM: '8GB', Couleur: 'Noir' }
  const [selection, setSelection] = useState(() => {
    const init = {}
    Object.entries(attrTypes).forEach(([type, values]) => { init[type] = values[0] })
    return init
  })

  const selectedVariant = hasVariants
    ? findMatchingVariant(variants, selection)
    : variants[0] ?? null

  // Images : variante sélectionnée en priorité, sinon images globales du produit
  const allImages = [
    ...(selectedVariant?.images ?? []),
    ...(product.images ?? []),
  ]
  const images = allImages.length ? allImages : []

  const [imgIndex, setImgIndex] = useState(0)

  // Reset image index quand la variante change
  useEffect(() => { setImgIndex(0) }, [selectedVariant?.id])

  // Fermer avec Escape
  const handleKey = useCallback(e => {
    if (e.key === 'Escape') onClose()
  }, [onClose])
  useEffect(() => {
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [handleKey])

  // Bloquer le scroll du body
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const prevImg = () => setImgIndex(i => (i - 1 + images.length) % images.length)
  const nextImg = () => setImgIndex(i => (i + 1) % images.length)

  const available = selectedVariant?.available && selectedVariant?.stock > 0

  const handleBuy = () => {
    const attrStr = Object.entries(selection).map(([k, v]) => `${k}: ${v}`).join(', ')
    const enriched = {
      ...product,
      price: selectedVariant?.price ?? 0,
      name:  attrStr ? `${product.name} (${attrStr})` : product.name,
    }
    openWhatsApp(buyMessage(enriched))
  }

  return (
    <div className="pdm-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="pdm" role="dialog" aria-modal="true" aria-label={product.name}>

        {/* Close */}
        <button className="pdm__close" onClick={onClose} aria-label="Fermer">
          <CloseIcon />
        </button>

        {/* ── Colonne gauche : images ── */}
        <div className="pdm__gallery">
          <div className="pdm__main-img">
            {images.length > 0 ? (
              <>
                <img
                  key={images[imgIndex]?.url}
                  src={images[imgIndex]?.url}
                  alt={product.name}
                  className="pdm__img"
                />
                {images.length > 1 && (
                  <>
                    <button className="pdm__nav pdm__nav--prev" onClick={prevImg}>
                      <ChevronIcon dir="left" />
                    </button>
                    <button className="pdm__nav pdm__nav--next" onClick={nextImg}>
                      <ChevronIcon dir="right" />
                    </button>
                    <span className="pdm__counter">{imgIndex + 1}/{images.length}</span>
                  </>
                )}
              </>
            ) : (
              <div className="pdm__no-img">Pas d'image</div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="pdm__thumbs">
              {images.map((img, i) => (
                <button
                  key={i}
                  className={`pdm__thumb ${i === imgIndex ? 'active' : ''}`}
                  onClick={() => setImgIndex(i)}
                >
                  <img src={img.url} alt={`${product.name} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Colonne droite : infos ── */}
        <div className="pdm__info">
          <span className="pdm__category">{product.category}</span>
          <h2 className="pdm__name">{product.name}</h2>

          {product.description && (
            <p className="pdm__desc">{product.description}</p>
          )}

          {/* Sélecteurs d'attributs */}
          {hasVariants && (
            <div className="pdm__attrs">
              {Object.entries(attrTypes).map(([type, values]) => (
                <div key={type} className="pdm__attr-group">
                  <span className="pdm__attr-label">{type}</span>
                  <div className="pdm__attr-options">
                    {values.map(val => {
                      // Vérifier si cette option est disponible avec la sélection courante
                      const testSelection = { ...selection, [type]: val }
                      const match = findMatchingVariant(variants, testSelection)
                      const disabled = !match || (!match.available || match.stock === 0)
                      return (
                        <button
                          key={val}
                          className={`pdm__attr-btn ${selection[type] === val ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
                          onClick={() => !disabled && setSelection(s => ({ ...s, [type]: val }))}
                          disabled={disabled}
                          title={disabled ? 'Indisponible' : ''}
                        >
                          {val}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Prix + stock */}
          {/* <div className="pdm__price-row">
            <span className="pdm__price">
              {selectedVariant
                ? `${parseFloat(selectedVariant.price).toLocaleString('fr-FR')} FCFA`
                : '—'}
            </span>
            {selectedVariant && (
              <span className={`pdm__stock ${available ? '' : 'out'}`}>
                {available
                  ? `${selectedVariant.stock} en stock`
                  : 'Rupture de stock'}
              </span>
            )}
          </div> */}

            <div className="pdm__price-row">
            <span className="pdm__price">
              {selectedVariant
                ? `${parseFloat(selectedVariant.price).toLocaleString('fr-FR')} FCFA`
                : '—'}
            </span>
            {selectedVariant && (
              <span className={`pdm__stock ${available ? '' : 'out'}`}>
                {available ? 'Disponible' : 'Indisponible'}
              </span>
            )}
          </div>

          {/* SKU */}
          {selectedVariant?.sku && (
            <p className="pdm__sku">Réf : {selectedVariant.sku}</p>
          )}

          {/* CTA */}
          <button
            className="pdm__buy-btn"
            onClick={handleBuy}
            disabled={!available}
          >
            <WhatsAppIcon />
            {available ? 'Commander via WhatsApp' : 'Indisponible'}
          </button>
        </div>

      </div>
    </div>
  )
}