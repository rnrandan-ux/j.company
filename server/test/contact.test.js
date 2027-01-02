import test from 'node:test'
import assert from 'node:assert/strict'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Duplex } from 'node:stream'
import { getContactSettings, publicContactSettings } from '../src/services/contact.service.js'
import { buildWhatsappUrl, validateContactField } from '../../src/data/contact.js'

process.env.NODE_ENV = 'test'
process.env.CORS_ORIGINS = 'https://example.test'
process.env.TRUST_PROXY_HOPS = '0'
const { createApiApp } = await import('../src/api.js')
const settings = getContactSettings({ WHATSAPP_NUMBER: '5511999999999' })
const contact = {
  nome: 'Pessoa de teste', email: 'visitor@example.test', telefone: '11999999999',
  assunto: 'Consulta & orientação', mensagem: 'Descrição de teste\nSegunda linha',
}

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

test('configuração pública contém somente o WhatsApp validado', async () => {
  assert.deepEqual(publicContactSettings(settings), { whatsappNumber: '5511999999999' })
  assert.equal(getContactSettings({ WHATSAPP_NUMBER: '123' }).whatsappNumber, null)
  const app = createApiApp({ getSettings: () => settings })
  const result = await request(app, '/api/contact-config')
  assert.equal(result.status, 200)
  assert.match(result.wire, /5511999999999/)
  assert.doesNotMatch(result.wire, /emailEnabled|contactEmail/)
})

test('WhatsApp contém exatamente a mensagem solicitada e recusa número inválido', () => {
  const url = new URL(buildWhatsappUrl(settings.whatsappNumber, contact))
  assert.equal(url.hostname, 'wa.me')
  assert.equal(url.pathname, '/5511999999999')
  assert.equal(url.searchParams.get('text'), [
    'Olá! Gostaria de obter mais informações sobre um atendimento jurídico.',
    '',
    'Meu nome é Pessoa de teste e gostaria de conversar sobre: Consulta & orientação.',
    '',
    'Fico no aguardo. Obrigado(a)!',
  ].join('\n'))
  for (const value of [contact.telefone, contact.email, contact.mensagem]) {
    assert.ok(!url.searchParams.get('text').includes(value))
  }
  assert.equal(buildWhatsappUrl('123', contact), null)
})

test('formulário exige todos os campos e valida e-mail e telefone', () => {
  for (const [field, value] of Object.entries(contact)) assert.equal(validateContactField(field, value), '')
  for (const field of Object.keys(contact)) assert.ok(validateContactField(field, '  '))
  assert.ok(validateContactField('email', 'invalido'))
  assert.ok(validateContactField('telefone', 'abc'))
  assert.ok(validateContactField('telefone', '123'))
  assert.ok(validateContactField('telefone', '1'.repeat(16)))
})

test('rota antiga de envio não aceita mensagens', async () => {
  const app = createApiApp({ getSettings: () => settings })
  const result = await request(app, '/api/contact', {
    method: 'POST', headers: { origin: 'https://example.test', 'content-type': 'application/json' },
    body: JSON.stringify(contact),
  })
  assert.equal(result.status, 404)
})

test('entradas da Vercel exportam a API Express', async () => {
  for (const entry of ['contact-config', 'health']) {
    const { default: app } = await import(`../../api/${entry}.js`)
    assert.equal(typeof app, 'function')
    assert.equal((await request(app, '/api/health')).status, 200)
  }
})
