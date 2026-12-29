import React from 'react'
import { createRoot } from 'react-dom/client'
import './styles/theme.css'
import './styles/fonts.css'
import './styles/store.css'
import './index.css'
import App from './App.jsx'
import site from './data/site.js'

/* =========================================================================
   إعدادات المستخدم — من أول الملف.
   لو الملف الواحد فيه بلوك AMA_SETTINGS في الأول، قيمه بتغلب اللي هنا.
   ========================================================================= */
function merge(base, over) {
  if (!over || typeof over !== 'object') return base
  const out = Array.isArray(base) ? base.slice() : Object.assign({}, base)
  Object.keys(over).forEach((k) => {
    const b = out[k]
    const o = over[k]
    if (b && o && typeof b === 'object' && typeof o === 'object' && !Array.isArray(b)) {
      out[k] = merge(b, o)
    } else if (o !== undefined && o !== null && o !== '') {
      out[k] = o
    }
  })
  return out
}
if (typeof window !== 'undefined' && window.AMA_SETTINGS) {
  const merged = merge(site, window.AMA_SETTINGS)
  Object.keys(merged).forEach((k) => { site[k] = merged[k] })
}

/* الألوان بتيجي من src/data/site.js — عدّل هناك، مش هنا. */
const t = site.theme || {}
const root = document.documentElement
const map = {
  bg: '--bg', paper: '--paper', ink: '--ink', inkSoft: '--ink-soft',
  muted: '--muted', line: '--line', band: '--band', label: '--label-colour',
  accent: '--accent'
}
Object.keys(map).forEach((k) => {
  if (t[k]) root.style.setProperty(map[k], t[k])
})

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
