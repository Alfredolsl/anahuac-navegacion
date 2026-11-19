<template>
  <article class="class-card" :class="{ 'class-card--now': now }">
    <div class="class-card__text">
      <p class="class-card__title">{{ range }} · {{ course }}</p>
      <p class="class-card__place">{{ place }}</p>
      <p v-if="now" class="class-card__now">En curso</p>
    </div>
    <AppButton size="sm" :aria-label="`Ir al salón de ${course}`" @click="emit('go')">Ir al salón</AppButton>
  </article>
</template>

<script setup lang="ts">
// Patrón "Tarjeta de clase / próxima clase y acción de ruta" (07 · Patrones).
import AppButton from '@/components/ui/AppButton.vue';

defineProps<{ range: string; course: string; place: string; now?: boolean }>();
const emit = defineEmits<{ go: [] }>();
</script>

<style scoped>
.class-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
  padding: var(--space-16);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.class-card--now {
  border-color: var(--color-action-primary);
}

.class-card__text {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.class-card__title {
  margin: 0;
  font: var(--type-h6);
  color: var(--color-text);
}

.class-card__place {
  margin: 0;
  font: var(--type-caption);
  color: var(--color-text-secondary);
}

.class-card__now {
  margin: 0;
  font: var(--type-caption-medium);
  color: var(--color-text-link);
}
</style>
