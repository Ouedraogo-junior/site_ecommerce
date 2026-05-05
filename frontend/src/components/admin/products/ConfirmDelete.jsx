import { useState } from 'react'
import Icon, { icons } from '../shared/Icon'

export default function ConfirmDelete({ product, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false)

  const handle = async () => {
    setLoading(true)
    await onConfirm()
    setLoading(false)
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-sm">
        <div className="modal-header">
          <h2>Supprimer le produit</h2>
          <button className="icon-btn" onClick={onClose}><Icon d={icons.close} /></button>
        </div>
        <p className="delete-msg">
          Confirmer la suppression de <strong>{product.name}</strong> ?{' '}
          Cette action supprimera aussi toutes ses variantes et images. Elle est irréversible.
        </p>
        <div className="modal-footer">
          <button className="btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn-danger" onClick={handle} disabled={loading}>
            {loading ? 'Suppression…' : 'Supprimer'}
          </button>
        </div>
      </div>
    </div>
  )
}