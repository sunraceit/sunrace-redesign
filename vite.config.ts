import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/sunrace-redesign/',
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        about: 'about.html',
      },
    },
  },
})