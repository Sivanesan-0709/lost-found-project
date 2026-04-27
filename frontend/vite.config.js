import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/posts':       { target: 'http://localhost:5000', changeOrigin: true },
      '/stats':       { target: 'http://localhost:5000', changeOrigin: true },
      '/activity':    { target: 'http://localhost:5000', changeOrigin: true },
      '/suggestions': { target: 'http://localhost:5000', changeOrigin: true },
      '/export':      { target: 'http://localhost:5000', changeOrigin: true },
      '/uploads':     { target: 'http://localhost:5000', changeOrigin: true },
    }
  }
})
