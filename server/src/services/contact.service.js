export function getContactSettings(environment = process.env) {
  const whatsapp = environment.WHATSAPP_NUMBER?.trim() || ''
  return {
    whatsappNumber: /^55[1-9]\d\d{8,9}$/.test(whatsapp) ? whatsapp : null,
  }
}

export function publicContactSettings(settings) {
  return { whatsappNumber: settings.whatsappNumber }
}
