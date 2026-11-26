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
    variant?: 'primary' | 'secondary' | 'tertiary' | 'danger';
    size?: 'md' | 'sm';
    type?: 'button' | 'submit';
    disabled?: boolean;
  }>(),
  { variant: 'primary', size: 'md', type: 'button', disabled: false },
);
</script>

<style scoped>
/* Primario · secundario (con borde) · texto. En móvil: default y pressed; hover para puntero. */
.app-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: var(--size-control);
  padding: var(--space-12) var(--space-16);
  font: var(--type-button);
  cursor: pointer;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
}

.app-button--primary {
  color: var(--color-on-action-primary);
  background: var(--color-action-primary);
}

.app-button--secondary {
  color: var(--color-action-secondary);
  background: var(--color-surface);
  border-color: var(--color-action-secondary-border);
}

/* Destructivo ("Campus Reserva/Botón destructivo"): solo para acciones que no se deshacen. */
.app-button--danger {
  color: var(--color-on-action-primary);
  background: var(--color-status-error);
}

.app-button--danger:active:not(:disabled) {
  filter: brightness(0.9);
}

.app-button--tertiary {
  color: var(--color-action-secondary);
  background: var(--color-action-tertiary);
}

@media (hover: hover) {
  .app-button--primary:hover:not(:disabled) {
    background: var(--color-action-primary-hover);
  }

  .app-button--secondary:hover:not(:disabled),
  .app-button--tertiary:hover:not(:disabled) {
    background: var(--color-action-secondary-pressed);
  }
}

.app-button--primary:active:not(:disabled) {
  background: var(--color-action-primary-pressed);
}

.app-button--secondary:active:not(:disabled),
.app-button--tertiary:active:not(:disabled) {
  background: var(--color-action-secondary-pressed);
  border-color: var(--color-action-primary);
}

.app-button--sm {
  min-height: 40px;
  padding: var(--space-8);
  font: var(--type-caption-medium);
}

.app-button:disabled {
  color: var(--color-on-action-disabled);
  cursor: not-allowed;
  background: var(--color-action-disabled);
  border-color: transparent;
}
</style>
