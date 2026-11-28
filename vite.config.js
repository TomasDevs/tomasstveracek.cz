import { defineConfig } from 'vite'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import tailwindcss from '@tailwindcss/vite'
import i18nPlugin from './vite-plugin-i18n.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [
    tailwindcss(),
    i18nPlugin(),
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        'projects-alfa': resolve(__dirname, 'src/pages/projects/alfa.html'),
        privacy: resolve(__dirname, 'src/pages/privacy.html'),
      },
    },
  },
})
