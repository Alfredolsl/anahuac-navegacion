<template>
  <button
    class="app-button"
    :class="[`app-button--${variant}`, { 'app-button--sm': size === 'sm' }]"
    :type="type"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'tertiary';
    size?: 'md' | 'sm';
    type?: 'button' | 'submit';
    disabled?: boolean;
  }>(),
  { variant: 'primary', size: 'md', type: 'button', disabled: false },
);
</script>

<style scoped>
.app-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: var(--space-16);
  font: var(--type-button);
  cursor: pointer;
  border: 0;
  border-radius: var(--radius-none);
}

.app-button--primary {
  color: var(--color-on-action-primary);
  background: var(--color-action-primary);
}

.app-button--primary:active:not(:disabled) {
  background: var(--color-action-primary-pressed);
}

.app-button--secondary {
  color: var(--color-action-secondary);
  background: transparent;
  border: 2px solid var(--color-action-secondary);
}

.app-button--secondary:active:not(:disabled) {
  background: var(--color-action-secondary-pressed);
}

.app-button--tertiary {
  color: var(--color-text);
  background: var(--color-action-tertiary);
}

.app-button--tertiary:active:not(:disabled) {
  background: var(--color-action-tertiary-pressed);
}

.app-button--sm {
  padding: var(--space-8);
  font: var(--type-caption-medium);
  border-width: 1px;
}

.app-button:disabled {
  color: var(--color-on-action-disabled);
  cursor: not-allowed;
  background: var(--color-action-disabled);
  border-color: transparent;
}
</style>
