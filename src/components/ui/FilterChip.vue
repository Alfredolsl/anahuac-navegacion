<template>
  <button class="chip" :class="{ 'chip--selected': selected }" type="button" :aria-pressed="selected">
    <slot />
  </button>
</template>

<script setup lang="ts">
defineProps<{ selected?: boolean }>();
</script>

<style scoped>
.chip {
  flex: none;
  padding: var(--space-8) var(--space-16);
  font: var(--type-body-small-medium);
  color: var(--color-text);
  white-space: nowrap;
  cursor: pointer;
  background: var(--color-surface);
  border: 1px solid var(--color-surface-selected);
  border-radius: var(--radius-none);
}

.chip--selected {
  color: var(--color-text-on-selected);
  background: var(--color-surface-selected);
}
</style>
