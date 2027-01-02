import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'
import { env } from './config/env.js'
import { errorMiddleware, notFoundMiddleware } from './middlewares/error.middleware.js'
import healthRouter from './routes/health.routes.js'
import { createContactRouter } from './routes/contact.routes.js'

export function createApiApp(contactOptions = {}) {
  const app = express()
  app.disable('x-powered-by')
  if (env.trustProxyHops) app.set('trust proxy', env.trustProxyHops)
  app.use(helmet({
    contentSecurityPolicy: env.nodeEnv === 'production' ? {
      directives: {
        defaultSrc: ["'self'"], scriptSrc: ["'self'"],
        styleSrc: ["'self'", 'https://fonts.googleapis.com'], styleSrcAttr: ["'none'"],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'], imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"], objectSrc: ["'none'"], frameAncestors: ["'none'"],
      },
    } : false,
  }))
  app.use(cors({
    origin(origin, callback) {
      if (!origin || env.corsOrigins.includes(origin)) return callback(null, true)
      const error = new Error('Origem não autorizada.')
      error.code = 'CORS_ORIGIN_DENIED'
      return callback(error)
    },
    preflightContinue: true,
  }))
  app.use(rateLimit({
    windowMs: env.rateLimitWindowMs,
    limit: env.rateLimitMax,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler(_request, response) {
      response.status(429).json({ status: 'error', message: 'Excesso de requisições. Tente novamente mais tarde.' })
    },
  }))
  app.use((request, response, next) => {
    if (request.method === 'OPTIONS' && request.headers.origin) return response.sendStatus(204)
    if (Number(request.headers['content-length']) > env.jsonLimitKb * 1024) {
      return response.status(413).json({ status: 'error', message: 'Corpo da requisição excede o limite permitido.' })
    }
    return next()
  })
  app.use(express.json({ limit: `${env.jsonLimitKb}kb` }))
  app.use('/api/health', healthRouter)
  app.use('/api', createContactRouter(contactOptions))
  app.use('/api', notFoundMiddleware)
  app.use(errorMiddleware)
  return app
}

export default createApiApp()
