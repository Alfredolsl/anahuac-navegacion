<template>
  <ion-page>
    <ion-content>
      <div class="screen profile">
        <h1 class="t-title">Perfil</h1>

        <div class="profile__user">
          <div class="profile__avatar" aria-hidden="true"></div>
          <div class="profile__identity">
            <p class="profile__name">{{ session.user?.name }}</p>
            <p class="t-caption">{{ session.user?.email }}</p>
          </div>
        </div>

        <nav class="profile__menu" aria-label="Opciones de perfil">
          <SettingsRow icon="bell" @click="ionRouter.push('/alertas')">Alertas de clases</SettingsRow>
          <SettingsRow icon="info" @click="ionRouter.push('/repaso-onboarding')">Ver onboarding</SettingsRow>
          <SettingsRow icon="locate-fixed" @click="openLocationStatus">Estado de ubicación</SettingsRow>
          <SettingsRow icon="building" @click="ionRouter.push('/edificios')">Edificio y pisos</SettingsRow>
          <SettingsRow icon="map-pin" @click="ionRouter.push('/cerca')">Lugares cerca de mí</SettingsRow>
          <SettingsRow icon="triangle-alert" @click="ionRouter.push('/reportar')">Reportar un error</SettingsRow>
        </nav>

        <AppButton variant="secondary" @click="signOut">Cerrar sesión</AppButton>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, toastController, useIonRouter } from '@ionic/vue';

import AppButton from '@/components/ui/AppButton.vue';
import SettingsRow from '@/components/ui/SettingsRow.vue';
import { useLocationStore } from '@/stores/location';
import { useSessionStore } from '@/stores/session';

const session = useSessionStore();
const location = useLocationStore();
const ionRouter = useIonRouter();

async function openLocationStatus(): Promise<void> {
  const permission = await location.refresh();
  if (permission === 'denied') {
    ionRouter.push('/ubicacion/denegado');
  } else if (permission === 'prompt') {
    ionRouter.push('/ubicacion/activar');
  } else {
    const toast = await toastController.create({
      message: 'Tu ubicación está activa.',
      duration: 2500,
      position: 'top',
    });
    await toast.present();
  }
}

async function signOut(): Promise<void> {
  await session.signOut();
  ionRouter.replace('/login');
}
</script>

<style scoped>
.profile {
  gap: var(--space-32);
}

.profile__user {
  display: flex;
  gap: var(--space-16);
  align-items: center;
}

.profile__avatar {
  flex: none;
  width: 64px;
  height: 64px;
  background: var(--color-surface-placeholder);
  border-radius: var(--radius-pill);
}

.profile__menu {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.profile__identity {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  overflow-wrap: anywhere;
}

.profile__name {
  margin: 0;
  font: var(--type-body-medium);
  color: var(--color-text);
}
</style>
