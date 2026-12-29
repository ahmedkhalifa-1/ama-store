# AMA — the store

One quiet page: the AMA wordmark first, a strip of short lines, then the
curved metal rail with the pieces hanging from it. Tap a piece and it opens
alone, with its measurements, its condition and where it came from.

Colours are Ink #0E0E0E, Bone #F4F1EC and Steel #6E7A85 — an archive
catalogue, so the garments carry the colour and the page stays quiet. Both
typefaces, the whole palette and the display face live in
**`src/styles/theme.css`**. Nothing else in the project hard-codes a colour.

React 18 + Vite 5 + Tailwind 3 + Supabase. Mobile first. The pieces come from
the database, not from the code.

---

## 1. Run it on your machine

Needs Node.js 18 or newer (`node -v`). Windows, Mac or Linux.

```
npm install
npm run dev
```

Vite prints a **Local** link (`http://localhost:5173`) and a **Network** link.
Open the Network one on your phone, on the same Wi-Fi.

With no `.env` file the store still opens, on the three built-in coats, so you
can look at the design before the database exists.

## 2. Connect Supabase

1. Supabase → **Project Settings → API**. Copy the **Project URL** and the
   **anon public** key.
2. Copy `.env.example` to `.env` (Windows: right-click → copy, rename to
   `.env`, no `example`), and put both values in it.
3. Supabase → **SQL Editor → New query**, paste all of `supabase/schema.sql`,
   change the admin email at the top to the email you log in with, press **Run**.

The schema is safe to run again: it never drops a table, a column or a row.

## 3. What is in the database

| table | what it holds |
| --- | --- |
| `products` | one row per piece: price, `cost_price`, `shipping_cost`, condition, measurements in cm, `source_type`, `status` |
| `size_charts` | height + weight → size, per garment type |
| `orders` | what a buyer sent from the site, with a reference like `AMA-0007` |
| `admins` | the emails allowed to write |

`source_type` is one column, and it is one of:
`shop`, `consignment`, `bale`, `stock`, `wekala`, `krimi`, `manufacturing`.

`status` is `available`, `reserved` or `sold`. A sold piece is never deleted:
it stays in the table, `published` stays true, and the site draws it as sold
out — on the rail with a SOLD tag, in the rack list as SOLD, and in the sold
list at the bottom of the page.

Measurements are real numbers in centimetres: `chest_cm`, `length_cm`,
`shoulder_cm`, `sleeve_cm` (and `waist_cm`, `inseam_cm` for trousers).

## 4. The numbers he asked for

```
-- profit on every piece
select * from public.product_profit order by profit desc;

-- profit in total, plus what is tied up in stock
select * from public.profit_summary;

-- profit line by line, from the orders
select * from public.order_lines;
```

Profit is `price - cost_price - shipping_cost`. In `profit_summary` only sold
pieces count as money made; everything unsold shows as `money_tied_in_stock`.

## 5. Adding a piece

Table Editor → `products` → Insert row:

- `slug` — one word, no spaces (`peacoat`)
- `name`, `price`, `cost_price`, `shipping_cost`
- `source_type` — where it came from; `source_name` — the shop or the bale
- `status` — `available`
- `condition` — `new_with_tags` / `new` / `excellent` / `good` / `fair`;
  `condition_note` — the honest sentence
- `size_label` — what the label says
- `chest_cm`, `length_cm`, `shoulder_cm`, `sleeve_cm` — with a tape, flat
- `garment_type` — `coat` / `jacket` / `shirt` / `knit` / `tee` / `trousers`,
  this is what the size guide looks up
- `images` — front, back, side. Either a full Storage URL
  (`https://xxxx.supabase.co/storage/v1/object/public/product-images/...`)
  or a file inside `public/img/`
- `published` — true when it is ready to be seen
- `position` — the order on the rail

Photos go in the **product-images** bucket. Public can look, only the admin
can upload.

## 6. Selling a piece

```
update public.products
   set status = 'sold', sold_at = now()
 where slug = 'peacoat';
```

That is the whole thing. The piece stays published, the site draws it as sold,
and it moves into the sold list.

## 7. Files worth knowing

```
supabase/schema.sql        the whole database, one paste
src/data/site.js           all the words, the WhatsApp number, preview mode
src/lib/products.js        reading pieces, the column list
src/lib/labels.js          the words for source types and conditions
src/components/PiecePage.jsx   the piece page: condition, measurements, size guide
src/components/BagDrawer.jsx   the bag and the order form
src/styles/store.css       the whole look
docs/التركيب-عربي.md       نفس الخطوات بالعربي
```

## 8. Before it goes live

In `src/data/site.js`:

- `preview: true` → `false` (turns on Add to bag, Send the order, WhatsApp)
- `pricesArePlaceholders: true` → `false`
- `brand.whatsapp` → the AMA number, not a personal one

## 9. Deploy

Any static host: `npm run build`, then upload the `dist` folder. Vercel and
Netlify both build it for you if you connect the repo (`npm run build`,
output `dist`). Add the two `.env` values in the host's settings too.

---

## 6. Where to change things

| what | where |
| --- | --- |
| every colour, both typefaces | `src/styles/theme.css` |
| the wordmark size in the hero | `.hero__mark img` in `src/styles/store.css` |
| the lines in the strip under the wordmark | `site.marquee.lines` in `src/data/site.js` |
| section numbers and headings | `num` / `title` in `src/data/site.js` |
| the section order | `src/App.jsx`, the `<main>` block |
| the words on the piece page (details, delivery, care) | `src/components/PiecePage.jsx` |

**Dark page.** `theme.css` already carries a `[data-theme='dark']` set of the
same tokens; switching means putting `data-theme="dark"` on `<html>`. The
photographs are cut-outs shot on white, so a dark page also means re-cutting
them with transparency first.

## 7. The interaction, in one place

- **The rail** — drag it with a mouse, swipe it with a finger. While it moves
  each piece shows its **front**; when it comes to rest (half a second still)
  it turns over to its **back**. On a mouse, resting the pointer on one piece
  turns that one over. The switch lives in `src/hooks/useRail.js`
  (`markMoving`) and in the `.piece__img--back` rules in `store.css`.
- **The piece page** — the photos are one swipeable strip with an arrow on
  each side, a count (`1 / 3`) and the name of the view. Arrow keys work too.
- **Details, Delivery, Care** — open from the start, still collapsible.
- **Search and filters** — one question, not two. The text box and the three
  pickers (size, type, availability) narrow the same list; whatever is
  filtering shows as a removable chip above the rail.
- **Motion** — the wordmark lifts and grows on scroll, the rail drifts a
  little, sections fade in, the strip scrolls. All of it stops under
  `prefers-reduced-motion`.

## 8. What is still a placeholder

Prices, sizes and measurements are still the temporary ones. `site.preview`
stays `true` (ordering locked) and `site.pricesArePlaceholders` stays `true`
until the real numbers are in the database. The WhatsApp number is Ahmed's own
line, a stand-in until AMA has its own.

## 9. The page as it stands

Hero wordmark (bone) -> the dark band with one lit piece and the red marquee
crossing it -> 01 The rack (rail) -> 02 The list -> 03 Every piece (cards) ->
04 The label -> one of each -> 05 Sold -> footer.

- The marquee band is the only coloured thing on the page. Its colour is
  `--band` in `theme.css` (#8E1B2B). Nothing else uses it.
- The display face is Instrument Serif; the text face is Inter Tight. Both are
  set in `theme.css`, both load from `public/fonts`.
- Nothing on the page counts the pieces: the rail, the list, the card grid,
  the sold list and "More from the drop" all take as many as the database
  holds.
- Every piece opens on its first photo (the front). The page no longer labels
  photos front / back / side; the arrows and the counter are the only
  vocabulary.
