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
  min-height: 40px;
  padding: var(--space-8) var(--space-20);
  font: var(--type-label);
  color: var(--color-text);
  white-space: nowrap;
  cursor: pointer;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-pill);
}

.chip:active {
  background: var(--color-surface-subtle);
}

.chip--selected,
.chip--selected:active {
  color: var(--color-on-chip-selected);
  background: var(--color-chip-selected);
  border-color: var(--color-chip-selected);
}
</style>
