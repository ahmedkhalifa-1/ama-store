import { supabase, isSupabaseConfigured } from './supabaseClient'
import { seedProducts } from '../data/seed'

/* Reading pieces out of Supabase.

   The site reads the view `products_public`, never the products table. The
   view only returns published pieces and it leaves out cost_price, so what a
   piece cost is not in the browser at all.

   A row looks like this:
     id, slug, name, short_name, brand, category, garment_type,
     source_type, source_name, status, condition, condition_note,
     price, currency, size_label, sizes[], chest_cm, length_cm,
     shoulder_cm, sleeve_cm, waist_cm, inseam_cm, colour, colour_hex,
     fabric, fit, care, description, images[], stock, position, sold_at

   mapRow() turns one row into the shape the page draws, so the components
   never care where the data came from. */

const PUBLIC_COLUMNS = [
  'id',
  'slug',
  'name',
  'short_name',
  'brand',
  'category',
  'garment_type',
  'source_type',
  'source_name',
  'status',
  'condition',
  'condition_note',
  'price',
  'currency',
  'size_label',
  'sizes',
  'chest_cm',
  'length_cm',
  'shoulder_cm',
  'sleeve_cm',
  'waist_cm',
  'inseam_cm',
  'colour',
  'colour_hex',
  'fabric',
  'fit',
  'care',
  'description',
  'images',
  'stock',
  'position',
  'sold_at',
  'created_at'
].join(',')

/* An image can be a path inside this app ("img/peacoat-front.jpg") or a full
   Supabase Storage URL ("https://xxxx.supabase.co/storage/v1/..."). */
function resolveImage(value) {
  if (!value) return null
  const v = String(value).trim()
  if (!v) return null
  if (/^https?:\/\//i.test(v)) return v
  return '/' + v.replace(/^\.?\//, '')
}

function numOrNull(value) {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isNaN(n) ? null : n
}

export function mapRow(row) {
  const images = Array.isArray(row.images) ? row.images : []
  const sizes = Array.isArray(row.sizes) ? row.sizes.filter(Boolean) : []
  const sizeLabel = row.size_label || sizes[0] || ''
  const price = numOrNull(row.price)

  /* The database says available / reserved / sold. An older row without a
     status falls back to stock. */
  const status =
    row.status === 'sold' || row.status === 'reserved'
      ? row.status
      : Number(row.stock) > 0
        ? 'available'
        : 'sold'

  return {
    id: row.id,
    slug: row.slug || row.id,
    sort_order: row.position == null ? 999 : Number(row.position),
    visible: true,
    status,
    sold: status === 'sold',
    stock: row.stock == null ? 0 : Number(row.stock),
    category: row.category || 'clothes',
    garment_type: row.garment_type || '',
    name: row.name || 'Untitled piece',
    short_name: row.short_name || row.name || '',
    brand: row.brand || '',
    price,
    currency: row.currency || 'EGP',
    size_label: sizeLabel,
    sizes: sizeLabel ? [sizeLabel] : sizes,
    condition: row.condition || '',
    condition_note: row.condition_note || '',
    source_type: row.source_type || '',
    source_name: row.source_name || '',
    measurements: {
      chest: numOrNull(row.chest_cm),
      length: numOrNull(row.length_cm),
      shoulder: numOrNull(row.shoulder_cm),
      sleeve: numOrNull(row.sleeve_cm),
      waist: numOrNull(row.waist_cm),
      inseam: numOrNull(row.inseam_cm)
    },
    colours: row.colour
      ? [{ name: row.colour, hex: row.colour_hex || '' }]
      : [],
    description: row.description || '',
    images: {
      front: resolveImage(images[0]),
      back: resolveImage(images[1]),
      side: resolveImage(images[2]),
      styling: resolveImage(images[3])
    },
    attributes: {
      colour: row.colour || '',
      fabric: row.fabric || '',
      fit: row.fit || '',
      care: row.care || ''
    }
  }
}

export function sortPieces(list) {
  return [...list].sort(
    (a, b) =>
      (a.sort_order ?? 999) - (b.sort_order ?? 999) ||
      String(a.name).localeCompare(String(b.name))
  )
}

/* Returns { products, source, error }.
   source "supabase" = live rows, "seed" = the temporary local pieces. */
export async function loadProducts() {
  if (!isSupabaseConfigured || !supabase) {
    return { products: seedProducts, source: 'seed', error: null }
  }

  const { data, error } = await supabase
    .from('products_public')
    .select(PUBLIC_COLUMNS)
    .order('position', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) {
    console.error('[AMA] Supabase read failed:', error.message)
    return { products: seedProducts, source: 'seed', error }
  }

  return {
    products: (data || []).map(mapRow),
    source: 'supabase',
    error: null
  }
}

/* The size charts, grouped by garment type:
   { coat: [ {size_label:'M', min_height_cm:168, ...}, ... ], shirt: [...] } */
export async function loadSizeCharts() {
  if (!isSupabaseConfigured || !supabase) return {}

  const { data, error } = await supabase
    .from('size_charts')
    .select(
      'garment_type,size_label,min_height_cm,max_height_cm,min_weight_kg,max_weight_kg,chest_min_cm,chest_max_cm,note'
    )

  if (error) {
    console.warn('[AMA] size charts not loaded:', error.message)
    return {}
  }

  const grouped = {}
  ;(data || []).forEach((row) => {
    if (!row.garment_type) return
    if (!grouped[row.garment_type]) grouped[row.garment_type] = []
    grouped[row.garment_type].push(row)
  })

  Object.values(grouped).forEach((list) =>
    list.sort((a, b) => (a.min_height_cm ?? 0) - (b.min_height_cm ?? 0))
  )

  return grouped
}
