import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 4600,
    strictPort: false,
    // Mirror the production rewrite in vercel.json so '/api/*' works in dev too.
    // Point elsewhere with VITE_API_PROXY (e.g. http://localhost:3001).
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY ?? 'http://3.24.32.164',
        changeOrigin: true,
      },
    },
  },
})
