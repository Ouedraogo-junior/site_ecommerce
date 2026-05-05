import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { openWhatsApp, repairMessage, contactMessage } from '../utils/whatsapp'
import { productsAPI } from '../utils/api'
import ProductCard from '../components/ProductCard'
import './Home.css'

const SERVICES = [
  { name: 'Écran cassé', delay: '24–48h', icon: '🖥️' },
  { name: 'Clavier HS', delay: '24h', icon: '⌨️' },
  { name: 'Virus / Réinstallation OS', delay: '2–4h', icon: '🛡️' },
  { name: 'Remplacement batterie', delay: '1–2h', icon: '🔋' },
  { name: 'Réparation carte mère', delay: '48–72h', icon: '🔧' },
  { name: 'Récupération de données', delay: '24–48h', icon: '💾' },
]

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productsAPI.getAll({ available: true })
      .then(res => setFeaturedProducts(res.data.slice(0, 3)))
      .catch(() => setFeaturedProducts([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="home">
      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero__inner">
          <span className="hero__tag">Ouagadougou, Burkina Faso</span>
          <h1 className="hero__title">
            Votre spécialiste<br />en <em>informatique</em>
          </h1>
          <p className="hero__sub">
            Achat d'ordinateurs, accessoires, et réparation rapide.<br />
            Contactez-nous directement.
          </p>

          <div className="hero__actions">
            <button
              className="action-card action-card--repair"
              onClick={() => openWhatsApp(repairMessage())}
            >
              <div className="action-card__icon action-card__icon--repair">
                <WrenchIcon />
              </div>
              <div className="action-card__content">
                <strong>Réparation</strong>
                <span>Diagnostic & devis gratuit</span>
              </div>
              <ArrowIcon />
            </button>

            <Link to="/boutique" className="action-card action-card--shop">
              <div className="action-card__icon action-card__icon--shop">
                <ShopIcon />
              </div>
              <div className="action-card__content">
                <strong>Acheter</strong>
                <span>PC, laptops & accessoires</span>
              </div>
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>

      {/* ── PRODUITS VEDETTES ── */}
      <section className="section">
        <div className="section__inner">
          <div className="section__head">
            <h2 className="section__title">Produits populaires</h2>
            <Link to="/boutique" className="section__more">Tout voir →</Link>
          </div>

          {loading ? (
            <div className="products-skeleton">
              {[1, 2, 3].map(i => <div key={i} className="skeleton-card" />)}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="products-grid">
              {featuredProducts.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <p className="empty-state">Les produits arrivent bientôt.</p>
          )}
        </div>
      </section>

      {/* ── SERVICES RÉPARATION ── */}
      <section className="section section--alt">
        <div className="section__inner">
          <div className="section__head">
            <h2 className="section__title">Services de réparation</h2>
            <Link to="/reparation" className="section__more">Demander un devis →</Link>
          </div>

          <div className="services-grid">
            {SERVICES.map((s) => (
              <div key={s.name} className="service-card">
                <span className="service-card__icon">{s.icon}</span>
                <div>
                  <p className="service-card__name">{s.name}</p>
                  <p className="service-card__delay">{s.delay}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA WHATSAPP ── */}
      <section className="section">
        <div className="section__inner">
          <div className="cta-banner">
            <div className="cta-banner__text">
              <h3>Vous avez une question ?</h3>
              <p>Disponible du lundi au samedi, 8h–18h</p>
            </div>
            <button
              className="cta-banner__btn"
              onClick={() => openWhatsApp(contactMessage())}
            >
              <WAIcon />
              Nous écrire sur WhatsApp
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}

/* ── SVG Icons ── */
function WrenchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
    </svg>
  )
}

function ShopIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
      <line x1="3" y1="6" x2="21" y2="6"/>
      <path d="M16 10a4 4 0 01-8 0"/>
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6"/>
    </svg>
  )
}

function WAIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  )
}
