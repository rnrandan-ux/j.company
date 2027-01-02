<script setup>
import { nextTick, onMounted, ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import BrandMark from './components/BrandMark.vue'
import { contactSettings, loadContactSettings, whatsappUrl } from './data/contact.js'
import { identificacaoOab } from './data/institutional.js'

const menuAberto = ref(false)
const menuToggle = ref(null)
onMounted(loadContactSettings)

function fecharMenu() {
  menuAberto.value = false
}

async function fecharMenuComEscape() {
  if (!menuAberto.value) return
  fecharMenu()
  await nextTick()
  menuToggle.value?.focus()
}
</script>

<template>
  <div>
    <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header class="header" @keydown.esc="fecharMenuComEscape">
      <RouterLink :to="{ name: 'home', hash: '#inicio' }" class="brand-link" aria-label="Juri Company — início" @click="fecharMenu">
        <BrandMark />
      </RouterLink>

      <button
        ref="menuToggle"
        type="button"
        class="menu-toggle"
        :aria-expanded="menuAberto"
        aria-controls="navegacao-principal"
        :aria-label="menuAberto ? 'Fechar menu' : 'Abrir menu'"
        @click="menuAberto = !menuAberto"
      >
        <span aria-hidden="true">{{ menuAberto ? '✕' : '☰' }}</span>
      </button>

      <nav id="navegacao-principal" aria-label="Navegação principal" :class="{ aberto: menuAberto }">
        <RouterLink :to="{ name: 'home', hash: '#inicio' }" @click="fecharMenu">Início</RouterLink>
        <RouterLink :to="{ name: 'home', hash: '#sobre' }" @click="fecharMenu">O escritório</RouterLink>
        <RouterLink :to="{ name: 'home', hash: '#areas' }" @click="fecharMenu">Áreas de atuação</RouterLink>
        <RouterLink :to="{ name: 'home', hash: '#equipe' }" @click="fecharMenu">Equipe</RouterLink>
        <RouterLink :to="{ name: 'home', hash: '#contato' }" class="nav-contact" @click="fecharMenu">Contato <span aria-hidden="true">↗</span></RouterLink>
      </nav>
    </header>

    <RouterView />

    <footer class="site-footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <RouterLink :to="{ name: 'home', hash: '#inicio' }" class="brand-link" aria-label="Juri Company — início">
            <BrandMark />
          </RouterLink>
          <p>Orientação jurídica pautada pela ética, transparência e responsabilidade.</p>
        </div>
        <nav class="footer-nav" aria-label="Navegação do rodapé">
          <h2>Navegação</h2>
          <RouterLink :to="{ name: 'home', hash: '#inicio' }">Início</RouterLink>
          <RouterLink :to="{ name: 'home', hash: '#sobre' }">O escritório</RouterLink>
          <RouterLink :to="{ name: 'home', hash: '#areas' }">Áreas de atuação</RouterLink>
          <RouterLink :to="{ name: 'home', hash: '#equipe' }">Equipe</RouterLink>
          <RouterLink :to="{ name: 'home', hash: '#contato' }">Contato</RouterLink>
        </nav>
        <div class="footer-contact">
          <h2>Contato</h2>
          <a v-if="contactSettings.contactEmail" :href="`mailto:${contactSettings.contactEmail}`">{{ contactSettings.contactEmail }}</a>
          <p v-else>E-mail institucional pendente de configuração.</p>
          <RouterLink v-if="whatsappUrl" :to="{ name: 'home', hash: '#contato' }">WhatsApp pelo formulário ↗</RouterLink>
          <RouterLink :to="{ name: 'home', hash: '#contato' }">Consultar canais de contato <span aria-hidden="true">↗</span></RouterLink>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© {{ new Date().getFullYear() }} Juri Company. Todos os direitos reservados.</p>
        <p>{{ identificacaoOab || 'Identificação e registro na OAB pendentes de confirmação.' }}</p>
        <RouterLink :to="{ name: 'home', hash: '#inicio' }">Voltar ao início ↑</RouterLink>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.skip-link {
  position: fixed;
  top: var(--space-2);
  left: var(--space-2);
  z-index: 20;
  padding: var(--space-2) var(--space-4);
  background: var(--color-white);
  transform: translateY(-150%);
}
.skip-link:focus { transform: translateY(0); }

.header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  min-height: 72px;
  padding: 0.5rem max(var(--page-gutter), calc((100vw - var(--content-width)) / 2));
  border-bottom: 1px solid var(--color-border-dark);
  background: var(--color-forest);
}
.brand-link { display: inline-flex; flex: none; text-decoration: none; }
.header nav { display: flex; align-items: center; gap: clamp(0.875rem, 2vw, 2rem); }
.header nav a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--color-on-dark-muted);
  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
  transition: color var(--transition-fast), background-color var(--transition-fast);
}
.header nav a:hover { color: var(--color-on-dark); }
.header nav .nav-contact {
  gap: var(--space-2);
  padding: 0 var(--space-6);
  border: 1px solid var(--color-emerald-light);
  background: var(--color-emerald);
  color: var(--color-white);
}
.header nav .nav-contact:hover { background: var(--color-emerald-hover); }
.menu-toggle {
  display: none;
  width: 44px;
  height: 44px;
  border: 1px solid var(--color-border-dark);
  background: var(--color-forest-panel);
  color: var(--color-on-dark);
  font-size: 1.25rem;
}

.site-footer {
  padding: clamp(2rem, 4vw, 4rem) var(--page-gutter) var(--space-4);
  background: var(--color-forest);
  color: var(--color-on-dark-muted);
  border-top: 1px solid var(--color-border-dark);
}
.footer-inner, .footer-bottom { max-width: var(--content-width); margin: 0 auto; }
.footer-inner {
  display: grid;
  grid-template-columns: 1.5fr 0.8fr 1fr;
  gap: var(--section-gap);
  padding-bottom: clamp(1.5rem, 3vw, 2.5rem);
}
.footer-brand p { max-width: 26rem; margin-top: var(--space-4); line-height: 1.65; }
.footer-nav, .footer-contact { display: flex; flex-direction: column; align-items: start; gap: var(--space-2); }
.site-footer h2 {
  margin-bottom: var(--space-3);
  color: var(--color-on-dark);
  font-family: var(--font-body);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.site-footer a:not(.brand-link) { color: var(--color-on-dark-muted); text-decoration: none; overflow-wrap: anywhere; }
.site-footer a:not(.brand-link):hover { color: var(--color-on-dark); text-decoration: underline; }
.footer-nav a, .footer-contact a { padding: 0.15rem 0; }
.footer-contact p { font-size: var(--font-size-sm); }
.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-3);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border-dark);
  font-size: var(--font-size-sm);
}
.footer-bottom p:nth-child(2) { color: var(--color-sage-light); }
.header :focus-visible, .site-footer :focus-visible { outline-color: var(--color-accent-light); }

@media (max-width: 48rem) {
  .header { min-height: 64px; }
  .menu-toggle { display: inline-grid; place-items: center; }
  .header nav {
    position: absolute;
    top: 100%;
    right: 0;
    left: 0;
    display: none;
    align-items: stretch;
    gap: var(--space-2);
    padding: var(--space-3) var(--page-gutter) var(--space-4);
    border-bottom: 1px solid var(--color-border-dark);
    background: var(--color-forest);
    box-shadow: var(--shadow-md);
  }
  .header nav.aberto { display: flex; flex-direction: column; }
  .header nav a { padding: 0 var(--space-2); }
  .header nav .nav-contact { justify-content: center; margin-top: var(--space-2); }
  .footer-inner { grid-template-columns: 1fr 1fr; }
  .footer-brand { grid-column: 1 / -1; }
}
@media (max-width: 36rem) {
  .footer-inner { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); }
  .footer-brand { grid-column: 1 / -1; }
  .footer-nav, .footer-contact { border-top: 1px solid var(--color-border-dark); padding-top: var(--space-4); }
  .footer-bottom { flex-direction: column; align-items: start; gap: var(--space-2); }
}
@media (max-width: 24rem) {
  .footer-inner { grid-template-columns: 1fr; }
  .footer-brand { grid-column: auto; }
}
</style>
