import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    host: true, // This exposes the app on your local network (e.g., to view on phone)
    open: true, // This automatically opens your browser when the server starts
  }
})
