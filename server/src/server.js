import app from './app.js'
import { env } from './config/env.js'

const server = app.listen(env.port, '0.0.0.0', () => {
  console.log(`Juri Company API disponível na porta ${env.port}`)
})

function shutdown() {
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(1), 10000).unref()
}

process.once('SIGTERM', shutdown)
process.once('SIGINT', shutdown)
