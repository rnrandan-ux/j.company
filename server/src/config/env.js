const nodeEnv = process.env.NODE_ENV?.trim() || 'development'

if (!['development', 'test', 'production'].includes(nodeEnv)) {
  throw new Error('NODE_ENV deve ser development, test ou production.')
}

function integerSetting(name, fallback, min, max) {
  const raw = process.env[name]?.trim() || String(fallback)
  const value = Number(raw)
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(value) || value < min || value > max) {
    throw new Error(`${name} deve ser um inteiro entre ${min} e ${max}.`)
  }
  return value
}

const vercelOrigins = process.env.VERCEL === '1'
  ? [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL].filter(Boolean).map((host) => `https://${host}`).join(',')
  : ''
const originsSetting = process.env.CORS_ORIGINS?.trim() ||
  (nodeEnv === 'production' ? process.env.RENDER_EXTERNAL_URL?.trim() || vercelOrigins : '')
if (nodeEnv === 'production' && !originsSetting) {
  throw new Error('CORS_ORIGINS é obrigatório em produção.')
}

const allowedOrigins = (originsSetting || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((entry) => {
    let url
    try {
      url = new URL(entry.trim())
    } catch {
      throw new Error('CORS_ORIGINS deve conter origens HTTP ou HTTPS válidas.')
    }
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
        url.pathname !== '/' || url.search || url.hash) {
      throw new Error('CORS_ORIGINS deve conter apenas origens HTTP ou HTTPS, sem caminhos ou credenciais.')
    }
    return url.origin
  })

export const env = Object.freeze({
  nodeEnv,
  port: integerSetting('PORT', 3001, 1, 65535),
  trustProxyHops: integerSetting('TRUST_PROXY_HOPS', process.env.VERCEL === '1' ? 1 : 0, 0, 10),
  corsOrigins: Object.freeze([...new Set(allowedOrigins)]),
  jsonLimitKb: integerSetting('JSON_LIMIT_KB', 16, 1, 1024),
  rateLimitWindowMs: integerSetting('RATE_LIMIT_WINDOW_MS', 60000, 1000, 86400000),
  rateLimitMax: integerSetting('RATE_LIMIT_MAX', 100, 1, 100000),
})
