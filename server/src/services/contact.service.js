const emailPattern = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9.-]*[A-Z0-9])?\.[A-Z]{2,}$/i
const controlChars = /[\u0000-\u001f\u007f]/

function validEmail(value) {
  return typeof value === 'string' && value.length <= 254 && !controlChars.test(value) && emailPattern.test(value)
}

function validSender(value) {
  if (typeof value !== 'string' || value.length > 320 || controlChars.test(value)) return false
  if (validEmail(value)) return true
  const match = /^([^<>]+) <([^<>]+)>$/.exec(value)
  return Boolean(match && validEmail(match[2]))
}

export function getContactSettings(environment = process.env) {
  const contactEmail = environment.CONTACT_EMAIL?.trim() || ''
  const emailFrom = environment.EMAIL_FROM?.trim() || ''
  const apiKey = environment.RESEND_API_KEY?.trim() || ''
  const whatsapp = environment.WHATSAPP_NUMBER?.trim() || ''
  return {
    contactEmail: validEmail(contactEmail) ? contactEmail : null,
    emailFrom: validSender(emailFrom) ? emailFrom : null,
    apiKey: apiKey && !controlChars.test(apiKey) ? apiKey : null,
    whatsappNumber: /^55[1-9]\d\d{8,9}$/.test(whatsapp) ? whatsapp : null,
  }
}

export function publicContactSettings(settings) {
  return {
    emailEnabled: Boolean(settings.contactEmail && settings.emailFrom && settings.apiKey),
    contactEmail: settings.contactEmail,
    whatsappNumber: settings.whatsappNumber,
  }
}

export function validateContact(input, channel = 'email') {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { errors: { form: 'Dados inválidos.' } }
  const fields = ['nome', 'email', 'telefone', 'assunto', 'mensagem']
  const contact = Object.fromEntries(fields.map((field) => [
    field, typeof input[field] === 'string' ? input[field].trim() : '',
  ]))
  const errors = {}
  if (input.telefone != null && typeof input.telefone !== 'string') errors.telefone = 'Informe um telefone válido.'
  for (const [field, max] of [['nome', 150], ['assunto', 200]]) {
    if (!contact[field] || contact[field].length > max || controlChars.test(contact[field])) {
      errors[field] = `Informe até ${max} caracteres válidos.`
    }
  }
  if (!validEmail(contact.email)) errors.email = 'Informe um e-mail válido.'
  const phone = contact.telefone
  if ((channel === 'whatsapp' && !phone) ||
      (phone && (!/^[+\d\s().-]+$/.test(phone) || phone.replace(/\D/g, '').length < 8 || phone.replace(/\D/g, '').length > 15 || phone.length > 30))) {
    errors.telefone = 'Informe um telefone válido.'
  }
  if (!contact.mensagem || contact.mensagem.length > 3000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(contact.mensagem)) {
    errors.mensagem = 'Informe uma mensagem de até 3000 caracteres.'
  }
  return { contact, errors }
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char])
}

export function buildContactEmail(contact, settings) {
  const rows = [
    ['Nome', contact.nome], ['E-mail', contact.email],
    ['Telefone', contact.telefone || 'Não informado'], ['Assunto', contact.assunto],
  ]
  const text = ['Novo contato — Juri Company', '', ...rows.map(([label, value]) => `${label}: ${value}`), '', 'Mensagem:', contact.mensagem].join('\n')
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#f3f4ee;font-family:Arial,sans-serif;color:#28332b">
    <table role="presentation" style="width:100%;border-collapse:collapse"><tr><td style="padding:24px">
      <table role="presentation" style="width:100%;max-width:600px;margin:auto;background:#ffffff;border-collapse:collapse">
        <tr><td style="padding:24px;background:#202722;color:#f3f3e9;border-bottom:3px solid #b9a678">
          <strong style="font-size:20px;letter-spacing:2px">JURI COMPANY</strong><br>Atendimento institucional
        </td></tr>
        <tr><td style="padding:24px"><h1 style="font-size:22px;margin:0 0 18px">Novo contato recebido</h1>
          ${rows.map(([label, value]) => `<p style="margin:8px 0"><strong>${label}:</strong> ${escapeHtml(value)}</p>`).join('')}
          <h2 style="font-size:16px;margin:20px 0 8px">Mensagem</h2>
          <p style="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5">${escapeHtml(contact.mensagem)}</p>
        </td></tr>
      </table>
    </td></tr></table></body></html>`
  return {
    from: settings.emailFrom,
    to: [settings.contactEmail],
    reply_to: contact.email,
    subject: `[Juri Company] ${contact.assunto}`,
    text,
    html,
  }
}

export async function sendContactEmail(contact, settings, requestId, fetchImpl = fetch) {
  const response = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${settings.apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `juri-contact/${requestId}`,
    },
    body: JSON.stringify(buildContactEmail(contact, settings)),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error('Falha no serviço de envio.')
  const result = await response.json()
  if (typeof result.id !== 'string' || !result.id) throw new Error('Envio não confirmado.')
}
