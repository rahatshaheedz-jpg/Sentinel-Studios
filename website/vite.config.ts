import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

const page = (name: string) => fileURLToPath(new URL(`./${name}.html`, import.meta.url))

// One HTML entry per page; only about.html loads React
export default defineConfig({
  base: './', // relative URLs so the site works under a GitHub Pages sub-path
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    rollupOptions: {
      input: Object.fromEntries(['index', 'services', 'work', 'process', 'about', 'contact'].map(n => [n, page(n)]))
    }
  }
})
