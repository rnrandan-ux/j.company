import test from 'node:test'
import assert from 'node:assert/strict'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Duplex } from 'node:stream'
import { getContactSettings, publicContactSettings } from '../src/services/contact.service.js'
import { decryptContactRecord, recordingConfigured, storeContactRecord } from '../src/services/contact-record.service.js'
import { buildWhatsappUrl } from '../../src/data/contact.js'
import { contactFields, contactSubjects, validateContact, validateContactField, validCpf } from '../../shared/contact.js'

process.env.NODE_ENV = 'test'
process.env.CORS_ORIGINS = 'https://example.test'
process.env.TRUST_PROXY_HOPS = '0'
const { createApiApp } = await import('../src/api.js')
const environment = { WHATSAPP_NUMBER: '5511999999999', CONTACT_RECORD_KEY: Buffer.alloc(32, 7).toString('base64'), CONTACT_RECORD_RETENTION_DAYS: '30', BLOB_READ_WRITE_TOKEN: 'test-token' }
const settings = getContactSettings(environment)
const contact = {
  nome: 'Pessoa de teste', assunto: 'Consulta jurídica', cpf: '123.456.789-09',
  email: 'visitor@example.test', mensagem: 'Descrição de teste\nSegunda linha',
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
  assert.deepEqual(publicContactSettings(settings), { whatsappNumber: '5511999999999', recordingEnabled: true })
  assert.equal(getContactSettings({ WHATSAPP_NUMBER: '123' }).whatsappNumber, null)
  const app = createApiApp({ getSettings: () => settings })
  const result = await request(app, '/api/contact-config')
  assert.equal(result.status, 200)
  assert.match(result.wire, /5511999999999/)
  assert.doesNotMatch(result.wire, /emailEnabled|contactEmail/)
})

test('WhatsApp contém exatamente a mensagem solicitada e recusa número inválido', () => {
  const mensagem = 'Dúvida sobre a ação: revisão, prazos & valores?\nSegunda linha — 50% + correção.\n\nÚltima linha #1.'
  const url = new URL(buildWhatsappUrl(settings.whatsappNumber, { ...contact, mensagem }))
  assert.equal(url.hostname, 'wa.me')
  assert.equal(url.pathname, '/5511999999999')
  assert.equal(url.searchParams.get('text'), [
    'Olá! Gostaria de obter mais informações sobre um atendimento jurídico.',
    '',
    'Meu nome é Pessoa de teste.',
    '',
    'Assunto: Consulta jurídica',
    '',
    `Mensagem: ${mensagem}`,
  ].join('\n'))
  for (const value of [contact.cpf, '12345678909', contact.email]) {
    assert.ok(!url.searchParams.get('text').includes(value))
  }
  assert.equal(buildWhatsappUrl('123', contact), null)
  assert.equal(buildWhatsappUrl(settings.whatsappNumber, { ...contact, mensagem: undefined }), null)
  for (const mensagem of ['Meu CPF é 123.456.789-09', 'Responda para visitor@example.test']) {
    assert.ok(validateContactField('mensagem', mensagem))
    assert.equal(buildWhatsappUrl(settings.whatsappNumber, { ...contact, mensagem }), null)
  }
  assert.equal(buildWhatsappUrl(settings.whatsappNumber, { ...contact, nome: 'visitor@example.test' }), null)
})

test('formulário exige os cinco campos e valida CPF, e-mail e assunto', () => {
  for (const [field, value] of Object.entries(contact)) assert.equal(validateContactField(field, value), '')
  assert.deepEqual(Object.keys(contact), [...contactFields])
  assert.equal(contactSubjects.length, 5)
  for (const field of contactFields) assert.ok(validateContactField(field, '  '))
  assert.ok(validateContactField('email', 'invalido'))
  assert.ok(validateContactField('assunto', 'Área não listada'))
  assert.equal(validCpf('12345678909'), true)
  assert.equal(validCpf('11111111111'), false)
  assert.equal(validCpf('12345678900'), false)
  assert.equal(validateContact(contact).contact.cpf, '12345678909')
})

test('registro privado é cifrado e exige configuração válida', async () => {
  assert.equal(recordingConfigured({}), false)
  assert.equal(recordingConfigured({ ...environment, CONTACT_RECORD_KEY: 'invalid' }), false)
  assert.equal(recordingConfigured({ ...environment, CONTACT_RECORD_RETENTION_DAYS: '0' }), false)
  let stored
  await storeContactRecord(contact, { environment, putBlob: async (path, body, options) => {
    stored = { path, body, options }
  } })
  assert.match(stored.path, /^contact-records\/[0-9a-f-]+\.enc$/)
  assert.equal(stored.options.access, 'private')
  assert.equal(stored.options.allowOverwrite, false)
  assert.equal(stored.options.ttlDays, 30)
  for (const value of Object.values(contact)) assert.ok(!stored.body.includes(value))
  const decoded = decryptContactRecord(stored.body, environment)
  for (const [key, value] of Object.entries(contact)) assert.equal(decoded[key], value)
  const tampered = JSON.parse(stored.body)
  tampered.tag = Buffer.alloc(16).toString('base64')
  assert.throws(() => decryptContactRecord(JSON.stringify(tampered), environment))
})

test('registro valida no servidor, restringe origem e só confirma após persistir', async () => {
  let saved
  const app = createApiApp({ getSettings: () => settings, saveRecord: async (value) => { saved = value } })
  const post = (data, origin = 'https://example.test') => request(app, '/api/contact', {
    method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(data),
  })
  assert.equal((await post({ ...contact, cpf: '11111111111' })).status, 400)
  assert.equal((await post(contact, 'https://evil.test')).status, 403)
  const result = await post({ ...contact, telefone: 'não deve ser salvo' })
  assert.equal(result.status, 201)
  assert.deepEqual(saved, { ...contact, cpf: '12345678909' })
  assert.doesNotMatch(result.wire, /12345678909|visitor@example/)
  const unavailable = createApiApp({ getSettings: () => ({ recordingEnabled: true }), saveRecord: async () => { throw new Error('secret') } })
  const failed = await request(unavailable, '/api/contact', {
    method: 'POST', headers: { origin: 'https://example.test', 'content-type': 'application/json' }, body: JSON.stringify(contact),
  })
  assert.equal(failed.status, 503)
  assert.doesNotMatch(failed.wire, /secret/)
})

test('entradas da Vercel exportam a API Express', async () => {
  for (const entry of ['contact', 'contact-config', 'health']) {
    const { default: app } = await import(`../../api/${entry}.js`)
    assert.equal(typeof app, 'function')
    assert.equal((await request(app, '/api/health')).status, 200)
  }
})
