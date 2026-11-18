<template>
  <button class="settings-row" type="button">
    <AppIcon v-if="icon" class="settings-row__icon" :name="icon" :size="20" />
    <span class="settings-row__label"><slot /></span>
    <AppIcon class="settings-row__chevron" name="chevron-right" :size="20" />
  </button>
</template>

<script setup lang="ts">
import AppIcon, { type IconName } from '@/components/ui/AppIcon.vue';

defineProps<{ icon?: IconName }>();
</script>

<style scoped>
.settings-row {
  display: flex;
  gap: var(--space-12);
  align-items: center;
  width: 100%;
  min-height: var(--size-control);
  padding: var(--space-12) var(--space-16);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
  background: var(--color-surface);
  border: 0;
  border-radius: var(--radius-control);
}

.settings-row:active {
  background: var(--color-surface-subtle);
}

.settings-row__icon {
  color: var(--color-text-secondary);
}

.settings-row__label {
  flex: 1;
  font: var(--type-label);
}

.settings-row__chevron {
  color: var(--color-text-secondary);
}
</style>
