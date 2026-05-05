import { openWhatsApp, repairMessage } from '../utils/whatsapp'
import './Repair.css'

const SERVICES = [
  {
    icon: '🖥️',
    name: 'Écran cassé',
    desc: 'Remplacement d\'écran LCD, OLED ou dalle tactile.',
    delay: '24–48h',
    price: 'Sur devis',
  },
  {
    icon: '⌨️',
    name: 'Clavier HS',
    desc: 'Remplacement de touches, clavier complet ou dalle trackpad.',
    delay: '24h',
    price: 'Sur devis',
  },
  {
    icon: '🛡️',
    name: 'Virus & Réinstallation OS',
    desc: 'Nettoyage de malwares, réinstallation Windows ou Linux.',
    delay: '2–4h',
    price: 'À partir de 5 000 FCFA',
  },
  {
    icon: '🔋',
    name: 'Remplacement de batterie',
    desc: 'Batterie neuve compatible toutes marques.',
    delay: '1–2h',
    price: 'Sur devis',
  },
  {
    icon: '🔧',
    name: 'Réparation carte mère',
    desc: 'Soudure, remplacement de composants, courts-circuits.',
    delay: '48–72h',
    price: 'Sur devis',
  },
  {
    icon: '💾',
    name: 'Récupération de données',
    desc: 'Disque dur endommagé, partitions perdues, suppression accidentelle.',
    delay: '24–48h',
    price: 'Sur devis',
  },
  {
    icon: '🌡️',
    name: 'Surchauffe & ventilation',
    desc: 'Nettoyage, remplacement de pâte thermique et ventilateur.',
    delay: '2–4h',
    price: 'À partir de 3 000 FCFA',
  },
  {
    icon: '🔌',
    name: 'Port de charge HS',
    desc: 'Remplacement du port USB-C, barrel jack ou MagSafe.',
    delay: '24–48h',
    price: 'Sur devis',
  },
]

const STEPS = [
  { num: '01', title: 'Contactez-nous', desc: 'Envoyez un message WhatsApp avec une description ou une photo du problème.' },
  { num: '02', title: 'Devis gratuit', desc: 'Nous analysons votre problème et vous envoyons un devis sans engagement.' },
  { num: '03', title: 'Déposez votre appareil', desc: 'Apportez votre ordinateur à notre atelier à Ouagadougou.' },
  { num: '04', title: 'Récupérez votre PC', desc: 'Vous êtes notifié dès la réparation terminée. Garantie 3 mois sur les pièces.' },
]

export default function Repair() {
  return (
    <main className="repair">
      {/* Hero */}
      <section className="repair-hero">
        <div className="repair-hero__inner">
          <span className="repair-hero__tag">Réparation rapide</span>
          <h1 className="repair-hero__title">
            Votre ordinateur<br />entre de bonnes mains
          </h1>
          <p className="repair-hero__sub">
            Diagnostic gratuit, devis sans engagement, réparation en 24 à 72h selon la panne.
            Toutes marques — Dell, HP, Lenovo, Asus, Acer…
          </p>

          <div className="repair-hero__guarantees">
            <span className="guarantee-pill">✓ Diagnostic gratuit</span>
            <span className="guarantee-pill">✓ Devis sans engagement</span>
            <span className="guarantee-pill">✓ Garantie 3 mois</span>
          </div>

          <button
            className="repair-hero__cta"
            onClick={() => openWhatsApp(repairMessage())}
          >
            <WAIcon />
            Demander un devis sur WhatsApp
          </button>
        </div>
      </section>

      {/* Services grid */}
      <section className="section">
        <div className="section__inner">
          <h2 className="section__title">Nos services</h2>
          <div className="services-grid">
            {SERVICES.map(s => (
              <div key={s.name} className="service-item">
                <div className="service-item__icon">{s.icon}</div>
                <div className="service-item__body">
                  <h3 className="service-item__name">{s.name}</h3>
                  <p className="service-item__desc">{s.desc}</p>
                  <div className="service-item__meta">
                    <span className="service-item__delay">⏱ {s.delay}</span>
                    <span className="service-item__price">{s.price}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section section--alt">
        <div className="section__inner">
          <h2 className="section__title">Comment ça marche ?</h2>
          <div className="steps">
            {STEPS.map(step => (
              <div key={step.num} className="step">
                <div className="step__num">{step.num}</div>
                <div>
                  <h3 className="step__title">{step.title}</h3>
                  <p className="step__desc">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="section">
        <div className="section__inner">
          <div className="repair-cta">
            <h2>Prêt à faire réparer votre ordinateur ?</h2>
            <p>Envoyez-nous une photo ou une description de la panne — on s'occupe du reste.</p>
            <button
              className="repair-cta__btn"
              onClick={() => openWhatsApp(repairMessage())}
            >
              <WAIcon />
              Contacter sur WhatsApp
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}

function WAIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  )
}
