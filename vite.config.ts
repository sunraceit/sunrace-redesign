import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/sunrace-redesign/', // <-- Tambahkan atau ubah baris ini
})