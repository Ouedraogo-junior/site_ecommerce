// src/components/admin/profile/ProfileModal.jsx
import { useState } from 'react'
import { profileAPI } from '../../../utils/api'

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  border: '1px solid #e2e8f0',
  borderRadius: '8px',
  fontSize: '14px',
  outline: 'none',
  transition: 'border-color .15s',
  boxSizing: 'border-box',
  background: '#fff',
}

const focusStyle = { borderColor: '#1D9E75' }

function Field({ label, type = 'text', value, onChange, placeholder, error }) {
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ marginBottom: '16px' }}>
      <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#374151', marginBottom: '5px' }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{ ...inputStyle, ...(focused ? focusStyle : {}), ...(error ? { borderColor: '#ef4444' } : {}) }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {error && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#ef4444' }}>{error}</p>}
    </div>
  )
}

export default function ProfileModal({ user, onClose, onSaved }) {
  const [tab, setTab] = useState('info') // 'info' | 'password'

  // Champs info
  const [name,  setName]  = useState(user?.name  || '')
  const [email, setEmail] = useState(user?.email || '')

  // Champs password
  const [currentPwd, setCurrentPwd] = useState('')
  const [newPwd,     setNewPwd]     = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')

  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handleSubmit = async () => {
    setErrors({})
    setSuccess('')
    setLoading(true)

    const payload = tab === 'info'
      ? { name, email }
      : { current_password: currentPwd, password: newPwd, password_confirmation: confirmPwd }

    try {
      await profileAPI.update(payload)
      setSuccess(tab === 'info' ? 'Informations mises à jour.' : 'Mot de passe modifié.')
      if (tab === 'password') { setCurrentPwd(''); setNewPwd(''); setConfirmPwd('') }
      if (onSaved) onSaved()
    } catch (err) {
      const data = err.response?.data
      if (data?.errors) setErrors(data.errors)
      else setErrors({ _global: data?.message || 'Une erreur est survenue.' })
    } finally {
      setLoading(false)
    }
  }

  const tabBtn = (key, label) => (
    <button
      onClick={() => { setTab(key); setErrors({}); setSuccess('') }}
      style={{
        padding: '7px 18px',
        borderRadius: '7px',
        border: 'none',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: 500,
        background: tab === key ? '#1D9E75' : 'transparent',
        color:      tab === key ? '#fff'     : '#6b7280',
        transition: 'all .15s',
      }}
    >
      {label}
    </button>
  )

  return (
    /* Overlay */
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,.45)', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
      }}
    >
      {/* Modal */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: '16px',
          width: '420px', maxWidth: '95vw',
          boxShadow: '0 20px 60px rgba(0,0,0,.18)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ padding: '24px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: 42, height: 42, borderRadius: '50%',
              background: 'linear-gradient(135deg,#1D9E75,#0d7a5a)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700, fontSize: '16px',
            }}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '15px', color: '#111827' }}>Mon profil</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>{user?.email}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: '20px', lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        {/* Tabs */}
        <div style={{ padding: '16px 24px 0', display: 'flex', gap: '4px', background: '#f9fafb', margin: '16px 24px 0', borderRadius: '9px' }}>
          {tabBtn('info',     'Informations')}
          {tabBtn('password', 'Mot de passe')}
        </div>

        {/* Body */}
        <div style={{ padding: '20px 24px 24px' }}>
          {errors._global && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', marginBottom: '16px', fontSize: '13px', color: '#dc2626' }}>
              {errors._global}
            </div>
          )}
          {success && (
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '10px 14px', marginBottom: '16px', fontSize: '13px', color: '#16a34a' }}>
              {success}
            </div>
          )}

          {tab === 'info' ? (
            <>
              <Field label="Nom"   value={name}  onChange={e => setName(e.target.value)}  error={errors.name?.[0]} />
              <Field label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} error={errors.email?.[0]} />
            </>
          ) : (
            <>
              <Field label="Mot de passe actuel"       type="password" value={currentPwd} onChange={e => setCurrentPwd(e.target.value)} error={errors.current_password?.[0]} />
              <Field label="Nouveau mot de passe"      type="password" value={newPwd}     onChange={e => setNewPwd(e.target.value)}     error={errors.password?.[0]} />
              <Field label="Confirmer le mot de passe" type="password" value={confirmPwd} onChange={e => setConfirmPwd(e.target.value)} />
            </>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button
              onClick={onClose}
              style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', fontSize: '14px', color: '#374151' }}
            >
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{
                padding: '9px 20px', borderRadius: '8px', border: 'none',
                background: loading ? '#a7f3d0' : '#1D9E75',
                color: '#fff', cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '14px', fontWeight: 500, transition: 'background .15s',
              }}
            >
              {loading ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}