<template>
  <article class="space-card" :class="`space-card--${availability.status}`">
    <button class="space-card__main" type="button" @click="emit('select')">
      <span class="space-card__name">{{ name }}</span>
      <span class="space-card__location">{{ location }}</span>
      <span v-if="availability.status === 'available'" class="space-card__status">
        {{ status.label }}<template v-if="status.detail"> · {{ status.detail.toLowerCase() }}</template>
      </span>
    </button>

    <div v-if="availability.status === 'available'" class="space-card__action">
      <AppButton size="sm" :aria-label="`Agendar ${name}`" @click="emit('book')">Agendar</AppButton>
    </div>
    <div v-else class="space-card__busy">
      <span class="space-card__status">{{ status.label }}</span>
      <span class="space-card__until">{{ status.detail }}</span>
    </div>
  </article>
</template>

<script setup lang="ts">
// Patrón "Campus/Space card" (07 · Patrones): disponible con acción, ocupado con hora de liberación.
import { computed } from 'vue';

import AppButton from '@/components/ui/AppButton.vue';
import { describeAvailability } from '@/services/availability.service';
import type { Availability } from '@/types/domain';

const props = defineProps<{ name: string; location: string; availability: Availability }>();
const emit = defineEmits<{ select: []; book: [] }>();

const status = computed(() => describeAvailability(props.availability));
</script>

<style scoped>
.space-card {
  display: flex;
  gap: var(--space-12);
  align-items: center;
  padding: var(--space-16);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.space-card:has(.space-card__main:active) {
  background: var(--color-surface-subtle);
}

.space-card__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  padding: 0;
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
  background: none;
  border: 0;
}

.space-card__name {
  font: var(--type-label);
}

.space-card__location,
.space-card__until {
  font: var(--type-caption);
  color: var(--color-text-secondary);
}

.space-card__status {
  font: var(--type-caption-medium);
}

.space-card--available .space-card__status {
  color: var(--color-status-available);
}

.space-card--occupied .space-card__status {
  color: var(--color-status-occupied);
}

.space-card__action {
  flex: none;
  width: 96px;
}

.space-card__busy {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: var(--space-4);
  align-items: flex-start;
  min-width: 96px;
}
</style>
