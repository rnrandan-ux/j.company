export const contactSubjects = Object.freeze([
  'Dúvida jurídica',
  'Solicitação de atendimento',
  'Consulta jurídica',
  'Acompanhamento de processo',
  'Outros',
])

export const contactFields = Object.freeze(['nome', 'assunto', 'cpf', 'email', 'mensagem'])

export function validCpf(value) {
  if (!/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(value)) return false
  const digits = value.replace(/\D/g, '')
  if (/^(\d)\1{10}$/.test(digits)) return false
  for (let length = 9; length <= 10; length++) {
    let sum = 0
    for (let index = 0; index < length; index++) sum += Number(digits[index]) * (length + 1 - index)
    const remainder = (sum * 10) % 11
    if ((remainder === 10 ? 0 : remainder) !== Number(digits[length])) return false
  }
  return true
}

export function containsPrivateIdentifiers(value) {
  if (typeof value !== 'string') return false
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(value)) return true
  const candidates = value.match(/\b(?:\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})\b/g) || []
  return candidates.some(validCpf)
}

export function validateContactField(field, value) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (field === 'nome' && (!text || text.length > 150 || /[\u0000-\u001f\u007f]/.test(text) || containsPrivateIdentifiers(text))) return 'Informe um nome válido de até 150 caracteres.'
  if (field === 'assunto' && !contactSubjects.includes(text)) return 'Selecione um assunto válido.'
  if (field === 'cpf' && !validCpf(text)) return 'Informe um CPF válido.'
  if (field === 'email' && (text.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text))) return 'Informe um e-mail válido.'
  if (field === 'mensagem' && (!text || text.length > 3000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text))) return 'Informe uma mensagem de até 3000 caracteres.'
  if (field === 'mensagem' && containsPrivateIdentifiers(text)) return 'Retire o CPF ou e-mail do texto antes de continuar.'
  return ''
}

export function validateContact(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { errors: { form: 'Dados inválidos.' } }
  const contact = {}
  const errors = {}
  for (const field of contactFields) {
    contact[field] = typeof input[field] === 'string' ? input[field].trim() : ''
    const error = validateContactField(field, contact[field])
    if (error) errors[field] = error
  }
  if (!Object.keys(errors).length) contact.cpf = contact.cpf.replace(/\D/g, '')
  return { contact, errors }
}
