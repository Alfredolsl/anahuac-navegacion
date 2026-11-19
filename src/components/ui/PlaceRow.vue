<template>
  <div class="place-row">
    <button class="place-row__main" type="button" @click="emit('select')">
      <span v-if="showIcon" class="place-row__icon">
        <slot name="icon"><PinIcon /></slot>
      </span>
      <span class="place-row__text">
        <span class="place-row__name">{{ name }}</span>
        <span class="place-row__detail">{{ detail }}</span>
      </span>
      <span v-if="distance" class="place-row__detail">{{ distance }}</span>
    </button>
    <div v-if="$slots.actions" class="place-row__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import PinIcon from '@/components/ui/PinIcon.vue';

/** `distance` ya viene formateada ("155 m"); sin ella no se muestra. */
withDefaults(defineProps<{ name: string; detail: string; distance?: string; showIcon?: boolean }>(), {
  distance: undefined,
  showIcon: true,
});

const emit = defineEmits<{ select: [] }>();
</script>

<style scoped>
.place-row {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  width: 100%;
  padding: 0 var(--space-8);
  border-bottom: 1px solid var(--color-border);
}

.place-row__main {
  display: flex;
  flex: 1;
  gap: var(--space-16);
  align-items: center;
  min-width: 0;
  padding: var(--space-20) 0;
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
  background: none;
  border: 0;
}

.place-row__actions {
  display: flex;
  flex: none;
  gap: var(--space-8);
  align-items: center;
}

.place-row:last-child {
  border-bottom: 0;
}

.place-row__icon {
  display: flex;
  flex: none;
  justify-content: center;
  width: 32px;
}

.place-row__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.place-row__name {
  font: var(--type-body-small-medium);
}

.place-row__detail {
  flex: none;
  font: var(--type-caption);
  color: var(--color-text-secondary);
}
</style>
