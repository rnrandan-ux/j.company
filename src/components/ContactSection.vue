<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'

import { buildWhatsappUrl, contactSettings, loadContactSettings, whatsappUrl } from '../data/contact.js'

const formulario = reactive({ nome: '', email: '', telefone: '', assunto: '', mensagem: '' })
const erros = reactive({})
const formularioRef = ref(null)
const tentouValidar = ref(false)
const canal = ref('email')
const website = ref('')
const enviando = ref(false)
const feedback = ref(null)
const whatsappDraft = ref(null)
let requestId = null
const disponivel = computed(() => canal.value === 'email' ? contactSettings.emailEnabled : !!whatsappUrl.value)

watch(() => contactSettings.status, (status) => {
  if (status === 'ready' && !contactSettings.emailEnabled && whatsappUrl.value) canal.value = 'whatsapp'
}, { immediate: true })

function validarCampo(campo) {
  const valor = formulario[campo].trim()
  if (campo === 'nome' && !valor) return 'Informe seu nome.'
  if (campo === 'email') {
    if (!valor) return 'Informe seu e-mail.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) return 'Informe um e-mail válido.'
  }
  if (campo === 'telefone' && canal.value === 'whatsapp' && !valor) return 'Informe seu telefone para o WhatsApp.'
  if (campo === 'telefone' && valor) {
    const digitos = valor.replace(/\D/g, '')
    if (!/^[+\d\s().-]+$/.test(valor) || digitos.length < 8 || digitos.length > 15) {
      return 'Informe um telefone válido ou deixe o campo em branco.'
    }
  }
  if (campo === 'assunto' && !valor) return 'Informe o assunto.'
  if (campo === 'mensagem' && !valor) return 'Escreva sua mensagem.'
  return ''
}

function aoEditar(campo) {
  feedback.value = null
  whatsappDraft.value = null
  requestId = null
  if (tentouValidar.value) erros[campo] = validarCampo(campo)
}

function mudarCanal() {
  feedback.value = null
  whatsappDraft.value = null
  requestId = null
  tentouValidar.value = false
  for (const campo of Object.keys(erros)) delete erros[campo]
}

async function selecionarWhatsapp() {
  canal.value = 'whatsapp'
  mudarCanal()
  await nextTick()
  formularioRef.value?.elements.namedItem('nome')?.focus()
}

async function enviarFormulario() {
  if (enviando.value || !disponivel.value) return
  tentouValidar.value = true
  feedback.value = null
  whatsappDraft.value = null
  const campos = Object.keys(formulario)
  for (const campo of campos) erros[campo] = validarCampo(campo)
  const primeiroInvalido = campos.find((campo) => erros[campo])
  if (primeiroInvalido) {
    await nextTick()
    formularioRef.value?.elements.namedItem(primeiroInvalido)?.focus()
    return
  }
  if (canal.value === 'whatsapp') {
    whatsappDraft.value = buildWhatsappUrl(contactSettings.whatsappNumber, formulario)
    if (!whatsappDraft.value) return
    window.open(whatsappDraft.value, '_blank', 'noopener,noreferrer')
    feedback.value = { type: 'status', message: 'Revise e envie a mensagem no WhatsApp. Se a conversa não abrir, use o link abaixo.' }
    return
  }
  enviando.value = true
  try {
    requestId ||= crypto.randomUUID()
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestId },
      body: JSON.stringify({ ...formulario, website: website.value }),
      signal: AbortSignal.timeout(12000),
    })
    const result = await response.json()
    if (!response.ok) {
      if (result.errors) Object.assign(erros, result.errors)
      throw new Error(response.status === 429 ? 'Muitas tentativas. Aguarde antes de tentar novamente.' :
        response.status === 400 ? 'Revise os campos indicados.' : 'Não foi possível confirmar o envio. Tente novamente.')
    }
    if (result.status !== 'ok') throw new Error('Não foi possível confirmar o envio. Tente novamente.')
    feedback.value = { type: 'status', message: 'Mensagem encaminhada ao serviço de e-mail com sucesso.' }
    for (const campo of campos) formulario[campo] = ''
    tentouValidar.value = false
    requestId = null
  } catch (error) {
    feedback.value = { type: 'alert', message: error.message?.startsWith('Muitas tentativas') ||
      error.message === 'Revise os campos indicados.' ? error.message :
      'Não foi possível confirmar o envio. Tente novamente.' }
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <section id="contato" class="contact-section" aria-labelledby="contato-titulo">
    <div class="contact-inner">
      <div class="contact-info">
        <p class="contact-label"><span aria-hidden="true">04</span> Fale conosco</p>
        <h2 id="contato-titulo">Canais de <em>contato.</em></h2>
        <p class="contact-intro">
          Consulte os canais disponíveis para obter informações sobre o atendimento do escritório.
        </p>

        <div class="contact-channels">
          <div class="channel">
            <h3>E-mail</h3>
            <a v-if="contactSettings.contactEmail" :href="`mailto:${contactSettings.contactEmail}`">{{ contactSettings.contactEmail }}</a>
            <p v-else>E-mail institucional pendente de configuração.</p>
          </div>
          <div class="channel">
            <h3>WhatsApp</h3>
            <button v-if="whatsappUrl" type="button" class="whatsapp-button" @click="selecionarWhatsapp">
              Contatar pelo WhatsApp <span aria-hidden="true">↗</span>
            </button>
            <button v-else type="button" class="whatsapp-button" disabled>Abrir WhatsApp</button>
            <p v-if="!whatsappUrl">Disponível após a configuração do número oficial.</p>
            <p v-else>Preencha os dados para abrir a conversa.</p>
          </div>
        </div>
      </div>

      <form id="formulario-contato" ref="formularioRef" class="contact-form" aria-describedby="form-instrucoes" novalidate @submit.prevent="enviarFormulario">
        <h3>Formulário de contato</h3>
        <p class="form-intro" id="form-instrucoes">
          Os campos marcados com * são obrigatórios. Escolha o canal de atendimento.
        </p>

        <p v-if="contactSettings.status === 'loading'" class="form-intro" role="status">Carregando canais de atendimento…</p>
        <p v-else-if="contactSettings.status === 'error'" class="form-alert" role="alert">
          Não foi possível carregar os canais. <button type="button" class="retry-button" @click="loadContactSettings">Tentar novamente</button>
        </p>
        <fieldset class="contact-fields" :disabled="enviando">
          <fieldset class="channel-choice" @change="mudarCanal">
            <legend>Canal de atendimento</legend>
            <label><input v-model="canal" type="radio" name="canal" value="email" :disabled="!contactSettings.emailEnabled" /> E-mail</label>
            <label><input v-model="canal" type="radio" name="canal" value="whatsapp" :disabled="!whatsappUrl" /> WhatsApp</label>
          </fieldset>
          <p v-if="contactSettings.status === 'ready' && !contactSettings.emailEnabled && !whatsappUrl" class="form-intro">
            Os canais de atendimento ainda não estão configurados.
          </p>
          <p v-if="canal === 'whatsapp'" class="form-intro">
            Seus dados serão incluídos na conversa do WhatsApp para você revisar e enviar.
          </p>
          <p v-else class="form-intro">
            Ao enviar, seus dados serão encaminhados ao escritório pelo serviço de entrega de e-mail.
          </p>
        <div class="form-grid">
          <div class="field">
            <label for="contato-nome">Nome *</label>
            <input id="contato-nome" v-model="formulario.nome" name="nome" autocomplete="name" maxlength="150" required
              :aria-invalid="!!erros.nome" :aria-describedby="erros.nome ? 'erro-nome' : undefined" @input="aoEditar('nome')" />
            <p v-if="erros.nome" id="erro-nome" class="field-error">{{ erros.nome }}</p>
          </div>
          <div class="field">
            <label for="contato-email">E-mail *</label>
            <input id="contato-email" v-model="formulario.email" name="email" type="email" autocomplete="email" maxlength="254" required
              :aria-invalid="!!erros.email" :aria-describedby="erros.email ? 'erro-email' : undefined" @input="aoEditar('email')" />
            <p v-if="erros.email" id="erro-email" class="field-error">{{ erros.email }}</p>
          </div>
          <div class="field">
            <label for="contato-telefone">Telefone <span>{{ canal === 'whatsapp' ? '*' : '(opcional)' }}</span></label>
            <input id="contato-telefone" v-model="formulario.telefone" name="telefone" type="tel" autocomplete="tel" maxlength="30" :required="canal === 'whatsapp'"
              :aria-invalid="!!erros.telefone" :aria-describedby="erros.telefone ? 'erro-telefone' : undefined" @input="aoEditar('telefone')" />
            <p v-if="erros.telefone" id="erro-telefone" class="field-error">{{ erros.telefone }}</p>
          </div>
          <div class="field">
            <label for="contato-assunto">Assunto *</label>
            <input id="contato-assunto" v-model="formulario.assunto" name="assunto" maxlength="200" required
              :aria-invalid="!!erros.assunto" :aria-describedby="erros.assunto ? 'erro-assunto' : undefined" @input="aoEditar('assunto')" />
            <p v-if="erros.assunto" id="erro-assunto" class="field-error">{{ erros.assunto }}</p>
          </div>
          <div class="field field-wide">
            <label for="contato-mensagem">Mensagem *</label>
            <textarea id="contato-mensagem" v-model="formulario.mensagem" name="mensagem" rows="5" maxlength="3000" required
              :aria-invalid="!!erros.mensagem" :aria-describedby="erros.mensagem ? 'erro-mensagem' : undefined" @input="aoEditar('mensagem')"></textarea>
            <p v-if="erros.mensagem" id="erro-mensagem" class="field-error">{{ erros.mensagem }}</p>
          </div>
        </div>

        <div class="honeypot" aria-hidden="true">
          <label>Website <input v-model="website" name="website" tabindex="-1" autocomplete="off" /></label>
        </div>
        <p v-if="tentouValidar && Object.values(erros).some(Boolean)" class="form-alert" role="alert">
          Revise os campos indicados antes de continuar.
        </p>
        <p v-if="feedback" :class="feedback.type === 'alert' ? 'form-alert' : 'form-success'" :role="feedback.type">
          {{ feedback.message }}
        </p>
        <button class="submit-button" type="submit" :disabled="!disponivel || enviando">
          {{ enviando ? 'Enviando…' : canal === 'whatsapp' ? 'Continuar no WhatsApp' : 'Enviar por e-mail' }} <span aria-hidden="true">↗</span>
        </button>
        <a v-if="whatsappDraft" class="submit-button draft-link" :href="whatsappDraft" target="_blank" rel="noopener noreferrer">Abrir conversa ↗</a>
        </fieldset>
      </form>
    </div>
  </section>
</template>

<style scoped>
.contact-section {
  padding: var(--section-space) var(--page-gutter);
  background: var(--color-surface);
}

.contact-inner {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: var(--section-gap);
  max-width: var(--content-width);
  margin: 0 auto;
  align-items: start;
}

.contact-label {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-3);
  color: var(--color-accent-ink);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.contact-label span { padding-right: var(--space-3); border-right: 1px solid var(--color-accent); }
h2 { font-size: clamp(2.5rem, 5vw, 5rem); font-weight: 500; letter-spacing: -0.035em; }
h2 em { color: var(--color-muted); }
.contact-intro { margin-top: var(--space-3); color: var(--color-muted); line-height: 1.75; }
.contact-channels { margin-top: var(--space-6); }
.channel { padding: var(--space-4) 0; border-top: 1px solid var(--color-border); }
.channel h3 { margin-bottom: var(--space-2); font-size: 1.65rem; font-weight: 500; }
.channel a { overflow-wrap: anywhere; }
.channel p { margin-top: var(--space-2); color: var(--color-muted); font-size: 0.875rem; }

.whatsapp-button, .submit-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: var(--space-2) var(--space-6);
  border: 1px solid var(--color-forest);
  border-radius: var(--radius-sm);
  background: var(--color-forest);
  color: var(--color-white);
  font-weight: 500;
  text-decoration: none;
}

.whatsapp-button:hover, .submit-button:hover { background: var(--color-muted); color: var(--color-white); }
.whatsapp-button:disabled { border-color: var(--color-border); background: var(--color-sage); color: var(--color-muted); cursor: not-allowed; }

.contact-form {
  padding: var(--card-padding);
  border: 1px solid var(--color-border);
  background: var(--color-white);
  box-shadow: var(--shadow-sm);
}

.contact-form h3 { font-size: clamp(1.8rem, 3vw, 2.5rem); font-weight: 500; }
.form-intro { margin-top: var(--space-2); color: var(--color-muted); font-size: 0.875rem; }
.contact-fields, .channel-choice { min-width: 0; margin: 0; padding: 0; border: 0; }
.channel-choice { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); margin-top: var(--space-4); }
.channel-choice legend { margin-bottom: var(--space-2); font-size: 0.875rem; font-weight: 600; }
.channel-choice label { display: inline-flex; align-items: center; gap: var(--space-2); }
.channel-choice input { accent-color: var(--color-emerald); }
.honeypot { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.submit-button:disabled { opacity: 0.65; cursor: not-allowed; }
.retry-button { color: inherit; text-decoration: underline; border: 0; background: none; }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3) var(--space-4); margin-top: var(--space-4); }
.field { min-width: 0; }
.field-wide { grid-column: 1 / -1; }
.field label { display: block; margin-bottom: var(--space-2); color: var(--color-forest); font-size: 0.875rem; font-weight: 600; }
.field label span { color: var(--color-muted); font-weight: 400; }
.field input, .field textarea {
  display: block;
  width: 100%;
  min-height: 44px;
  padding: var(--space-3);
  border: 1px solid #718273;
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-ink);
}
.field textarea { resize: vertical; }
.field [aria-invalid='true'] { border-color: #a02d25; }
.field-error { margin-top: var(--space-1); color: #92271f; font-size: 0.875rem; }
.form-alert, .form-success { margin-top: var(--space-4); font-size: 0.9rem; }
.form-alert { color: #92271f; }
.form-success { color: #38613c; }
.submit-button { margin-top: var(--space-4); }
.draft-link { margin-left: var(--space-2); }

@media (max-width: 56rem) {
  .contact-inner { grid-template-columns: 1fr; }
}

@media (max-width: 40rem) {
  .form-grid { grid-template-columns: 1fr; }
  .submit-button { width: 100%; }
  .draft-link { margin-left: 0; }
}
</style>
