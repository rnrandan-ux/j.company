<script setup>
const areas = [
  { nome: 'Direito Previdenciário', descricao: 'Orientação sobre benefícios, aposentadorias e questões relacionadas à previdência.' },
  { nome: 'Direito Tributário', descricao: 'Análise de questões fiscais e das obrigações tributárias de pessoas e empresas.' },
  { nome: 'Digital & LGPD', descricao: 'Questões jurídicas no ambiente digital, privacidade e proteção de dados pessoais.' },
]
</script>

<template>
  <section id="areas" class="practice-section" aria-labelledby="areas-titulo">
    <div class="practice-inner">
      <div class="practice-heading">
        <div>
          <p class="section-label"><span aria-hidden="true">02</span> Atuação</p>
          <h2 id="areas-titulo">Áreas de <em>atuação.</em></h2>
        </div>
        <p class="practice-subtitle">Conheça os campos de atuação do escritório.</p>
      </div>
      <ul class="practice-grid">
        <li v-for="(area, index) in areas" :key="area.nome" class="practice-item">
          <span class="item-number" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
          <div>
            <h3>{{ area.nome }}</h3>
            <p>{{ area.descricao }}</p>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.practice-section {
  padding: var(--section-space) var(--page-gutter);
  background: var(--color-forest);
  color: var(--color-on-dark-muted);
}
.practice-inner { max-width: var(--content-width); margin: 0 auto; }
.practice-heading {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: var(--content-gap);
}
.practice-heading > div { flex: 0 0 auto; }
.section-label {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-3);
  color: var(--color-sage-light);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.section-label span { padding-right: var(--space-3); border-right: 1px solid var(--color-emerald-light); }
h2 { color: var(--color-on-dark); font-size: clamp(2.5rem, 5vw, 5rem); font-weight: 500; letter-spacing: -0.035em; }
h2 em { color: var(--color-sage-light); }
.practice-subtitle { max-width: 27rem; line-height: 1.7; }
.practice-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--content-gap);
  margin: var(--space-6) 0 0;
  padding: 0;
  list-style: none;
}
.practice-item {
  display: grid;
  grid-template-columns: 1fr;
  align-content: start;
  gap: var(--space-2);
  padding: var(--card-padding);
  border: 1px solid var(--color-border-dark);
  background: var(--color-forest-panel);
}
.item-number {
  padding-top: 0.35rem;
  color: var(--color-emerald-light);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.12em;
}
h3 { color: var(--color-on-dark); font-size: clamp(1.65rem, 2.5vw, 2.4rem); font-weight: 500; }
.practice-item p { margin-top: var(--space-2); line-height: 1.65; }
@media (max-width: 48rem) {
  .practice-heading { align-items: start; flex-direction: column; gap: var(--space-4); }
  .practice-grid { margin-top: var(--space-4); }
}
@media (max-width: 42rem) {
  .practice-grid { grid-template-columns: 1fr; }
}
</style>
