<script setup>
const valores = [
  { nome: 'Ética', descricao: 'Respeito aos princípios e deveres da profissão.' },
  { nome: 'Transparência', descricao: 'Comunicação clara sobre possibilidades e limites.' },
  { nome: 'Responsabilidade', descricao: 'Atenção ao contexto e às implicações de cada questão.' },
  { nome: 'Compromisso', descricao: 'Cuidado na análise e na condução de cada demanda.' },
]
</script>

<template>
  <section id="sobre" class="about-section" aria-labelledby="sobre-titulo">
    <div class="about-inner">
      <div class="about-intro">
        <div class="about-title">
          <p class="about-label"><span aria-hidden="true">01</span> Sobre o escritório</p>
          <h2 id="sobre-titulo">Uma atuação guiada por <em>escuta e responsabilidade.</em></h2>
        </div>

        <div class="about-copy">
          <span class="about-rule" aria-hidden="true"></span>
          <p>
            Na Juri Company, a orientação jurídica parte da compreensão de cada contexto. Escutar, organizar as informações e analisar as questões são passos centrais dessa abordagem.
          </p>
          <p>
            A comunicação busca tornar os caminhos jurídicos compreensíveis, com respeito ao sigilo profissional e atenção aos limites de cada situação.
          </p>
        </div>
      </div>

      <div class="values" aria-labelledby="valores-titulo">
        <h3 id="valores-titulo">Nossos valores</h3>
        <ul class="values-grid">
          <li v-for="(valor, index) in valores" :key="valor.nome" class="value">
            <span class="value-number" aria-hidden="true">0{{ index + 1 }}</span>
            <h4>{{ valor.nome }}</h4>
            <p>{{ valor.descricao }}</p>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about-section {
  padding: var(--section-space) var(--page-gutter);
  background: var(--color-surface);
}

.about-inner {
  max-width: var(--content-width);
  margin: 0 auto;
}

.about-intro {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: var(--section-gap);
  align-items: start;
}

.about-label {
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

.about-label span {
  padding-right: var(--space-3);
  border-right: 1px solid var(--color-accent);
}

h2 {
  max-width: 43rem;
  font-size: clamp(2.25rem, 4.3vw, 4.5rem);
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.04;
}

h2 em {
  color: var(--color-muted);
  font-weight: 500;
}

.about-copy {
  padding-top: var(--space-2);
  color: var(--color-muted);
  line-height: 1.75;
}

.about-rule {
  display: block;
  width: 3rem;
  height: 2px;
  margin-bottom: var(--space-4);
  background: var(--color-accent);
}

.about-copy p + p { margin-top: var(--space-3); }

.values {
  margin-top: var(--section-gap);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.values > h3 {
  margin-bottom: var(--space-4);
  font-size: clamp(1.75rem, 2.5vw, 2.25rem);
  font-weight: 500;
}

.values-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--content-gap);
  margin: 0;
  padding: 0;
  list-style: none;
}

.value {
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-accent);
}

.value-number {
  color: var(--color-accent-ink);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.1em;
}

.value h4 {
  margin: var(--space-2) 0;
  font-size: 1.65rem;
  font-weight: 600;
}

.value p {
  color: var(--color-muted);
  font-size: 0.9375rem;
  line-height: 1.65;
}

@media (max-width: 56rem) {
  .about-intro { gap: var(--content-gap); }
  .values-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 40rem) {
  .about-intro { grid-template-columns: 1fr; }
  .about-intro { gap: var(--space-3); }
  .about-copy { padding-top: 0; }
  .values-grid { gap: var(--space-4); }
  .value h4 { font-size: clamp(1.3rem, 5.5vw, 1.65rem); }
}
</style>
