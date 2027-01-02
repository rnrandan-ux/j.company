import test from 'node:test'
import assert from 'node:assert/strict'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Duplex } from 'node:stream'
import { readdir } from 'node:fs/promises'

process.env.NODE_ENV = 'production'
process.env.CORS_ORIGINS = 'https://example.test'
process.env.TRUST_PROXY_HOPS = '0'
const { default: app } = await import('../src/app.js')

async function request(path, { method = 'GET', headers = {}, body = '' } = {}) {
  const chunks = []
  const socket = new Duplex({
    writableHighWaterMark: 16 * 1024 * 1024,
    read() {},
    write(chunk, _encoding, done) { chunks.push(Buffer.from(chunk)); done() },
  })
  socket.remoteAddress = '127.0.0.1'
  const req = new IncomingMessage(socket)
  req.method = method
  req.url = path
  req.headers = { host: 'example.test', ...headers }
  if (body) {
    req.headers['content-length'] = Buffer.byteLength(body)
    req.push(Buffer.from(body))
  }
  req.push(null)
  const res = new ServerResponse(req)
  res.assignSocket(socket)
  await new Promise((resolve, reject) => {
    res.once('finish', resolve)
    res.once('error', reject)
    app(req, res)
  })
  const result = { status: res.statusCode, headers: res.getHeaders(), wire: Buffer.concat(chunks).toString() }
  socket.destroy()
  return result
}

test('API de saúde e cabeçalhos de segurança', async () => {
  const response = await request('/api/health')
  assert.equal(response.status, 200)
  assert.match(response.wire, /Juri Company API/)
  assert.ok(response.headers['content-security-policy'])
  assert.equal(response.headers['x-powered-by'], undefined)
})

test('rotas da aplicação e recursos estáticos', async () => {
  const home = await request('/', { headers: { accept: 'text/html' } })
  assert.equal(home.status, 200)
  assert.match(home.wire, /Juri Company/)
  assert.equal((await request('/about', { headers: { accept: 'text/html' } })).status, 200)
  assert.equal((await request('/inexistente', { headers: { accept: 'text/html' } })).status, 404)
  assert.equal((await request('/api/inexistente')).status, 404)
  assert.equal((await request('/favicon.svg')).status, 200)
  assert.equal((await request('/assets/inexistente.js')).status, 404)
  const assets = await readdir(new URL('../../dist/assets/', import.meta.url))
  const script = assets.find((name) => name.endsWith('.js'))
  assert.ok(script)
  const asset = await request('/assets/' + script)
  assert.equal(asset.status, 200)
  assert.match(asset.headers['cache-control'], /immutable/)
})

test('CORS e validação de requisições', async () => {
  const allowed = await request('/api/health', { headers: { origin: 'https://example.test' } })
  assert.equal(allowed.status, 200)
  assert.equal(allowed.headers['access-control-allow-origin'], 'https://example.test')
  assert.equal((await request('/api/health', { headers: { origin: 'https://other.test' } })).status, 403)
  assert.equal((await request('/api/health', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{',
  })).status, 400)
  assert.equal((await request('/api/health', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify('x'.repeat(20000)),
  })).status, 413)
})
