import { createCipheriv, createDecipheriv, randomBytes, randomUUID } from 'node:crypto'
import { put } from '@vercel/blob'

function recordKey(environment) {
  const encoded = environment.CONTACT_RECORD_KEY?.trim() || ''
  if (!/^[A-Za-z0-9+/]{43}=$/.test(encoded)) return null
  const key = Buffer.from(encoded, 'base64')
  return key.length === 32 && key.toString('base64') === encoded ? key : null
}

function retentionDays(environment) {
  const value = environment.CONTACT_RECORD_RETENTION_DAYS?.trim() || ''
  const days = Number(value)
  return /^\d+$/.test(value) && Number.isInteger(days) && days >= 1 && days <= 730 ? days : null
}

export function recordingConfigured(environment = process.env) {
  const blobConfigured = Boolean(environment.BLOB_READ_WRITE_TOKEN?.trim() ||
    (environment.BLOB_STORE_ID?.trim() && (environment.VERCEL === '1' || environment.VERCEL_OIDC_TOKEN?.trim())))
  return Boolean(recordKey(environment) && retentionDays(environment) && blobConfigured)
}

export function encryptContactRecord(contact, key, createdAt = new Date().toISOString()) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const plaintext = JSON.stringify({ version: 1, createdAt, ...contact })
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  return JSON.stringify({
    version: 1,
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    ciphertext: ciphertext.toString('base64'),
  })
}

export function decryptContactRecord(envelope, environment = process.env) {
  const key = recordKey(environment)
  const data = JSON.parse(envelope)
  if (!key || data.version !== 1) throw new Error('Registro inválido.')
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(data.iv, 'base64'))
  decipher.setAuthTag(Buffer.from(data.tag, 'base64'))
  const plaintext = Buffer.concat([decipher.update(Buffer.from(data.ciphertext, 'base64')), decipher.final()])
  return JSON.parse(plaintext.toString('utf8'))
}

export async function storeContactRecord(contact, { environment = process.env, putBlob = put } = {}) {
  const key = recordKey(environment)
  if (!key || !recordingConfigured(environment)) throw new Error('Registro indisponível.')
  const encrypted = encryptContactRecord(contact, key)
  await putBlob(`contact-records/${randomUUID()}.enc`, encrypted, {
    access: 'private',
    contentType: 'application/octet-stream',
    addRandomSuffix: false,
    allowOverwrite: false,
    ttlDays: retentionDays(environment),
    abortSignal: AbortSignal.timeout(8000),
  })
}
