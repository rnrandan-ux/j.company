import { Router } from 'express'
import { getContactSettings, publicContactSettings } from '../services/contact.service.js'

export function createContactRouter({ getSettings = getContactSettings } = {}) {
  const router = Router()

  router.get('/contact-config', (_request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    response.json(publicContactSettings(getSettings()))
  })

  return router
}
