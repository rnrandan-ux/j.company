<script setup>
/* Exemplos editoriais pendentes de confirmação pelo escritório. */
const areas = [
  { nome: 'Direito Civil', descricao: 'Relações civis, obrigações e contratos.' },
  { nome: 'Direito Empresarial', descricao: 'Questões jurídicas relacionadas a empresas e negócios.' },
  { nome: 'Direito Trabalhista', descricao: 'Relações de trabalho e questões trabalhistas.' },
  { nome: 'Direito de Família', descricao: 'Questões jurídicas no contexto das relações familiares.' },
  { nome: 'Direito do Consumidor', descricao: 'Relações de consumo e seus aspectos jurídicos.' },
  { nome: 'Direito Previdenciário', descricao: 'Questões relacionadas à previdência e aos benefícios.' },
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
        <p class="practice-subtitle">Uma visão dos campos jurídicos a apresentar após a confirmação do escritório.</p>
      </div>
      <p class="provisional-note">Conteúdo provisório. Áreas e descrições pendentes de confirmação antes da publicação.</p>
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
.provisional-note {
  margin-top: var(--space-4);
  padding-left: var(--space-4);
  border-left: 2px solid var(--color-emerald-light);
  color: var(--color-on-dark-muted);
  font-size: var(--font-size-sm);
}
.practice-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: var(--section-gap);
  margin: var(--space-6) 0 0;
  padding: 0;
  list-style: none;
}
.practice-item {
  display: grid;
  grid-template-columns: 2.5rem minmax(0, 1fr);
  gap: var(--space-4);
  padding: var(--space-4) 0;
  border-top: 1px solid var(--color-border-dark);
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
@media (max-width: 44rem) {
  .practice-heading { align-items: start; flex-direction: column; gap: var(--space-4); }
  .practice-grid { grid-template-columns: 1fr; margin-top: var(--space-4); }
}
</style>
