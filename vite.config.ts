import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 4200,
    proxy: {
      '/api': {
        target: process.env.VITE_IMMICH_URL || 'http://192.168.88.22:2283',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
