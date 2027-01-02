import { computed, reactive } from 'vue'
export { contactFields, contactSubjects, validateContactField } from '../../shared/contact.js'

export const contactSettings = reactive({
  status: 'loading', whatsappNumber: null, recordingEnabled: false,
})

export const whatsappUrl = computed(() => contactSettings.whatsappNumber
  ? `https://wa.me/${contactSettings.whatsappNumber}` : null)

export async function loadContactSettings() {
  contactSettings.status = 'loading'
  try {
    const response = await fetch('/api/contact-config', { cache: 'no-store' })
    if (!response.ok) throw new Error('Configuração indisponível.')
    const data = await response.json()
    contactSettings.whatsappNumber = /^55[1-9]\d\d{8,9}$/.test(data.whatsappNumber || '') ? data.whatsappNumber : null
    contactSettings.recordingEnabled = data.recordingEnabled === true
    contactSettings.status = 'ready'
  } catch {
    contactSettings.status = 'error'
  }
}

export function buildWhatsappUrl(number, contact) {
  if (!/^55[1-9]\d\d{8,9}$/.test(number || '')) return null
  const message = [
    'Olá! Gostaria de obter mais informações sobre um atendimento jurídico.',
    '',
    `Meu nome é ${contact.nome.trim()} e gostaria de conversar sobre: ${contact.assunto.trim()}.`,
    '',
    'Fico no aguardo. Obrigado(a)!',
  ].join('\n')
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
