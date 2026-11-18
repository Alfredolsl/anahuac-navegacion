<template>
  <div class="strength">
    <p :id="labelId" class="strength__label" aria-live="polite">
      Seguridad de la contraseña: {{ strength }}% <span class="strength__level">({{ level.label }})</span>
    </p>
    <div
      class="strength__track"
      role="progressbar"
      :aria-labelledby="labelId"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="strength"
    >
      <div class="strength__bar" :class="`strength__bar--${level.id}`" :style="{ width: `${strength}%` }"></div>
    </div>
    <ul class="strength__rules">
      <li
        v-for="rule in rules"
        :key="rule.id"
        class="strength__rule"
        :class="{ 'strength__rule--met': rule.met }"
        :data-rule="rule.id"
      >
        <svg class="strength__icon" viewBox="0 0 16 16" aria-hidden="true">
          <path v-if="rule.met" d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="2.2" />
          <circle v-else cx="8" cy="8" r="5" fill="none" stroke="currentColor" stroke-width="1.6" />
        </svg>
        <span>{{ rule.label }}</span>
        <span class="visually-hidden">{{ rule.met ? '(cumplido)' : '(pendiente)' }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';

import { getPasswordRules, getPasswordStrength } from '@/utils/validators';

const props = defineProps<{ password: string }>();

const labelId = `${useId()}-strength`;
const rules = computed(() => getPasswordRules(props.password));
const strength = computed(() => getPasswordStrength(props.password));
const level = computed(() => {
  if (strength.value === 100) return { id: 'strong', label: 'fuerte' };
  if (strength.value >= 50) return { id: 'medium', label: 'media' };
  return { id: 'weak', label: 'débil' };
});
</script>

<style scoped>
.strength {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.strength__label {
  margin: 0;
  font: var(--type-caption);
  color: var(--color-text);
}

.strength__level {
  color: var(--color-text-secondary);
}

.strength__track {
  height: 6px;
  background: var(--color-strength-track);
  border-radius: var(--radius-pill);
  overflow: hidden;
}

.strength__bar {
  height: 100%;
  transition:
    width 0.2s ease,
    background-color 0.2s ease;
}

.strength__bar--weak {
  background: var(--color-strength-weak);
}

.strength__bar--medium {
  background: var(--color-strength-medium);
}

.strength__bar--strong {
  background: var(--color-strength-strong);
}

.strength__rules {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.strength__rule {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  font: var(--type-caption);
  color: var(--color-text-secondary);
}

.strength__rule--met {
  font: var(--type-caption-medium);
  color: var(--color-text);
}

.strength__icon {
  flex: none;
  width: 16px;
  height: 16px;
  color: var(--color-rule-pending);
}

.strength__rule--met .strength__icon {
  color: var(--color-rule-met);
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .strength__bar {
    transition: none;
  }
}
</style>
