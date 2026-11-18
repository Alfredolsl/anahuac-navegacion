<template>
  <section class="card">
    <div v-if="eyebrow || title" class="card__header">
      <p v-if="eyebrow" class="card__eyebrow">{{ eyebrow }}</p>
      <p v-if="title" class="card__title">{{ title }}</p>
    </div>
    <slot />
  </section>
</template>

<script setup lang="ts">
defineProps<{ eyebrow?: string; title?: string }>();
</script>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  width: 100%;
  padding: var(--space-16);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.card__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.card__eyebrow {
  margin: 0;
  font: var(--type-caption);
  color: var(--color-text-secondary);
}

.card__title {
  margin: 0;
  font: var(--type-h6);
  color: var(--color-text);
}
</style>
