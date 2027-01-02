<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <main id="conteudo" class="not-found" tabindex="-1">
    <h1>Página não encontrada</h1>
    <p>O endereço solicitado não está disponível.</p>
    <RouterLink class="button" :to="{ name: 'home' }">Voltar ao início</RouterLink>
  </main>
</template>

<style scoped>
.not-found {
  min-height: 50vh;
  padding: var(--section-space) var(--page-gutter);
  background: var(--color-surface);
}

.not-found p { margin: var(--space-4) 0 var(--space-6); }
</style>
