/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  // The store's own stylesheet (src/styles/store.css) sets the base look, and
  // every colour lives in src/styles/theme.css. Tailwind is here for the odd
  // utility class only, so it defines no colours of its own.
  corePlugins: { preflight: false },
  theme: { extend: {} },
  plugins: []
}
