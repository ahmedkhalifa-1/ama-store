# public/hero — the intro film

    public/hero/ama-intro-9x16.mp4

- 9:16 portrait, 720x1280 or larger, H.264 MP4, muted, plays once.
- The build inlines this file into the single-file site. If it is missing, the page
  opens straight onto the hero with the wordmark docked in the header.
- The wordmark baked into the film is measured against `WD_W / WD_CX / WD_CY` in
  `store.js` (every half second, in clip pixels). If a new clip moves the mark,
  re-measure those three arrays or the DOM handover will not line up.
- `--film-lift` in `store.css` brightens the clip's ground (#E4E4E4) to the page's
  white. Change that one number if a future clip arrives on a different white.

`logo-ink.png` and `logo-cream.png` are the keyed wordmark: ink for the page,
cream kept for a dark ground (unused today).
