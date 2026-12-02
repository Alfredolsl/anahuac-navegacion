<template>
  <ion-modal
    class="bottom-sheet"
    :class="{ 'bottom-sheet--fit': fit }"
    :is-open="open"
    :breakpoints="fit ? [0, 1] : breakpoints"
    :initial-breakpoint="fit ? 1 : initialBreakpoint"
    :backdrop-breakpoint="fit ? 0 : backdropBreakpoint"
    handle
    @did-dismiss="emit('close')"
  >
    <!-- Con `fit`, el panel mide lo que su contenido (y oscurece el fondo); sin él, usa los breakpoints. -->
    <div v-if="fit" class="ion-page bottom-sheet__page">
      <div class="bottom-sheet__body">
        <h2 v-if="title" class="t-title">{{ title }}</h2>
        <slot />
      </div>
    </div>
    <ion-content v-else>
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
    /** Alto ajustado al contenido, con el fondo oscurecido. */
    fit?: boolean;
  }>(),
  { title: undefined, fit: false, breakpoints: () => [0, 0.7, 1], initialBreakpoint: 0.7, backdropBreakpoint: 1 },
);

const emit = defineEmits<{ close: [] }>();
</script>

<style scoped>
.bottom-sheet {
  --border-radius: var(--radius-sheet) var(--radius-sheet) 0 0;
  --background: var(--color-surface);
}

.bottom-sheet--fit {
  --height: auto;
  --backdrop-opacity: 0.4;
}

.bottom-sheet__page {
  position: relative;
  display: block;
  contain: content;
  max-height: 90vh;
  overflow-y: auto;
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
