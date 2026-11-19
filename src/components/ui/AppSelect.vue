<template>
  <div class="select">
    <label class="select__label" :for="id">{{ label }}</label>
    <div class="select__control">
      <select :id="id" v-model="model" class="select__input" :class="{ 'select__input--empty': !model }">
        <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
        <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
      </select>
      <AppIcon class="select__chevron" name="chevron-down" :size="20" />
    </div>
  </div>
</template>

<script setup lang="ts">
// Selector del sistema (06 · Controles): select nativo con estilo de campo y chevron.
import { useId } from 'vue';

import AppIcon from '@/components/ui/AppIcon.vue';

defineProps<{ label: string; options: { value: string; label: string }[]; placeholder?: string }>();

const model = defineModel<string>({ default: '' });
const id = useId();
</script>

<style scoped>
.select {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  min-width: 0;
}

.select__label {
  font: var(--type-label);
  color: var(--color-text);
}

.select__control {
  position: relative;
}

.select__input {
  width: 100%;
  min-height: var(--size-control);
  padding: var(--space-12) var(--space-40) var(--space-12) var(--space-16);
  font: var(--type-body-small);
  color: var(--color-text);
  text-overflow: ellipsis;
  cursor: pointer;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-control);
  appearance: none;
}

.select__input--empty {
  color: var(--color-text-placeholder);
}

.select__input:focus-visible {
  border-color: var(--color-focus);
  outline: 1px solid var(--color-focus);
  outline-offset: 0;
}

.select__chevron {
  position: absolute;
  top: 50%;
  right: var(--space-12);
  color: var(--color-text-secondary);
  pointer-events: none;
  transform: translateY(-50%);
}
</style>
