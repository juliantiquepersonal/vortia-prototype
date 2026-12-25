import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // En Docker, API_URL apunta al servicio "backend".
    proxy: { '/api': process.env.API_URL ?? 'http://127.0.0.1:8000' },
    watch: { usePolling: process.env.USE_POLLING === 'true', interval: 300 },
  },
})
