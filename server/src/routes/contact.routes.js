import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { validateContact } from '../../../shared/contact.js'
import { getContactSettings, publicContactSettings } from '../services/contact.service.js'
import { storeContactRecord } from '../services/contact-record.service.js'

export function createContactRouter({ getSettings = getContactSettings, saveRecord = storeContactRecord } = {}) {
  const router = Router()
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false,
    handler(_request, response) {
      response.status(429).json({ status: 'error', message: 'Muitas tentativas. Tente novamente mais tarde.' })
    },
  })

  router.get('/contact-config', (_request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    response.json(publicContactSettings(getSettings()))
  })

  router.post('/contact', limiter, async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    if (!request.get('Origin')) return response.status(403).json({ status: 'error', message: 'Origem não autorizada.' })
    if (!request.is('application/json')) return response.status(415).json({ status: 'error', message: 'Formato inválido.' })
    const { contact, errors } = validateContact(request.body)
    if (Object.keys(errors).length) return response.status(400).json({ status: 'error', errors })
    if (!getSettings().recordingEnabled) return response.status(503).json({ status: 'error', message: 'Registro indisponível.' })
    try {
      await saveRecord(contact)
      return response.status(201).json({ status: 'ok' })
    } catch {
      return response.status(503).json({ status: 'error', message: 'Não foi possível confirmar o registro.' })
    }
  })

  return router
}
