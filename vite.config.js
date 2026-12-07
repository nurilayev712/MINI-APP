import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function spaEntryPlugin() {
  return {
    name: 'spa-entry-plugin',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/' || req.url === '/index.html') {
          req.url = '/app.html'
        }
        next()
      })
    },
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist')
      const builtHtml = path.join(distDir, 'app.html')
      const outHtml = path.join(distDir, 'index.html')
      if (fs.existsSync(builtHtml)) {
        fs.renameSync(builtHtml, outHtml)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), spaEntryPlugin()],
  build: {
    rollupOptions: {
      input: 'app.html',
    },
  },
})
