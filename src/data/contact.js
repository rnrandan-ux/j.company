import { computed, reactive } from 'vue'

export const contactSettings = reactive({
  status: 'loading', emailEnabled: false, contactEmail: null, whatsappNumber: null,
})

export const whatsappUrl = computed(() => contactSettings.whatsappNumber
  ? `https://wa.me/${contactSettings.whatsappNumber}` : null)

export async function loadContactSettings() {
  contactSettings.status = 'loading'
  try {
    const response = await fetch('/api/contact-config', { cache: 'no-store' })
    if (!response.ok) throw new Error('Configuração indisponível.')
    const data = await response.json()
    contactSettings.emailEnabled = data.emailEnabled === true
    contactSettings.contactEmail = typeof data.contactEmail === 'string' ? data.contactEmail : null
    contactSettings.whatsappNumber = /^55[1-9]\d\d{8,9}$/.test(data.whatsappNumber || '') ? data.whatsappNumber : null
    contactSettings.status = 'ready'
  } catch {
    contactSettings.status = 'error'
  }
}

export function buildWhatsappUrl(number, contact) {
  if (!/^55[1-9]\d\d{8,9}$/.test(number || '')) return null
  const message = [
    'Olá, Juri Company. Gostaria de atendimento.',
    `Nome: ${contact.nome.trim()}`,
    `Telefone: ${contact.telefone.trim()}`,
    `E-mail: ${contact.email.trim()}`,
    `Assunto: ${contact.assunto.trim()}`,
    '', contact.mensagem.trim(),
  ].join('\n')
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
