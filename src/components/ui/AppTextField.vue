<template>
  <div class="field">
    <label class="field__label" :for="id">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      class="field__input"
      :class="{ 'field__input--invalid': error }"
      :type="type"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :inputmode="inputmode"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error || helper ? messageId : undefined"
    />
    <p v-if="error" :id="messageId" class="field__message field__message--error" role="alert">{{ error }}</p>
    <p v-else-if="helper" :id="messageId" class="field__message">{{ helper }}</p>
    <slot name="after" />
  </div>
</template>

<script setup lang="ts">
import { useId } from 'vue';

withDefaults(
  defineProps<{
    label: string;
    type?: 'text' | 'email' | 'password';
    placeholder?: string;
    helper?: string;
    error?: string;
    autocomplete?: string;
    inputmode?: 'text' | 'email';
  }>(),
  {
    type: 'text',
    placeholder: undefined,
    helper: undefined,
    error: undefined,
    autocomplete: undefined,
    inputmode: undefined,
  },
);

const model = defineModel<string>({ default: '' });
const id = useId();
const messageId = `${id}-message`;
</script>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  width: 100%;
}

.field__label {
  font: var(--type-label);
  color: var(--color-text);
}

.field__input {
  width: 100%;
  min-height: var(--size-control);
  padding: var(--space-12) var(--space-16);
  font: var(--type-body-small);
  color: var(--color-text);
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-control);
}

.field__input::placeholder {
  color: var(--color-text-placeholder);
  opacity: 1;
}

/* Enfocado: borde púrpura de 2 px en lugar del contorno global. */
.field__input:focus-visible {
  border-color: var(--color-focus);
  outline: 1px solid var(--color-focus);
  outline-offset: 0;
}

.field__input--invalid,
.field__input--invalid:focus-visible {
  border-color: var(--color-status-error);
  outline: 1px solid var(--color-status-error);
  outline-offset: 0;
}

.field__message {
  margin: 0;
  font: var(--type-caption);
  color: var(--color-text-secondary);
}

.field__message--error {
  color: var(--color-status-error);
}
</style>
