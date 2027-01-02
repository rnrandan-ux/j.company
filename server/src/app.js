import express from 'express'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import { extname, sep } from 'node:path'
import api from './api.js'
import { env } from './config/env.js'
import { notFoundMiddleware, errorMiddleware } from './middlewares/error.middleware.js'

const app = express()
const distDirectory = fileURLToPath(new URL('../../dist/', import.meta.url))
const indexFile = fileURLToPath(new URL('../../dist/index.html', import.meta.url))

app.use(api)
if (env.nodeEnv === 'production') {
  if (!existsSync(indexFile)) throw new Error('Build do frontend ausente. Execute npm run build.')
  app.use(express.static(distDirectory, {
    index: false,
    setHeaders(response, path) {
      if (path.includes(`${sep}assets${sep}`)) {
        response.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      }
    },
  }))
  app.get('/{*path}', (request, response, next) => {
    if (extname(request.path) || !request.accepts('html')) return next()
    response.setHeader('Cache-Control', 'no-cache')
    const knownRoute = request.path === '/' || request.path === '/about' || request.path === '/about/'
    return response.status(knownRoute ? 200 : 404).sendFile(indexFile)
  })
}
app.use(notFoundMiddleware)
app.use(errorMiddleware)
export default app
