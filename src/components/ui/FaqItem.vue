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
      <span class="faq-item__chevron" :class="{ 'faq-item__chevron--open': open }" aria-hidden="true"></span>
    </button>
    <p v-show="open" :id="panelId" class="t-body faq-item__answer">{{ answer }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, useId } from 'vue';

defineProps<{ question: string; answer: string }>();

const open = ref(false);
const panelId = useId();
</script>

<style scoped>
.faq-item {
  border-bottom: 1px solid var(--color-border);
}

.faq-item:last-child {
  border-bottom: 0;
}

.faq-item__question {
  display: flex;
  gap: var(--space-10);
  align-items: center;
  width: 100%;
  padding: var(--space-24) var(--space-12);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
  background: none;
  border: 0;
}

.faq-item__label {
  flex: 1;
  font: var(--type-body-small-medium);
}

/* El SVG ya aporta 50 % de opacidad; sobre texto principal da el gris del wireframe. */
.faq-item__chevron {
  flex: none;
  width: 7px;
  height: 12px;
  background: var(--color-text);
  transition: transform 0.2s ease;
  -webkit-mask: url('@/assets/icons/chevron-right.svg') center / contain no-repeat;
  mask: url('@/assets/icons/chevron-right.svg') center / contain no-repeat;
}

.faq-item__chevron--open {
  transform: rotate(90deg);
}

.faq-item__answer {
  padding: 0 var(--space-12) var(--space-24);
}
</style>
