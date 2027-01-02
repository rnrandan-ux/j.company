import { get, list } from '@vercel/blob'
import { decryptContactRecord } from '../src/services/contact-record.service.js'

const id = process.argv[2]
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

try {
  if (id === 'list') {
    let cursor
    do {
      const page = await list({ prefix: 'contact-records/', cursor })
      for (const blob of page.blobs) console.log(`${blob.pathname} ${blob.uploadedAt.toISOString()}`)
      cursor = page.cursor
    } while (cursor)
  } else if (uuid.test(id || '') && process.stdout.isTTY) {
    const result = await get(`contact-records/${id}.enc`, { access: 'private' })
    if (!result || result.statusCode !== 200) throw new Error('Registro indisponível.')
    const record = decryptContactRecord(await new Response(result.stream).text())
    console.log(JSON.stringify(record, null, 2))
  } else {
    throw new Error('Uso: node scripts/read-contact-record.js list ou <UUID> em terminal privado.')
  }
} catch {
  console.error('Não foi possível acessar o registro. Confira o identificador e a configuração em ambiente seguro.')
  process.exitCode = 1
}
