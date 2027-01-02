import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { getContactSettings, publicContactSettings, sendContactEmail, validateContact } from '../services/contact.service.js'

export function createContactRouter({ getSettings = getContactSettings, sendEmail = sendContactEmail, limit = 5 } = {}) {
  const router = Router()
  const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler(_request, response) {
      response.status(429).json({ status: 'error', message: 'Muitas tentativas. Tente novamente mais tarde.' })
    },
  })

  router.get('/contact-config', (_request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    response.json(publicContactSettings(getSettings()))
  })

  router.post('/contact', contactLimiter, async (request, response) => {
    if (!request.get('Origin')) {
      return response.status(403).json({ status: 'error', message: 'Origem não autorizada.' })
    }
    if (!request.is('application/json')) {
      return response.status(415).json({ status: 'error', message: 'Envie os dados em JSON.' })
    }
    const requestId = request.get('Idempotency-Key') || ''
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId) ||
        !request.body || typeof request.body.website !== 'string' || request.body.website) {
      return response.status(400).json({ status: 'error', message: 'Solicitação inválida.' })
    }
    const { contact, errors } = validateContact(request.body)
    if (Object.keys(errors).length) {
      return response.status(400).json({ status: 'error', message: 'Revise os campos indicados.', errors })
    }
    const settings = getSettings()
    if (!publicContactSettings(settings).emailEnabled) {
      return response.status(503).json({ status: 'error', message: 'O atendimento por e-mail está indisponível no momento.' })
    }
    try {
      await sendEmail(contact, settings, requestId)
      return response.status(200).json({ status: 'ok', message: 'Mensagem enviada ao escritório.' })
    } catch {
      return response.status(502).json({ status: 'error', message: 'Não foi possível confirmar o envio. Tente novamente.' })
    }
  })
  return router
}
