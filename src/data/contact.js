import { computed, reactive } from 'vue'
import { containsPrivateIdentifiers } from '../../shared/contact.js'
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
  if (typeof contact?.nome !== 'string' || typeof contact?.assunto !== 'string' ||
      typeof contact?.mensagem !== 'string') return null
  if ([contact.nome, contact.assunto, contact.mensagem].some(containsPrivateIdentifiers)) return null
  const message = [
    'Olá! Gostaria de obter mais informações sobre um atendimento jurídico.',
    '',
    `Meu nome é ${contact.nome.trim()}.`,
    '',
    `Assunto: ${contact.assunto.trim()}`,
    '',
    `Mensagem: ${contact.mensagem}`,
  ].join('\n')
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
