import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// host: true lets you open the store on your phone over the same Wi-Fi
// (Vite prints a "Network" address when it starts).
export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5173 }
})
