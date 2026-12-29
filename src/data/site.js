/* =========================================================================
   AMA — إعدادات المتجر وكل الكلام.

   ده الملف الوحيد اللي محتاج تفتحه عشان تغير أي حاجة:
   الألوان، الكلام، رقم الواتساب، كلام الأزرار، وقائمة الشريط المتحرك.

   المنتجات نفسها مش هنا. المنتجات بتيجي من قاعدة البيانات.

   طريقة التعديل: غير القيمة اللي بين علامتين التنصيص، احفظ، وابني الملف تاني.
   ========================================================================= */

export const site = {

  /* =======================================================================
     الألوان
     كل لون هنا بيغذي المتجر كله. غير الهيكس واحفظ.

     --bg      لون الصفحة (العظمي الفاتح)
     --ink     لون الكلام الأساسي
     --band    الأحمر بتاع الشريط المتحرك
     --label   لون العناوين الصغيرة والأرقام (01، 02، THE RACK)
     ======================================================================= */
  theme: {
    bg: '#F4F1EC',        // لون خلفية الصفحة
    paper: '#EDE8E0',     // خلفية شريط الليبل، أغمق درجة من الصفحة
    ink: '#0E0E0E',       // لون الكلام الأساسي والعنوان الكبير
    inkSoft: '#4A4744',   // لون النص العادي
    muted: '#625C55',     // لون الكلام الثانوي والوصف الصغير
    line: '#DFD8CC',      // لون الخطوط الرفيعة الفاصلة
    band: '#8E1B2B',      // الأحمر بتاع الشريط المتحرك
    label: '#8E1B2B',     // لون العناوين الصغيرة والأرقام — غيره لو عايز لون تاني
    accent: '#6E7A85'     // الرمادي المزرق، بيستخدم في الحدود والنقط
  },
  /* PREVIEW MODE
     true  = ordering stays locked ("Ordering opens soon").
     false = ordering opens: Add to bag, Send the order and the WhatsApp
             button all work.
     Keep true until the real prices and sizes are in the database. */
  /* وضع المعاينة: سيبها true لحد ما الأسعار والمقاسات الحقيقية تدخل. */
  preview: true,

  // Shown on the hang tags and in lists while a piece has no price.
  pricePlaceholder: '–',

  // Kept for the dashboard: while true the numbers in the seed data are
  // temporary. Nothing on the customer's page mentions it.
  pricesArePlaceholders: true,

  /* البراند: الاسم ورقم الواتساب. كل أزرار الواتساب بتفتح الرقم ده. */
  brand: {
    name: 'AMA',
    arabicName: 'أما',
    // Every WhatsApp button opens this number. Replace when AMA has its own line.
    whatsapp: '+201204077607',
    instagram: '', // e.g. 'ama.vault203' — leave '' to hide
    email: ''      // e.g. 'hello@ama.eg' — leave '' to hide
  },

  /* The first screen: the wordmark, not a photograph. */
  /* أول شاشة: العنوان الكبير والسطر اللي تحته. */
  hero: {
    eyebrow: 'Drop 01 — Winter',
    line: 'Three coats, one of each.',
    emptyLine: 'The rack is empty right now.',
    cue: 'Enter the drop'
  },

  /* The strip under the wordmark. Short lines, any number of them, separated
     by a dot. Edit this list and the strip follows. */
  /* الشريط الأحمر المتحرك. زود أو اقلل في القايمة وهو بيمشي لوحده. */
  marquee: {
    lines: ['Sold stays sold', 'About us', 'One of each', 'Measured in cm']
  },

  /* The tabs over the rail. The id must match products.category in Supabase. */
  categories: [
    { id: 'clothes', label: 'Clothes', empty: '' },
    { id: 'bottoms', label: 'Bottoms', empty: 'Nothing in bottoms yet.' },
    { id: 'accessories', label: 'Accessories', empty: 'Nothing in accessories yet.' }
  ],

  /* Section 01 — the rail. */
  /* القسم 01 — الرف. */
  rack: {
    num: '01',
    eyebrow: 'The rack',
    fine: '',
    empty: 'Nothing on this part of the rack yet.'
  },

  /* Section 02 — the same pieces as a list. */
  drop: {
    num: '02',
    eyebrow: 'The list',
    title: 'Everything on it',
    note: ''
  },

  /* Section 03 — every piece as cards. */
  /* القسم 02 — كل القطع في مكان واحد. */
  grid: {
    num: '02',
    eyebrow: 'In one place',
    title: 'All pieces'
  },

  /* Section 04 — the label. */
  /* القسم 03 — الليبل: كلام البراند نفسه. */
  label: {
    num: '03',
    eyebrow: 'The label',
    statement:
      'One rack, not a season. Picked by hand in Port Said, measured with a tape.',
    principles: [
      { title: 'One of each', text: 'A single piece, not a size run. Sold pieces stay up, marked sold.' },
      { title: 'Measured', text: 'Chest, length, shoulder and sleeve in centimetres, taken flat.' },
      { title: 'The real photo', text: 'What you see is the piece you get. No stand-in model.' }
    ]
  },

  lastPieces: {
    eyebrow: 'One of each',
    text: 'One piece each. Sold ones move to the sold list and stay there.'
  },

  /* Section 04 — everything already sold. */
  /* القسم 04 — اللي اتباع. */
  archive: {
    num: '04',
    eyebrow: 'Sold',
    title: 'Nothing sold yet',
    text: ''
  },

  /* Search and the filters under it. */
  search: {
    placeholder: 'Search the drop',
    size: 'Size',
    type: 'Type',
    availability: 'Availability',
    all: 'All',
    available: 'Available',
    sold: 'Sold out',
    clear: 'Clear all',
    count: (n) => (n === 1 ? '1 piece' : `${n} pieces`),
    none: 'Nothing matches. Clear a filter.'
  },

  /* السلة: كلام الشاشة الفاضية وزرار الإرسال. */
  bag: {
    empty: 'Nothing in the bag yet.',
    send: 'Send the order',
    sendWa: 'Send the order on WhatsApp',
    fine: 'Nothing is paid here. AMA confirms the piece, the price and the delivery on WhatsApp.',
    previewLocked: 'Ordering opens soon',
    previewFine: 'Nothing is paid on the site. AMA confirms the piece and the delivery on WhatsApp.'
  },

  /* الفوتر. */
  footer: {
    line: 'AMA — Port Said, Egypt',
    note: 'Prices and measurements are confirmed on WhatsApp before anything is paid.'
  }
}

export default site
