<template>
  <AuthLayout title="Iniciar sesión" submit-label="Entrar" @submit="submit">
    <AppTextField
      v-model="email"
      label="Correo institucional"
      type="email"
      inputmode="email"
      autocomplete="username"
      placeholder="natalia@anahuac.mx"
      :error="emailError"
    />
    <AppTextField
      v-model="password"
      label="Contraseña"
      type="password"
      autocomplete="current-password"
      placeholder="Mínimo 8 caracteres"
      :error="passwordError"
    >
      <template #after>
        <button class="t-caption text-link forgot" type="button" @click="showForgotNotice">
          ¿Olvidaste tu contraseña?
        </button>
      </template>
    </AppTextField>

    <template #switch>
      ¿No tienes cuenta?
      <button class="text-link" type="button" @click="ionRouter.replace('/registro')">Regístrate</button>
    </template>
  </AuthLayout>
</template>

<script setup lang="ts">
import { toastController, useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';

import AppTextField from '@/components/ui/AppTextField.vue';
import { login } from '@/services/auth.service';
import { useSessionStore } from '@/stores/session';
import { validateInstitutionalEmail, validatePassword } from '@/utils/validators';
import AuthLayout from '@/views/entry/AuthLayout.vue';

const session = useSessionStore();
const ionRouter = useIonRouter();

const email = ref('');
const password = ref('');
const submitted = ref(false);

const emailError = computed(() => (submitted.value ? validateInstitutionalEmail(email.value) : ''));
const passwordError = computed(() => (submitted.value ? validatePassword(password.value) : ''));

async function submit(): Promise<void> {
  submitted.value = true;
  if (emailError.value || passwordError.value) return;
  await session.signIn(await login(email.value));
  ionRouter.replace('/permiso-ubicacion');
}

async function showForgotNotice(): Promise<void> {
  const toast = await toastController.create({
    message: 'La recuperación de contraseña aún no está disponible.',
    duration: 2500,
    position: 'bottom',
  });
  await toast.present();
}
</script>

<style scoped>
.forgot {
  align-self: flex-end;
}
</style>
