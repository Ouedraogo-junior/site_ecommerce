// ============================================================
// CONFIGURATION WHATSAPP
// Remplacez par le vrai numéro du commerçant (format international, sans +)
// Exemple Burkina Faso : 22670000000
// ============================================================
export const WA_NUMBER = '22600000000'

/**
 * Ouvre WhatsApp avec un message pré-rempli
 * @param {string} message - Message à envoyer
 */
export const openWhatsApp = (message) => {
  const encoded = encodeURIComponent(message)
  const url = `https://wa.me/${WA_NUMBER}?text=${encoded}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

/**
 * Génère le message pour un achat produit
 */
export const buyMessage = (product) =>
  `Bonjour MomoTrade ! 👋\n\nJe suis intéressé(e) par :\n*${product.name}*\nPrix : ${formatPrice(product.price)} FCFA\n\nEst-ce disponible ?`

/**
 * Message pour une demande de réparation
 */
export const repairMessage = () =>
  `Bonjour MomoTrade ! 👋\n\nJ'ai besoin de faire réparer mon ordinateur.\n\nVoici mon problème : `

/**
 * Message générique de contact
 */
export const contactMessage = () =>
  `Bonjour MomoTrade ! 👋\n\nJ'aimerais avoir des informations.`

/**
 * Formate un prix en FCFA avec séparateur de milliers
 */
export const formatPrice = (price) =>
  Number(price).toLocaleString('fr-FR')
