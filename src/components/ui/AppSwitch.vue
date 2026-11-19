<template>
  <div class="switch-row">
    <span class="switch-row__text">
      <span :id="labelId" class="switch-row__label">{{ label }}</span>
      <span v-if="description" :id="descriptionId" class="switch-row__description">{{ description }}</span>
    </span>
    <button
      class="switch"
      type="button"
      role="switch"
      :aria-checked="model"
      :aria-labelledby="labelId"
      :aria-describedby="description ? descriptionId : undefined"
      @click="model = !model"
    >
      <span class="switch__thumb" aria-hidden="true"></span>
    </button>
  </div>
</template>

<script setup lang="ts">
// Patrón "Preferencias / switch" (07 · Patrones): fila con etiqueta, descripción e interruptor.
import { useId } from 'vue';

defineProps<{ label: string; description?: string }>();

const model = defineModel<boolean>({ default: false });
const labelId = useId();
const descriptionId = `${labelId}-description`;
</script>

<style scoped>
.switch-row {
  display: flex;
  gap: var(--space-16);
  align-items: center;
  min-height: var(--size-control);
}

.switch-row__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
}

.switch-row__label {
  font: var(--type-label);
  color: var(--color-text);
}

.switch-row__description {
  font: var(--type-caption);
  color: var(--color-text-secondary);
}

.switch {
  position: relative;
  flex: none;
  width: 52px;
  height: 32px;
  padding: 0;
  cursor: pointer;
  background: var(--color-border-strong);
  border: 0;
  border-radius: var(--radius-pill);
  transition: background-color 0.2s ease;
}

.switch[aria-checked='true'] {
  background: var(--color-action-primary);
}

.switch__thumb {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 24px;
  height: 24px;
  background: var(--color-surface);
  border-radius: var(--radius-pill);
  transition: transform 0.2s ease;
}

.switch[aria-checked='true'] .switch__thumb {
  transform: translateX(20px);
}

@media (prefers-reduced-motion: reduce) {
  .switch,
  .switch__thumb {
    transition: none;
  }
}
</style>
