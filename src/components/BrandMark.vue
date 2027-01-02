<script setup>
defineProps({ compact: { type: Boolean, default: false } })
</script>

<template>
  <span class="brand-mark" :class="{ 'brand-mark--compact': compact }" aria-hidden="true">
    <svg class="brand-symbol" viewBox="0 0 44 48" fill="none" focusable="false">
      <path d="M4 43V17L22 5l18 12v26M11 43V21l11-7 11 7v22M18 43V26l4-3 4 3v17" />
    </svg>
    <span class="brand-type">
      <span class="brand-name">{{ compact ? 'Juri Company' : 'JURI COMPANY' }}</span>
      <span v-if="!compact" class="brand-caption">Advocacia</span>
    </span>
  </span>
</template>

<style scoped>
.brand-mark {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  color: var(--color-on-dark);
}
.brand-symbol {
  width: 2.65rem;
  height: 2.9rem;
  flex: none;
  stroke: var(--color-sage-light);
  stroke-width: 1.7;
  stroke-linecap: square;
  stroke-linejoin: round;
}
.brand-type { display: grid; gap: 0.12rem; }
.brand-mark--compact .brand-type { display: flex; align-items: center; }
.brand-mark--compact .brand-name { line-height: 1.05; }
.brand-name {
  font-family: var(--font-heading);
  font-size: clamp(1.5rem, 2vw, 2rem);
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.015em;
  white-space: nowrap;
}
.brand-caption {
  color: var(--color-sage-light);
  font-family: var(--font-body);
  font-size: 0.58rem;
  font-weight: 600;
  letter-spacing: 0.23em;
  line-height: 1.3;
  text-transform: uppercase;
}
@media (max-width: 40rem) {
  .brand-symbol { width: 2.25rem; height: 2.45rem; }
  .brand-mark { gap: 0.5rem; }
}
</style>
