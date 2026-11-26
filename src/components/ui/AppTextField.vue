<template>
  <div class="field">
    <label class="field__label" :for="id">{{ label }}</label>
    <!-- Campo "Descripción" del sistema: mismo estilo, varias líneas. -->
    <textarea
      v-if="multiline"
      :id="id"
      v-model="model"
      class="field__input field__input--multiline"
      :class="{ 'field__input--invalid': error }"
      :placeholder="placeholder"
      :rows="rows"
      :maxlength="maxlength"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error || helper ? messageId : undefined"
    ></textarea>
    <div v-else class="field__control">
      <input
        :id="id"
        v-model="model"
        class="field__input"
        :class="{ 'field__input--invalid': error, 'field__input--with-toggle': isPassword }"
        :type="isPassword && revealed ? 'text' : type"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :inputmode="inputmode"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error || helper ? messageId : undefined"
      />
      <!-- Mostrar u ocultar contraseña: el ojo cerrado indica que está oculta; abierto, que se ve. -->
      <button
        v-if="isPassword"
        class="field__toggle"
        type="button"
        :aria-label="revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        :aria-pressed="revealed"
        :aria-controls="id"
        @mousedown.prevent
        @click="revealed = !revealed"
      >
        <AppIcon :name="revealed ? 'eye' : 'eye-off'" :size="20" />
      </button>
    </div>
    <p v-if="error" :id="messageId" class="field__message field__message--error" role="alert">{{ error }}</p>
    <p v-else-if="helper" :id="messageId" class="field__message">{{ helper }}</p>
    <slot name="after" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue';

import AppIcon from '@/components/ui/AppIcon.vue';

const props = withDefaults(
  defineProps<{
    label: string;
    type?: 'text' | 'email' | 'password';
    placeholder?: string;
    helper?: string;
    error?: string;
    autocomplete?: string;
    inputmode?: 'text' | 'email' | 'numeric';
    multiline?: boolean;
    rows?: number;
    maxlength?: number;
  }>(),
  {
    type: 'text',
    placeholder: undefined,
    helper: undefined,
    error: undefined,
    autocomplete: undefined,
    inputmode: undefined,
    multiline: false,
    rows: 4,
    maxlength: undefined,
  },
);

const model = defineModel<string>({ default: '' });
const id = useId();
const messageId = `${id}-message`;

const isPassword = computed(() => props.type === 'password');
/** Si la contraseña se muestra en claro. Empieza oculta. */
const revealed = ref(false);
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

.field__control {
  position: relative;
}

/* Deja espacio al botón del ojo para que el texto no quede debajo. */
.field__input--with-toggle {
  padding-right: var(--size-control);
}

/* Edge agrega su propio botón para ver la contraseña; se oculta para no duplicarlo. */
.field__input::-ms-reveal,
.field__input::-ms-clear {
  display: none;
}

.field__toggle {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--size-control);
  height: 100%;
  padding: 0;
  color: var(--color-text-secondary);
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: 0 var(--radius-control) var(--radius-control) 0;
}

.field__toggle:active {
  color: var(--color-text);
}

.field__input--multiline {
  resize: vertical;
  font-family: inherit;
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
