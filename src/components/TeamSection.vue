<script setup>
// Substituir apenas por informações e fotografias reais autorizadas pelo escritório.
const profissionais = [
  {
    id: 'perfil-provisorio',
    nome: 'Nome do profissional',
    cargo: 'Cargo a informar',
    descricao: 'Descrição profissional a inserir após a confirmação das informações pelo escritório.',
    foto: null,
    registroOab: null,
  },
]
</script>

<template>
  <section id="equipe" class="team-section" aria-labelledby="equipe-titulo">
    <div class="team-inner">
      <div class="team-heading">
        <p class="team-label"><span aria-hidden="true">03</span> O escritório</p>
        <h2 id="equipe-titulo">Nossa <em>equipe.</em></h2>
        <p class="team-intro">
          Conheça os profissionais do escritório e suas apresentações institucionais.
        </p>
      </div>

      <p class="team-note">
        Perfil provisório. Nome, cargo, registro profissional, descrição e fotografia dependem de confirmação.
      </p>

      <ul class="team-grid">
        <li v-for="profissional in profissionais" :key="profissional.id" class="profile-card">
          <div class="portrait">
            <img
              v-if="profissional.foto"
              :src="profissional.foto"
              :alt="`Fotografia de ${profissional.nome}`"
              loading="lazy"
            />
            <div v-else class="portrait-placeholder">
              <span class="placeholder-frame" aria-hidden="true"></span>
              <span>Fotografia a inserir</span>
            </div>
          </div>
          <div class="profile-content">
            <p class="profile-role">{{ profissional.cargo }}</p>
            <h3>{{ profissional.nome }}</h3>
            <p v-if="profissional.registroOab" class="profile-role">{{ profissional.registroOab }}</p>
            <span class="profile-rule" aria-hidden="true"></span>
            <p class="profile-description">{{ profissional.descricao }}</p>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.team-section {
  padding: var(--section-space) var(--page-gutter);
  background: var(--color-surface);
}

.team-inner {
  max-width: var(--content-width);
  margin: 0 auto;
}

.team-heading { max-width: 44rem; }

.team-label {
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

.team-label span {
  padding-right: var(--space-3);
  border-right: 1px solid var(--color-accent);
}

h2 {
  font-size: clamp(2.5rem, 5vw, 5rem);
  font-weight: 500;
  letter-spacing: -0.035em;
}

h2 em { color: var(--color-muted); }

.team-intro {
  margin-top: var(--space-3);
  color: var(--color-muted);
  line-height: 1.6;
}

.team-note {
  margin-top: var(--space-4);
  padding-left: var(--space-4);
  border-left: 2px solid var(--color-accent);
  color: var(--color-muted);
  font-size: 0.875rem;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 29rem), 1fr));
  gap: var(--content-gap);
  margin: var(--space-4) 0 0;
  padding: 0;
  list-style: none;
}

.profile-card {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid var(--color-border);
  background: var(--color-white);
}

.profile-card:only-child { max-width: 54rem; }

.portrait {
  position: relative;
  min-height: 13.5rem;
  overflow: hidden;
  background: var(--color-sage);
}

.portrait img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.portrait-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  color: var(--color-muted);
  background: repeating-radial-gradient(ellipse at 50% 100%, transparent 0 18px, rgb(72 98 81 / 12%) 19px 20px, transparent 21px 30px);
}

.placeholder-frame {
  width: 3rem;
  height: 4rem;
  border: 1px solid var(--color-accent-ink);
  border-radius: 50% 50% 0 0;
}

.portrait-placeholder span { font-size: 0.8rem; }

.profile-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: var(--card-padding);
}

.profile-role {
  color: var(--color-accent-ink);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

h3 {
  margin-top: var(--space-2);
  font-size: clamp(1.75rem, 3vw, 2.75rem);
  font-weight: 500;
}

.profile-rule {
  width: 2.5rem;
  height: 1px;
  margin: var(--space-3) 0;
  background: var(--color-accent);
}

.profile-description {
  color: var(--color-muted);
  line-height: 1.65;
}

@media (max-width: 40rem) {
  .profile-card { grid-template-columns: 1fr; }
  .portrait { min-height: 0; aspect-ratio: 1.55; }
}
</style>
