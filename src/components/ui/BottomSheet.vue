<template>
  <ion-modal
    class="bottom-sheet"
    :is-open="open"
    :breakpoints="breakpoints"
    :initial-breakpoint="initialBreakpoint"
    :backdrop-breakpoint="backdropBreakpoint"
    handle
    @did-dismiss="emit('close')"
  >
    <ion-content>
      <div class="bottom-sheet__body">
        <h2 v-if="title" class="t-title">{{ title }}</h2>
        <slot />
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { IonContent, IonModal } from '@ionic/vue';

withDefaults(
  defineProps<{
    open: boolean;
    title?: string;
    breakpoints?: number[];
    initialBreakpoint?: number;
    backdropBreakpoint?: number;
  }>(),
  { title: undefined, breakpoints: () => [0, 0.7, 1], initialBreakpoint: 0.7, backdropBreakpoint: 1 },
);

const emit = defineEmits<{ close: [] }>();
</script>

<style scoped>
.bottom-sheet {
  --border-radius: var(--radius-sheet) var(--radius-sheet) 0 0;
  --background: var(--color-surface);
}

.bottom-sheet::part(handle) {
  top: var(--space-12);
  width: var(--size-sheet-handle-width);
  height: var(--size-sheet-handle-height);
  background: var(--color-border);
  border-radius: var(--radius-pill);
}

.bottom-sheet__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  padding: calc(var(--space-12) + var(--size-sheet-handle-height) + var(--space-24)) var(--screen-gutter)
    calc(var(--space-24) + var(--safe-bottom));
}
</style>
