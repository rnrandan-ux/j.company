<script setup>
import { RouterLink } from 'vue-router'
import HeroArchitecture from '../components/HeroArchitecture.vue'
import AboutSection from '../components/AboutSection.vue'
import PracticeAreas from '../components/PracticeAreas.vue'
import TeamSection from '../components/TeamSection.vue'
import ContactSection from '../components/ContactSection.vue'
</script>

<template>
  <main id="conteudo" tabindex="-1">
    <section id="inicio" class="hero" aria-labelledby="inicio-titulo">
      <div class="hero-inner">
        <div class="hero-content">
          <p class="eyebrow">Juri Company <span aria-hidden="true">/</span> Advocacia</p>
          <h1 id="inicio-titulo">Direito com clareza.<br /><em>Atuação com critério.</em></h1>
          <p class="hero-intro">Orientação jurídica com escuta, análise cuidadosa e comunicação clara.</p>
          <RouterLink :to="{ name: 'home', hash: '#contato' }" class="hero-action">
            Fale com o escritório <span aria-hidden="true">↗</span>
          </RouterLink>
          <RouterLink :to="{ name: 'home', hash: '#sobre' }" class="hero-secondary">
            Conheça o escritório <span aria-hidden="true">↓</span>
          </RouterLink>
        </div>
        <figure class="hero-figure" aria-hidden="true">
          <div class="art-frame">
            <HeroArchitecture />
          </div>
          <figcaption><span>Estudo de arquitetura</span><span>Juri Company / 01</span></figcaption>
        </figure>
      </div>
    </section>

    <AboutSection />
    <PracticeAreas />
    <TeamSection />

    <section class="editorial-band" aria-label="Princípio institucional">
      <div class="band-inner">
        <span>Juri Company</span>
        <p>Escuta, análise e <em>responsabilidade.</em></p>
      </div>
    </section>

    <ContactSection />
  </main>
</template>

<style scoped>
.hero {
  overflow: hidden;
  padding: clamp(1.25rem, 2.5vw, 2.5rem) var(--page-gutter);
  background: var(--color-forest);
  color: var(--color-on-dark);
}
.hero-inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.02fr);
  align-items: center;
  gap: var(--section-gap);
  max-width: var(--content-width);
  margin: 0 auto;
}
.hero-content { padding: var(--space-4) 0; }
.eyebrow, figcaption, .band-inner > span {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.eyebrow {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: clamp(0.75rem, 1.3vw, 1.125rem);
  color: var(--color-sage-light);
}
.eyebrow::before {
  width: 2.5rem;
  height: 1px;
  background: var(--color-emerald-light);
  content: '';
}
.hero h1 {
  color: var(--color-on-dark);
  font-size: clamp(2.8rem, 5.1vw, 5.7rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.01;
}
.hero h1 em { color: var(--color-sage-light); font-weight: 500; }
.hero-intro {
  max-width: 30rem;
  margin: var(--space-3) 0 var(--space-4);
  color: var(--color-on-dark-muted);
  font-size: clamp(1rem, 1.3vw, 1.2rem);
  line-height: 1.7;
}
.hero-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  min-height: 48px;
  padding: var(--space-3) var(--space-6);
  border: 1px solid var(--color-emerald-light);
  background: var(--color-emerald);
  color: var(--color-white);
  font-weight: 500;
  text-decoration: none;
  transition: background-color var(--transition-fast);
}
.hero-action:hover { background: var(--color-emerald-hover); color: var(--color-white); }
.hero-secondary {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  margin-left: var(--space-4);
  color: var(--color-on-dark-muted);
  font-size: var(--font-size-sm);
  text-decoration: none;
}
.hero-secondary:hover { color: var(--color-on-dark); text-decoration: underline; }
.hero a:focus-visible { outline-color: var(--color-sage-light); }
.hero-figure { min-width: 0; margin: 0; }
.art-frame {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: clamp(15rem, 27vw, 25rem);
  border: 1px solid var(--color-border-dark);
  background: var(--color-forest-panel);
}
.art-frame::after {
  position: absolute;
  inset: 0.65rem;
  border: 1px solid rgb(216 224 201 / 22%);
  pointer-events: none;
  content: '';
}
figcaption {
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
  margin-top: var(--space-3);
  color: var(--color-on-dark-muted);
  font-size: 0.6rem;
  letter-spacing: 0.12em;
}
figcaption span:first-child { display: inline-flex; align-items: center; gap: var(--space-2); }
figcaption span:first-child::before {
  width: 1rem;
  height: 1px;
  background: var(--color-champagne);
  content: '';
}
.editorial-band {
  padding: clamp(1rem, 2vw, 1.75rem) var(--page-gutter);
  background: var(--color-forest-panel);
  color: var(--color-on-dark);
}
.band-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  max-width: var(--content-width);
  margin: 0 auto;
}
.band-inner > span { color: var(--color-sage-light); }
.band-inner p {
  font-family: var(--font-heading);
  font-size: clamp(1.8rem, 3.5vw, 3.5rem);
  line-height: 1.1;
}
.band-inner em { color: var(--color-sage-light); }
@media (max-width: 56rem) {
  .hero-inner { gap: var(--content-gap); }
  .hero-secondary { display: flex; width: fit-content; margin: var(--space-2) 0 0; }
}
@media (max-width: 44rem) {
  .hero-inner { grid-template-columns: 1fr; gap: var(--space-4); }
  .hero-content { padding: 0; }
  .hero-secondary { margin-top: var(--space-1); }
  .hero h1 { font-size: clamp(2.65rem, 10vw, 4.5rem); }
  .art-frame { height: auto; aspect-ratio: 1.5; }
  .band-inner { align-items: start; flex-direction: column; }
}
</style>
