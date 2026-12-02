<template>
  <header class="tab-header">
    <h1 class="t-title tab-header__title">{{ title }}</h1>
    <p v-if="subtitle" class="tab-header__subtitle">{{ subtitle }}</p>
  </header>
</template>

<script setup lang="ts">
// Encabezado púrpura de las pestañas principales (Disponibilidad, Destacados, Ayuda).
defineProps<{ title: string; subtitle?: string }>();
</script>

<style scoped>
.tab-header {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: var(--space-8);
  padding: calc(var(--space-32) + var(--safe-top)) var(--screen-gutter) var(--space-24);
  color: var(--color-on-action-primary);
  background: var(--color-action-primary);
}

.tab-header__title {
  color: var(--color-on-action-primary);
}

.tab-header__subtitle {
  margin: 0;
  font: var(--type-body-small);
}
</style>
