<template>
  <button class="search-trigger" type="button">
    <AppIcon name="search" :size="20" />
    ¿A dónde quieres ir?
  </button>
</template>

<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue';

// Se conserva por compatibilidad: el campo de búsqueda del sistema siempre lleva ícono.
defineProps<{ withIcon?: boolean }>();
</script>

<style scoped>
.search-trigger {
  display: flex;
  gap: var(--space-12);
  align-items: center;
  width: 100%;
  min-height: var(--size-control);
  padding: var(--space-12) var(--space-16);
  font: var(--type-body-small);
  color: var(--color-text-placeholder);
  text-align: left;
  cursor: pointer;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-control);
}

.search-trigger .app-icon {
  color: var(--color-text-secondary);
}

.search-trigger:active {
  background: var(--color-surface-subtle);
}
</style>
