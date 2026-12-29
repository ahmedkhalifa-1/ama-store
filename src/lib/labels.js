/* The words the store uses for the values in the database. */

export const SOURCE_LABELS = {
  shop: 'Shop',
  consignment: 'Consignment',
  bale: 'Bale',
  stock: 'Stock',
  wekala: 'Wekala',
  krimi: 'Krimi',
  manufacturing: 'Made for AMA'
}

export const CONDITION_LABELS = {
  new_with_tags: 'New with tags',
  new: 'New',
  excellent: 'Excellent',
  good: 'Good',
  fair: 'Fair'
}

/* Garment types, as the filters and the list call them. The key is what
   products.garment_type holds in the database. */
export const GARMENT_LABELS = {
  coat: 'Coats',
  jacket: 'Jackets',
  blazer: 'Blazers',
  suit: 'Suits',
  trousers: 'Trousers',
  jeans: 'Jeans',
  shirt: 'Shirts',
  knitwear: 'Knitwear',
  tshirt: 'T-shirts',
  other: 'Other'
}

/* One piece: "Coat", not "Coats". Used on tags and single-piece lines. */
export const GARMENT_NAMES = {
  coat: 'Coat', jacket: 'Jacket', blazer: 'Blazer', suit: 'Suit',
  trousers: 'Trousers', jeans: 'Jeans', shirt: 'Shirt', knitwear: 'Knitwear',
  tshirt: 'T-shirt', other: 'Other'
}

export function garmentName(value) {
  if (!value) return ''
  return GARMENT_NAMES[value] || String(value).replace(/_/g, ' ')
}

export function garmentLabel(value) {
  if (!value) return ''
  return GARMENT_LABELS[value] || String(value).replace(/_/g, ' ')
}

/* Condition, on the three-step scale buyers already know from resale sites:
   new / gently used / used. The database keeps the finer value. */
export const CONDITION_SCALE = {
  new_with_tags: 1,
  new: 1,
  excellent: 2,
  good: 2,
  fair: 3
}

export function conditionScale(value) {
  const level = CONDITION_SCALE[value] || 0
  const label = level === 1 ? 'New' : level === 2 ? 'Gently used' : level === 3 ? 'Used' : ''
  return { level, label }
}

/* Which shelf a garment type belongs to, for the breadcrumb. */
export const GARMENT_GROUP = {
  coat: 'Outerwear',
  jacket: 'Outerwear',
  blazer: 'Outerwear',
  suit: 'Outerwear',
  trousers: 'Trousers',
  jeans: 'Trousers',
  shirt: 'Tops',
  knitwear: 'Tops',
  tshirt: 'Tops'
}

export function garmentGroup(value) {
  return GARMENT_GROUP[value] || 'Clothing'
}

/* The measurements, in the order they are read off a tape. */
export const MEASUREMENTS = [
  { key: 'chest', label: 'Chest' },
  { key: 'length', label: 'Length' },
  { key: 'shoulder', label: 'Shoulder' },
  { key: 'sleeve', label: 'Sleeve' },
  { key: 'waist', label: 'Waist' },
  { key: 'inseam', label: 'Inseam' }
]

export function sourceLabel(value) {
  if (!value) return ''
  return SOURCE_LABELS[value] || String(value)
}

export function conditionLabel(value) {
  if (!value) return ''
  return CONDITION_LABELS[value] || String(value).replace(/_/g, ' ')
}

/* 104 -> "104". Keeps a half centimetre when there is one: 104.5 */
export function cmValue(value) {
  const n = Number(value)
  if (Number.isNaN(n)) return String(value)
  return n.toLocaleString('en-US', { maximumFractionDigits: 1 })
}
