import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const COMPRESSIBLE_EXTS = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'application/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.json', 'application/json; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8'],
])

function inlineCriticalCssPlugin() {
  let outDir = 'dist'
  let rootDir = ''

  return {
    name: 'inline-critical-css',
    apply: 'build',
    configResolved(config) {
      rootDir = config.root
      outDir = config.build.outDir
    },
    closeBundle() {
      const distDir = path.resolve(rootDir, outDir)
      const htmlPath = path.join(distDir, 'index.html')
      if (!fs.existsSync(htmlPath)) return

      let html = fs.readFileSync(htmlPath, 'utf-8')
      html = html.replace(
        /<link\s+rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g,
        (match, href) => {
          const cssRelPath = href.replace(/^\/+/, '')
          const cssPath = path.resolve(distDir, cssRelPath)
          if (!cssPath.startsWith(distDir) || !fs.existsSync(cssPath)) {
            return match
          }
          const cssContent = fs.readFileSync(cssPath, 'utf-8')
          return `<style>${cssContent}</style>`
        },
      )

      fs.writeFileSync(htmlPath, html, 'utf-8')
    },
  }
}

function previewCompressionPlugin() {
  return {
    name: 'preview-gzip-and-cache',
    configurePreviewServer(server) {
      const distDir = path.resolve(server.config.root, server.config.build.outDir)

      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET') return next()
        const acceptEncoding = req.headers['accept-encoding'] || ''
        if (!acceptEncoding.includes('gzip')) return next()

        const urlPath = (req.url || '/').split('?')[0]
        const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')
        const ext = path.extname(relPath)
        const contentType = COMPRESSIBLE_EXTS.get(ext)
        if (!contentType) return next()

        const fullPath = path.resolve(distDir, relPath)
        if (!fullPath.startsWith(distDir) || !fs.existsSync(fullPath)) return next()

        const raw = fs.readFileSync(fullPath)
        const compressed = zlib.gzipSync(raw, { level: 9 })

        res.setHeader('Content-Type', contentType)
        res.setHeader('Content-Encoding', 'gzip')
        res.setHeader('Content-Length', String(compressed.length))
        res.setHeader('Vary', 'Accept-Encoding')
        if (relPath.startsWith('assets/')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        } else {
          res.setHeader('Cache-Control', 'no-cache')
        }
        res.end(compressed)
      })
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    inlineCriticalCssPlugin(),
    previewCompressionPlugin(),
  ],
})
