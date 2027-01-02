import { recordingConfigured } from './contact-record.service.js'

export function getContactSettings(environment = process.env) {
  const whatsapp = environment.WHATSAPP_NUMBER?.trim() || ''
  return {
    whatsappNumber: /^55[1-9]\d\d{8,9}$/.test(whatsapp) ? whatsapp : null,
    recordingEnabled: recordingConfigured(environment),
  }
}

export function publicContactSettings(settings) {
  return { whatsappNumber: settings.whatsappNumber, recordingEnabled: settings.recordingEnabled === true }
}
