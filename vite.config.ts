import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_IMMICH_URL || 'http://10.0.0.24:2283',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
