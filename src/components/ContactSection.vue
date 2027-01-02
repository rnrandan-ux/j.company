<script setup>
import { nextTick, reactive, ref } from 'vue'

import { buildWhatsappUrl, contactFields, contactSettings, contactSubjects, loadContactSettings, validateContactField, whatsappUrl } from '../data/contact.js'

const formulario = reactive({ nome: '', assunto: '', cpf: '', email: '', mensagem: '' })
const erros = reactive({})
const formularioRef = ref(null)
const tentouValidar = ref(false)
const feedback = ref(null)
const whatsappDraft = ref(null)
const registrando = ref(false)

function validarCampo(campo) {
  return validateContactField(campo, formulario[campo])
}

function aoEditar(campo) {
  feedback.value = null
  whatsappDraft.value = null
  if (tentouValidar.value) erros[campo] = validarCampo(campo)
}

async function selecionarWhatsapp() {
  await nextTick()
  formularioRef.value?.elements.namedItem('nome')?.focus()
}

async function enviarFormulario() {
  if (!whatsappUrl.value || !contactSettings.recordingEnabled || registrando.value) return
  tentouValidar.value = true
  feedback.value = null
  whatsappDraft.value = null
  const campos = contactFields
  for (const campo of campos) erros[campo] = validarCampo(campo)
  const primeiroInvalido = campos.find((campo) => erros[campo])
  if (primeiroInvalido) {
    await nextTick()
    formularioRef.value?.elements.namedItem(primeiroInvalido)?.focus()
    return
  }
  const url = buildWhatsappUrl(contactSettings.whatsappNumber, formulario)
  if (!url) return
  const janela = window.open('about:blank', '_blank')
  if (janela) janela.opener = null
  registrando.value = true
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formulario),
      signal: AbortSignal.timeout(15000),
    })
    const result = await response.json()
    if (!response.ok || result.status !== 'ok') {
      if (result.errors) {
        for (const campo of campos) if (result.errors[campo]) erros[campo] = result.errors[campo]
      }
      throw new Error('Registro não confirmado.')
    }
    whatsappDraft.value = url
    try {
      if (janela && !janela.closed) janela.location.replace(url)
    } catch {
      janela?.close()
    }
    feedback.value = { type: 'status', message: 'Contato registrado. Revise a mensagem no WhatsApp. Se a conversa não abrir, use o link abaixo.' }
  } catch {
    janela?.close()
    feedback.value = { type: 'alert', message: 'Não foi possível confirmar o registro. Tente novamente.' }
  } finally {
    registrando.value = false
  }
}
</script>

<template>
  <section id="contato" class="contact-section" aria-labelledby="contato-titulo">
    <div class="contact-inner">
      <div class="contact-info">
        <p class="contact-label"><span aria-hidden="true">03</span> Fale conosco</p>
        <h2 id="contato-titulo">Canais de <em>contato.</em></h2>
        <p class="contact-intro">
          Preencha o formulário para preparar uma conversa com o escritório pelo WhatsApp.
        </p>

        <div class="contact-channels">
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
          Todos os campos são obrigatórios. Seus dados serão registrados internamente para atendimento. O WhatsApp receberá seu nome, assunto e mensagem. Não inclua CPF ou e-mail no texto da mensagem.
        </p>

        <p v-if="contactSettings.status === 'loading'" class="form-intro" role="status">Carregando canais de atendimento…</p>
        <p v-else-if="contactSettings.status === 'error'" class="form-alert" role="alert">
          Não foi possível carregar o WhatsApp. <button type="button" class="retry-button" @click="loadContactSettings">Tentar novamente</button>
        </p>
        <fieldset class="contact-fields">
          <p v-if="contactSettings.status === 'ready' && !whatsappUrl" class="form-alert" role="alert">
            O número institucional do WhatsApp está indisponível.
          </p>
          <p v-else-if="contactSettings.status === 'ready' && !contactSettings.recordingEnabled" class="form-alert" role="alert">
            O registro interno está temporariamente indisponível.
          </p>
        <div class="form-grid">
          <div class="field">
            <label for="contato-nome">Nome *</label>
            <input id="contato-nome" v-model="formulario.nome" name="nome" autocomplete="name" maxlength="150" required
              :aria-invalid="!!erros.nome" :aria-describedby="erros.nome ? 'erro-nome' : undefined" @input="aoEditar('nome')" />
            <p v-if="erros.nome" id="erro-nome" class="field-error">{{ erros.nome }}</p>
          </div>
          <div class="field">
            <label for="contato-assunto">Assunto *</label>
            <select id="contato-assunto" v-model="formulario.assunto" name="assunto" required
              :aria-invalid="!!erros.assunto" :aria-describedby="erros.assunto ? 'erro-assunto' : undefined" @change="aoEditar('assunto')">
              <option disabled value="">Selecione um assunto</option>
              <option v-for="assunto in contactSubjects" :key="assunto" :value="assunto">{{ assunto }}</option>
            </select>
            <p v-if="erros.assunto" id="erro-assunto" class="field-error">{{ erros.assunto }}</p>
          </div>
          <div class="field">
            <label for="contato-cpf">CPF *</label>
            <input id="contato-cpf" v-model="formulario.cpf" name="cpf" inputmode="numeric" autocomplete="off" maxlength="14" required
              :aria-invalid="!!erros.cpf" :aria-describedby="erros.cpf ? 'erro-cpf' : undefined" @input="aoEditar('cpf')" />
            <p v-if="erros.cpf" id="erro-cpf" class="field-error">{{ erros.cpf }}</p>
          </div>
          <div class="field">
            <label for="contato-email">E-mail *</label>
            <input id="contato-email" v-model="formulario.email" name="email" type="email" autocomplete="email" maxlength="254" required
              :aria-invalid="!!erros.email" :aria-describedby="erros.email ? 'erro-email' : undefined" @input="aoEditar('email')" />
            <p v-if="erros.email" id="erro-email" class="field-error">{{ erros.email }}</p>
          </div>
          <div class="field field-wide">
            <label for="contato-mensagem">Mensagem *</label>
            <textarea id="contato-mensagem" v-model="formulario.mensagem" name="mensagem" rows="5" maxlength="3000" required
              :aria-invalid="!!erros.mensagem" :aria-describedby="erros.mensagem ? 'erro-mensagem' : undefined" @input="aoEditar('mensagem')"></textarea>
            <p v-if="erros.mensagem" id="erro-mensagem" class="field-error">{{ erros.mensagem }}</p>
          </div>
        </div>

        <p v-if="tentouValidar && Object.values(erros).some(Boolean)" class="form-alert" role="alert">
          Revise os campos indicados antes de continuar.
        </p>
        <p v-if="feedback" :class="feedback.type === 'alert' ? 'form-alert' : 'form-success'" :role="feedback.type">
          {{ feedback.message }}
        </p>
        <button class="submit-button" type="submit" :disabled="!whatsappUrl || !contactSettings.recordingEnabled || registrando">
          {{ registrando ? 'Registrando…' : 'Continuar no WhatsApp' }} <span aria-hidden="true">↗</span>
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
.contact-intro { margin-top: var(--space-2); color: var(--color-muted); line-height: 1.6; }
.contact-channels { margin-top: var(--space-4); }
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
.contact-fields { min-width: 0; margin: 0; padding: 0; border: 0; }
.submit-button:disabled { opacity: 0.65; cursor: not-allowed; }
.retry-button { color: inherit; text-decoration: underline; border: 0; background: none; }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3) var(--space-4); margin-top: var(--space-4); }
.field { min-width: 0; }
.field-wide { grid-column: 1 / -1; }
.field label { display: block; margin-bottom: var(--space-2); color: var(--color-forest); font-size: 0.875rem; font-weight: 600; }
.field label span { color: var(--color-muted); font-weight: 400; }
.field input, .field textarea, .field select {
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
