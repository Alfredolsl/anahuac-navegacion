<template>
  <AuthLayout
    title="Crear cuenta"
    subtitle="Regístrate para guardar rutas y lugares."
    submit-label="Crear cuenta"
    @submit="submit"
  >
    <AppTextField
      v-model="name"
      label="Nombre completo"
      autocomplete="name"
      placeholder="Ej. Natalia Limón"
      :error="nameError"
    />
    <AppTextField
      v-model="email"
      label="Correo institucional"
      type="email"
      inputmode="email"
      autocomplete="username"
      placeholder="natalia@anahuac.mx"
      helper="Usa tu correo institucional (@anahuac.mx)"
      :error="emailError"
    />
    <AppTextField
      v-model="password"
      label="Contraseña"
      type="password"
      autocomplete="new-password"
      placeholder="Crea una contraseña segura"
      :error="passwordError"
    >
      <template #after>
        <PasswordStrength :password="password" />
      </template>
    </AppTextField>
    <AppTextField
      v-model="confirmation"
      label="Confirmar contraseña"
      type="password"
      autocomplete="new-password"
      placeholder="Repite tu contraseña"
      :error="confirmationError"
    />

    <template #switch>
      ¿Ya tienes cuenta?
      <button class="text-link" type="button" @click="ionRouter.replace('/login')">Iniciar sesión</button>
    </template>
  </AuthLayout>
</template>

<script setup lang="ts">
import { useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';

import AppTextField from '@/components/ui/AppTextField.vue';
import PasswordStrength from '@/components/ui/PasswordStrength.vue';
import { register } from '@/services/auth.service';
import { useSessionStore } from '@/stores/session';
import {
  validateInstitutionalEmail,
  validateName,
  validateNewPassword,
  validatePasswordMatch,
} from '@/utils/validators';
import AuthLayout from '@/views/entry/AuthLayout.vue';

const session = useSessionStore();
const ionRouter = useIonRouter();

const name = ref('');
const email = ref('');
const password = ref('');
const confirmation = ref('');
const submitted = ref(false);

const nameError = computed(() => (submitted.value ? validateName(name.value) : ''));
const emailError = computed(() => (submitted.value ? validateInstitutionalEmail(email.value) : ''));
const passwordError = computed(() => (submitted.value ? validateNewPassword(password.value) : ''));
const confirmationError = computed(() =>
  submitted.value ? validatePasswordMatch(password.value, confirmation.value) : '',
);

async function submit(): Promise<void> {
  submitted.value = true;
  if (nameError.value || emailError.value || passwordError.value || confirmationError.value) return;
  await session.signIn(await register(name.value, email.value));
  ionRouter.replace('/permiso-ubicacion');
}
</script>
