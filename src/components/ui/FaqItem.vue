<template>
  <div class="faq-item">
    <button
      class="faq-item__question"
      type="button"
      :aria-expanded="open"
      :aria-controls="panelId"
      @click="open = !open"
    >
      <span class="faq-item__label">{{ question }}</span>
      <AppIcon class="faq-item__chevron" :class="{ 'faq-item__chevron--open': open }" name="chevron-down" :size="20" />
    </button>
    <p v-show="open" :id="panelId" class="t-body faq-item__answer">{{ answer }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, useId } from 'vue';

import AppIcon from '@/components/ui/AppIcon.vue';

defineProps<{ question: string; answer: string }>();

const open = ref(false);
const panelId = useId();
</script>

<style scoped>
.faq-item {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
}

.faq-item:has(.faq-item__question:active) {
  background: var(--color-surface-subtle);
}

.faq-item__question {
  display: flex;
  gap: var(--space-12);
  align-items: center;
  width: 100%;
  min-height: var(--size-control);
  padding: var(--space-12) var(--space-16);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: var(--radius-control);
}

.faq-item__label {
  flex: 1;
  font: var(--type-label);
}

.faq-item__chevron {
  color: var(--color-text-secondary);
  transition: transform 0.2s ease;
}

.faq-item__chevron--open {
  transform: rotate(180deg);
}

.faq-item__answer {
  padding: 0 var(--space-16) var(--space-16);
  color: var(--color-text-secondary);
}

@media (prefers-reduced-motion: reduce) {
  .faq-item__chevron {
    transition: none;
  }
}
</style>
