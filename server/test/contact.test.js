import test from 'node:test'
import assert from 'node:assert/strict'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Duplex } from 'node:stream'
import {
  getContactSettings, publicContactSettings, validateContact, buildContactEmail, sendContactEmail,
} from '../src/services/contact.service.js'
import { buildWhatsappUrl } from '../../src/data/contact.js'

process.env.NODE_ENV = 'test'
process.env.CORS_ORIGINS = 'https://example.test'
process.env.TRUST_PROXY_HOPS = '0'
const { createApiApp } = await import('../src/api.js')

const settings = getContactSettings({
  CONTACT_EMAIL: 'office@example.test',
  EMAIL_FROM: 'Juri Company <sender@example.test>',
  RESEND_API_KEY: 'test-key',
  WHATSAPP_NUMBER: '5511999999999',
})
const contact = {
  nome: 'Pessoa de teste', email: 'visitor@example.test', telefone: '11999999999',
  assunto: 'Consulta', mensagem: 'Texto <script> & detalhes', website: '',
}
const key = '123e4567-e89b-42d3-a456-426614174000'

async function request(app, path, { method = 'GET', headers = {}, body = '' } = {}) {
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
  req.complete = true
  req.headers = { host: 'example.test', ...headers }
  if (body) {
    req.headers['content-length'] = Buffer.byteLength(body)
    req.push(Buffer.from(body))
  }
  req.push(null)
  const res = new ServerResponse(req)
  res.assignSocket(socket)
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      socket.destroy()
      reject(new Error(`Tempo esgotado em ${path}, status ${res.statusCode}, headers ${res.headersSent}, ended ${res.writableEnded}, socket ${socket.writableLength}`))
    }, 2000)
    res.once('finish', () => { clearTimeout(timeout); resolve() })
    res.once('error', (error) => { clearTimeout(timeout); reject(error) })
    app(req, res)
  })
  const result = { status: res.statusCode, wire: Buffer.concat(chunks).toString() }
  socket.destroy()
  return result
}

function post(app, data = contact, headers = {}) {
  return request(app, '/api/contact', {
    method: 'POST',
    headers: { origin: 'https://example.test', 'content-type': 'application/json', 'idempotency-key': key, ...headers },
    body: JSON.stringify(data),
  })
}

test('configuração pública não expõe chave e valida o número brasileiro', () => {
  const publicSettings = publicContactSettings(settings)
  assert.equal(publicSettings.emailEnabled, true)
  assert.equal(publicSettings.whatsappNumber, '5511999999999')
  assert.doesNotMatch(JSON.stringify(publicSettings), /test-key|sender@example/)
  assert.equal(getContactSettings({ WHATSAPP_NUMBER: '123' }).whatsappNumber, null)
  assert.equal(publicContactSettings(getContactSettings({})).emailEnabled, false)
})

test('WhatsApp contém os campos codificados e recusa número inválido', () => {
  const url = new URL(buildWhatsappUrl(settings.whatsappNumber, contact))
  assert.equal(url.hostname, 'wa.me')
  assert.equal(url.pathname, '/5511999999999')
  for (const value of [contact.nome, contact.email, contact.telefone, contact.assunto, contact.mensagem]) {
    assert.ok(url.searchParams.get('text').includes(value))
  }
  assert.equal(buildWhatsappUrl('123', contact), null)
})

test('validação e mensagem HTML protegem campos e cabeçalhos', () => {
  assert.deepEqual(validateContact(contact).errors, {})
  assert.ok(validateContact({ ...contact, email: 'x', assunto: 'x\r\nBcc: x' }).errors.email)
  assert.ok(validateContact({ ...contact, assunto: 'x\r\nBcc: x' }).errors.assunto)
  assert.ok(validateContact({ ...contact, telefone: 123 }).errors.telefone)
  assert.ok(validateContact({ ...contact, telefone: '' }, 'whatsapp').errors.telefone)
  const mail = buildContactEmail(contact, settings)
  assert.deepEqual(mail.to, [settings.contactEmail])
  assert.equal(mail.reply_to, contact.email)
  assert.match(mail.html, /&lt;script&gt; &amp;/)
  assert.doesNotMatch(mail.html, /<script>/)
})

test('Resend recebe chave de idempotência e falhas são propagadas', async () => {
  let call
  await sendContactEmail(contact, settings, key, async (url, options) => {
    call = { url, options }
    return { ok: true, json: async () => ({ id: 'test-id' }) }
  })
  assert.equal(call.url, 'https://api.resend.com/emails')
  assert.equal(call.options.headers['Idempotency-Key'], `juri-contact/${key}`)
  assert.equal(JSON.parse(call.options.body).reply_to, contact.email)
  await assert.rejects(sendContactEmail(contact, settings, key, async () => ({ ok: false })))
  await assert.rejects(sendContactEmail(contact, settings, key, async () => ({ ok: true, json: async () => ({}) })))
})

test('endpoint valida, envia apenas após confirmação e limita abuso', async () => {
  let sent = 0
  const app = createApiApp({ getSettings: () => settings, sendEmail: async () => { sent++ }, limit: 4 })
  assert.equal((await request(app, '/api/contact-config')).status, 200)
  assert.equal((await post(app, { ...contact, email: 'inválido' })).status, 400)
  assert.equal((await post(app, { ...contact, website: 'spam' })).status, 400)
  assert.equal((await post(app, contact, { origin: 'https://evil.test' })).status, 403)
  assert.equal((await post(app)).status, 200)
  assert.equal(sent, 1)
  assert.equal((await post(app, contact, { 'idempotency-key': 'invalid' })).status, 400)
  assert.equal((await post(app)).status, 429)
})

test('configuração ausente e falha do provedor não geram sucesso', async () => {
  const unavailable = createApiApp({ getSettings: () => getContactSettings({}) })
  assert.equal((await post(unavailable)).status, 503)
  const failing = createApiApp({ getSettings: () => settings, sendEmail: async () => { throw new Error('secret') } })
  const result = await post(failing)
  assert.equal(result.status, 502)
  assert.doesNotMatch(result.wire, /secret/)
})

test('entradas da Vercel exportam a API Express', async () => {
  for (const entry of ['contact', 'contact-config', 'health']) {
    const { default: app } = await import(`../../api/${entry}.js`)
    assert.equal(typeof app, 'function')
    assert.equal((await request(app, '/api/health')).status, 200)
  }
})
