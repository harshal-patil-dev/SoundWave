import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url))

function createLrcStaticMiddleware(baseDir, baseUrl = '/') {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`

  return (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next()
      return
    }

    const requestUrl = req.url || ''
    const pathname = requestUrl.split('?')[0]
    if (!pathname.toLowerCase().endsWith('.lrc')) {
      next()
      return
    }

    const relativePathname = pathname.startsWith(normalizedBase)
      ? pathname.slice(normalizedBase.length)
      : pathname.replace(/^\/+/, '')

    let decodedPath
    try {
      decodedPath = decodeURIComponent(relativePathname)
    } catch {
      res.statusCode = 400
      res.end('Bad Request')
      return
    }

    const resolvedBase = path.resolve(baseDir)
    const targetFile = path.resolve(resolvedBase, decodedPath)
    if (!targetFile.startsWith(`${resolvedBase}${path.sep}`)) {
      res.statusCode = 403
      res.end('Forbidden')
      return
    }

    fs.readFile(targetFile, (err, data) => {
      if (err) {
        res.statusCode = 404
        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end('Lyrics file not found')
        return
      }
      res.statusCode = 200
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache')
      res.setHeader('Content-Length', String(data.byteLength))
      if (req.method === 'HEAD') {
        res.end()
        return
      }
      res.end(data)
    })
  }
}

function lrcMimePlugin() {
  return {
    name: 'soundwave-lrc-static',
    configureServer(server) {
      const publicDir = server.config.publicDir || path.resolve(ROOT_DIR, 'public')
      server.middlewares.use(
        createLrcStaticMiddleware(publicDir, server.config.base || '/')
      )
    },
    configurePreviewServer(server) {
      const outDir = path.resolve(
        server.config.root || ROOT_DIR,
        server.config.build?.outDir || 'dist'
      )
      server.middlewares.use(
        createLrcStaticMiddleware(outDir, server.config.base || '/')
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), lrcMimePlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
})
