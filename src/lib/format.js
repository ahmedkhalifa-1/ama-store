/* Small formatting helpers shared by the whole store. */

export function num(value) {
  return Number(value).toLocaleString('en-US')
}

export function hasPrice(piece) {
  return piece.price != null && piece.price !== ''
}

export function money(piece) {
  if (!hasPrice(piece)) return 'Price on request'
  const n = Number(piece.price)
  if (Number.isNaN(n)) return String(piece.price)
  return `${num(n)} ${piece.currency || 'EGP'}`
}

export function tagText(piece, placeholder) {
  if (!hasPrice(piece)) return placeholder || '–'
  const n = Number(piece.price)
  return Number.isNaN(n) ? String(piece.price) : num(n)
}

export function whatsappLink(number, text) {
  const digits = String(number || '').replace(/[^\d]/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(text || '')}`
}
