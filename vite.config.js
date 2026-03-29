import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Minimal Vite setup: React plugin enables JSX transform + fast refresh in development.
export default defineConfig({
  plugins: [react()],
})
