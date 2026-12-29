/* =========================================================================
   TEMPORARY local pieces.

   These are only used when the app cannot read from Supabase: no .env file
   yet, or the database did not answer. They are the three real coats with
   the same names, prices and text as the first store he saw, so the page
   never opens empty.

   Prices, sizes, measurements and condition are EMPTY or PLACEHOLDER until
   the real ones are in the database. Once Supabase is connected this file is
   ignored. The shape matches what src/lib/products.js mapRow() produces.
   ========================================================================= */

export const seedProducts = [
  {
    id: 'seed-peacoat',
    slug: 'peacoat',
    sort_order: 1,
    visible: true,
    status: 'available',
    stock: 1,
    category: 'clothes',
    garment_type: 'coat',
    brand: '',
    name: 'Burgundy wool peacoat',
    short_name: 'Burgundy peacoat',
    price: 2450,
    currency: 'EGP',
    condition: '',
    condition_note: '',
    source_type: 'shop',
    source_name: '',
    size_label: '',
    sizes: [],
    measurements: { chest: null, length: null, shoulder: null, sleeve: null, waist: null, inseam: null },
    colours: [{ name: 'Burgundy', hex: '#6b2434' }],
    description: 'Six-button front, welt pockets, a collar that stands when it is turned up.',
    images: {
      front: '/img/peacoat-front.png',
      back: '/img/peacoat-back.png',
      side: '/img/peacoat-side.png',
      styling: null
    },
    attributes: {
      colour: 'Burgundy',
      fabric: 'Wool blend, heavy hand',
      fit: 'Double-breasted, notch collar, tab cuffs',
      care: 'Dry clean'
    }
  },
  {
    id: 'seed-boucle',
    slug: 'boucle',
    sort_order: 2,
    visible: true,
    status: 'available',
    stock: 1,
    category: 'clothes',
    garment_type: 'coat',
    brand: '',
    name: 'Cream bouclé coat',
    short_name: 'Cream bouclé coat',
    price: 2950,
    currency: 'EGP',
    condition: '',
    condition_note: '',
    source_type: 'shop',
    source_name: '',
    size_label: '',
    sizes: [],
    measurements: { chest: null, length: null, shoulder: null, sleeve: null, waist: null, inseam: null },
    colours: [{ name: 'Cream', hex: '#e9dfcb' }],
    description: 'Soft, textured, cut long enough to cover a suit jacket underneath.',
    images: {
      front: '/img/boucle-front.png',
      back: '/img/boucle-back.png',
      side: '/img/boucle-side.png',
      styling: null
    },
    attributes: {
      colour: 'Cream',
      fabric: 'Bouclé wool blend',
      fit: 'Longline, single button, patch pockets',
      care: 'Dry clean'
    }
  },
  {
    id: 'seed-suede',
    slug: 'suede',
    sort_order: 3,
    visible: true,
    status: 'available',
    stock: 1,
    category: 'clothes',
    garment_type: 'coat',
    brand: '',
    name: 'Rust suede coat with shearling',
    short_name: 'Rust suede coat',
    price: 2750,
    currency: 'EGP',
    condition: '',
    condition_note: '',
    source_type: 'shop',
    source_name: '',
    size_label: '',
    sizes: [],
    measurements: { chest: null, length: null, shoulder: null, sleeve: null, waist: null, inseam: null },
    colours: [{ name: 'Rust', hex: '#a9482b' }],
    description: 'Shearling at the collar, cuffs and pocket edges. The loudest of the three.',
    images: {
      front: '/img/suede-front.png',
      back: '/img/suede-back.png',
      side: '/img/suede-side.png',
      styling: null
    },
    attributes: {
      colour: 'Rust',
      fabric: 'Suede, shearling trim',
      fit: 'Relaxed, mid-length, single button',
      care: 'Leather specialist only'
    }
  }
]

export default seedProducts
