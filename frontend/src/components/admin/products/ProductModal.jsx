import { useState, useRef } from 'react'
import Icon, { icons } from '../shared/Icon'
import { CATEGORIES, EMPTY_PRODUCT_FORM, EMPTY_VARIANT } from '../constants'
import { productsAPI } from '../../../utils/api'

// ── Helpers ────────────────────────────────────────────────────────────────

const ATTRIBUTE_TYPES = ['RAM', 'Stockage', 'Couleur', 'Processeur', 'Connectivité', 'Autre']

function newVariant() {
  return JSON.parse(JSON.stringify(EMPTY_VARIANT))
}

function buildFormData(productForm, variants) {
  const fd = new FormData()
  fd.append('name',        productForm.name)
  fd.append('description', productForm.description || '')
  fd.append('category',    productForm.category)

  variants.forEach((v, vi) => {
    fd.append(`variants[${vi}][price]`,     parseFloat(v.price))
    fd.append(`variants[${vi}][stock]`,     parseInt(v.stock))
    fd.append(`variants[${vi}][available]`, v.available ? '1' : '0')
    if (v.sku) fd.append(`variants[${vi}][sku]`, v.sku)

    v.attributes.forEach((a, ai) => {
      fd.append(`variants[${vi}][attributes][${ai}][type]`,  a.type)
      fd.append(`variants[${vi}][attributes][${ai}][value]`, a.value)
    })

    v.images.forEach((img, ii) => {
      if (img.file) fd.append(`variants[${vi}][images][${ii}]`, img.file)
    })
    v.image_urls.forEach((url, ii) => {
      if (url) fd.append(`variants[${vi}][image_urls][${ii}]`, url)
    })
  })

  return fd
}

// ── Sub-components ─────────────────────────────────────────────────────────

function ImageUploader({ images, imageUrls, onAddFile, onAddUrl, onRemoveFile, onRemoveUrl }) {
  const fileRef = useRef(null)
  const [urlInput, setUrlInput] = useState('')

  const handleFile = e => {
    const files = Array.from(e.target.files)
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = () => onAddFile(file, reader.result)
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  const handleAddUrl = () => {
    if (urlInput.trim()) { onAddUrl(urlInput.trim()); setUrlInput('') }
  }

  return (
    <div className="image-uploader">
      {/* Previews fichiers */}
      {images.length > 0 && (
        <div className="image-preview-row">
          {images.map((img, i) => (
            <div key={i} className="image-preview-thumb">
              <img src={img.preview} alt="" />
              <button className="img-remove-btn" onClick={() => onRemoveFile(i)}>
                <Icon d={icons.close} size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Previews URLs */}
      {imageUrls.length > 0 && (
        <div className="image-preview-row">
          {imageUrls.map((url, i) => (
            <div key={i} className="image-preview-thumb">
              <img src={url} alt="" onError={e => e.target.style.opacity = 0.3} />
              <button className="img-remove-btn" onClick={() => onRemoveUrl(i)}>
                <Icon d={icons.close} size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="image-options">
        <label className="btn-upload">
          <Icon d={icons.image} size={14} /> Choisir fichier(s)
          <input
            ref={fileRef} type="file" accept="image/*" multiple
            style={{ display: 'none' }} onChange={handleFile}
          />
        </label>
        <span className="image-sep">ou</span>
        <div className="url-input-wrap">
          <input
            type="text" value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            placeholder="https://..."
            className="image-url-input"
            onKeyDown={e => e.key === 'Enter' && handleAddUrl()}
          />
          <button className="btn-ghost btn-sm" onClick={handleAddUrl}>Ajouter</button>
        </div>
      </div>
    </div>
  )
}

function AttributeRow({ attr, onChange, onRemove }) {
  return (
    <div className="attr-row">
      <select
        value={attr.type}
        onChange={e => onChange('type', e.target.value)}
        className="attr-type-select"
      >
        <option value="">Type…</option>
        {ATTRIBUTE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
      </select>
      <input
        type="text"
        value={attr.value}
        onChange={e => onChange('value', e.target.value)}
        placeholder="Valeur (ex: 16GB, Rouge…)"
        className="attr-value-input"
      />
      <button className="icon-btn danger" onClick={onRemove}>
        <Icon d={icons.close} size={14} />
      </button>
    </div>
  )
}

function VariantPanel({ variant, index, total, onChange, onRemove }) {
  const [open, setOpen] = useState(index === 0)

  const setField = (k, v) => onChange({ ...variant, [k]: v })

  const addAttr    = () => onChange({ ...variant, attributes: [...variant.attributes, { type: '', value: '' }] })
  const removeAttr = i  => onChange({ ...variant, attributes: variant.attributes.filter((_, j) => j !== i) })
  const updateAttr = (i, k, v) => {
    const attrs = [...variant.attributes]
    attrs[i] = { ...attrs[i], [k]: v }
    onChange({ ...variant, attributes: attrs })
  }

  const label = variant.attributes.length
    ? variant.attributes.map(a => `${a.type ? a.type + ': ' : ''}${a.value}`).join(' / ')
    : `Variante ${index + 1}`

  return (
    <div className={`variant-panel ${open ? 'open' : ''}`}>
      <div className="variant-panel-header" onClick={() => setOpen(o => !o)}>
        <div className="variant-panel-title">
          <Icon d={icons.variant} size={14} />
          <span>{label}</span>
          {variant.sku && <span className="sku-label">SKU: {variant.sku}</span>}
        </div>
        <div className="variant-panel-actions">
          {total > 1 && (
            <button
              className="icon-btn danger"
              onClick={e => { e.stopPropagation(); onRemove() }}
              title="Supprimer la variante"
            >
              <Icon d={icons.trash} size={14} />
            </button>
          )}
          <Icon d={open ? icons.chevronU : icons.chevronD} size={16} />
        </div>
      </div>

      {open && (
        <div className="variant-panel-body">
          <div className="form-grid">
            {/* Prix & Stock */}
            <div className="form-group">
              <label>Prix (FCFA) *</label>
              <input
                type="number" value={variant.price}
                onChange={e => setField('price', e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Stock</label>
              <input
                type="number" value={variant.stock}
                onChange={e => setField('stock', e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>SKU (optionnel)</label>
              <input
                type="text" value={variant.sku}
                onChange={e => setField('sku', e.target.value)}
                placeholder="REF-001"
              />
            </div>
            <div className="form-group">
              <label>Disponible</label>
              <div className="toggle-wrap">
                <button
                  className={`toggle ${variant.available ? 'on' : ''}`}
                  onClick={() => setField('available', !variant.available)}
                >
                  <span className="toggle-thumb" />
                </button>
                <span>{variant.available ? 'Oui' : 'Non'}</span>
              </div>
            </div>

            {/* Attributs */}
            <div className="form-group full">
              <div className="label-row">
                <label>Attributs</label>
                <button className="btn-ghost btn-sm" onClick={addAttr}>
                  <Icon d={icons.plus} size={12} /> Ajouter
                </button>
              </div>
              {variant.attributes.length === 0 && (
                <p className="hint-text">Aucun attribut (ex: RAM=16GB, Couleur=Rouge)</p>
              )}
              {variant.attributes.map((a, i) => (
                <AttributeRow
                  key={i}
                  attr={a}
                  onChange={(k, v) => updateAttr(i, k, v)}
                  onRemove={() => removeAttr(i)}
                />
              ))}
            </div>

            {/* Images de la variante */}
            <div className="form-group full">
              <label>Images de cette variante</label>
              <ImageUploader
                images={variant.images}
                imageUrls={variant.image_urls}
                onAddFile={(file, preview) =>
                  onChange({ ...variant, images: [...variant.images, { file, preview }] })
                }
                onAddUrl={url =>
                  onChange({ ...variant, image_urls: [...variant.image_urls, url] })
                }
                onRemoveFile={i =>
                  onChange({ ...variant, images: variant.images.filter((_, j) => j !== i) })
                }
                onRemoveUrl={i =>
                  onChange({ ...variant, image_urls: variant.image_urls.filter((_, j) => j !== i) })
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Modal Principal ────────────────────────────────────────────────────────

export default function ProductModal({ product, onClose, onSave }) {
  const isEdit = !!product?.id

  const [productForm, setProductForm] = useState(
    product
      ? { name: product.name, description: product.description || '', category: product.category }
      : { ...EMPTY_PRODUCT_FORM }
  )

  // Initialiser les variantes depuis le produit existant
  const initVariants = () => {
    if (!product?.variants?.length) return [newVariant()]
    return product.variants.map(v => ({
      id:         v.id,
      price:      v.price,
      stock:      v.stock,
      available:  v.available,
      sku:        v.sku || '',
      attributes: (v.attribute_values ?? []).map(a => ({
        id:    a.id,
        type:  a.attribute_type?.name || '',
        value: a.value,
      })),
      images:     [], // fichiers nouveaux uniquement
      image_urls: [], // URLs nouvelles uniquement
      existing_images: v.images ?? [], // pour affichage
      deleted_variant_images: [],
    }))
  }

  const [variants,    setVariants]    = useState(initVariants)
  // Images globales du produit
  const [prodImages,  setProdImages]  = useState([])
  const [prodImgUrls, setProdImgUrls] = useState([])
  const [deletedProductImages, setDeletedProductImages] = useState([])

  const [saving, setSaving] = useState(false)
  const [err,    setErr]    = useState('')
  const [tab,    setTab]    = useState('info') // 'info' | 'variants' | 'images'

  const setPF = (k, v) => setProductForm(f => ({ ...f, [k]: v }))

  const addVariant    = () => setVariants(vs => [...vs, newVariant()])
  const removeVariant = i  => setVariants(vs => vs.filter((_, j) => j !== i))
  const updateVariant = (i, v) => setVariants(vs => { const n = [...vs]; n[i] = v; return n })

  const validate = () => {
    if (!productForm.name.trim()) return 'Le nom du produit est requis.'
    for (let i = 0; i < variants.length; i++) {
      if (!variants[i].price || parseFloat(variants[i].price) < 0)
        return `Variante ${i + 1} : prix invalide.`
    }
    return null
  }

  const handleSave = async () => {
    const error = validate()
    if (error) { setErr(error); return }
    setSaving(true); setErr('')

    try {
      const fd = buildFormData(productForm, variants)

      // Images globales du produit
      prodImages.forEach((img, i) => fd.append(`product_images[${i}]`, img.file))
      prodImgUrls.forEach((url, i) => { if (url) fd.append(`product_image_urls[${i}]`, url) })
      deletedProductImages.forEach((id, i) => fd.append(`deleted_images[${i}]`, id))

      if (isEdit) {
        fd.append('_method', 'PUT')
        await productsAPI.update(product.id, fd)
      } else {
        await productsAPI.create(fd)
      }
      onSave()
    } catch (e) {
      console.error(e)
      setErr('Erreur lors de la sauvegarde.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2>{isEdit ? 'Modifier le produit' : 'Nouveau produit'}</h2>
          <button className="icon-btn" onClick={onClose}><Icon d={icons.close} /></button>
        </div>

        {/* Tabs */}
        <div className="modal-tabs">
          {[
            { key: 'info',     label: 'Informations' },
            { key: 'variants', label: `Variantes (${variants.length})` },
            { key: 'images',   label: 'Images produit' },
          ].map(t => (
            <button
              key={t.key}
              className={`modal-tab ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}
            >{t.label}</button>
          ))}
        </div>

        {err && <div className="form-error">{err}</div>}

        <div className="modal-body">

          {/* ── Tab : Informations ── */}
          {tab === 'info' && (
            <div className="form-grid">
              <div className="form-group full">
                <label>Nom *</label>
                <input
                  value={productForm.name}
                  onChange={e => setPF('name', e.target.value)}
                  placeholder="Nom du produit"
                />
              </div>
              <div className="form-group full">
                <label>Catégorie</label>
                <select value={productForm.category} onChange={e => setPF('category', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
                </select>
              </div>
              <div className="form-group full">
                <label>Description</label>
                <textarea
                  rows={4}
                  value={productForm.description}
                  onChange={e => setPF('description', e.target.value)}
                  placeholder="Description du produit…"
                />
              </div>
            </div>
          )}

          {/* ── Tab : Variantes ── */}
          {tab === 'variants' && (
            <div className="variants-section">
              {variants.map((v, i) => (
                <VariantPanel
                  key={i}
                  index={i}
                  total={variants.length}
                  variant={v}
                  onChange={updated => updateVariant(i, updated)}
                  onRemove={() => removeVariant(i)}
                />
              ))}
              <button className="btn-add-variant" onClick={addVariant}>
                <Icon d={icons.plus} size={16} /> Ajouter une variante
              </button>
            </div>
          )}

          {/* ── Tab : Images produit ── */}
          {tab === 'images' && (
            <div className="form-group full">
              <p className="hint-text">
                Images générales du produit (indépendantes des variantes).
              </p>

              {/* Images existantes */}
              {isEdit && product.images?.length > 0 && (
                <div className="existing-images">
                  <label>Images actuelles</label>
                  <div className="image-preview-row">
                    {product.images
                      .filter(img => !deletedProductImages.includes(img.id))
                      .map(img => (
                        <div key={img.id} className="image-preview-thumb">
                          <img src={img.url} alt="" />
                          <button
                            className="img-remove-btn"
                            onClick={() => setDeletedProductImages(d => [...d, img.id])}
                          >
                            <Icon d={icons.close} size={12} />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              <label>Ajouter des images</label>
              <ImageUploader
                images={prodImages}
                imageUrls={prodImgUrls}
                onAddFile={(file, preview) => setProdImages(imgs => [...imgs, { file, preview }])}
                onAddUrl={url => setProdImgUrls(urls => [...urls, url])}
                onRemoveFile={i => setProdImages(imgs => imgs.filter((_, j) => j !== i))}
                onRemoveUrl={i => setProdImgUrls(urls => urls.filter((_, j) => j !== i))}
              />
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Enregistrement…' : isEdit ? 'Mettre à jour' : 'Créer'}
          </button>
        </div>
      </div>
    </div>
  )
}