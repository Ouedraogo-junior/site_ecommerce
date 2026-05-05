import { CATEGORIES, CAT_COLOR } from '../constants'

export default function CatBadge({ cat }) {
  const c = CATEGORIES.find(c => c.key === cat)
  return (
    <span className="cat-badge" style={{ '--c': CAT_COLOR[cat] || '#888' }}>
      {c?.label || cat}
    </span>
  )
}