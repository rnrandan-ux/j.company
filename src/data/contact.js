import { computed, reactive } from 'vue'

export const contactSettings = reactive({
  status: 'loading', whatsappNumber: null,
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
    contactSettings.status = 'ready'
  } catch {
    contactSettings.status = 'error'
  }
}

export function validateContactField(field, value) {
  const text = value.trim()
  if (field === 'nome' && !text) return 'Informe seu nome.'
  if (field === 'email') {
    if (!text) return 'Informe seu e-mail.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return 'Informe um e-mail válido.'
  }
  if (field === 'telefone') {
    if (!text) return 'Informe seu telefone para o WhatsApp.'
    const digits = text.replace(/\D/g, '')
    if (!/^[+\d\s().-]+$/.test(text) || digits.length < 8 || digits.length > 15) {
      return 'Informe um telefone válido.'
    }
  }
  if (field === 'assunto' && !text) return 'Informe o assunto.'
  if (field === 'mensagem' && !text) return 'Escreva sua descrição.'
  return ''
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
