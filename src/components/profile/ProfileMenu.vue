<template>
  <ion-menu
    :menu-id="PROFILE_MENU_ID"
    content-id="main-content"
    side="start"
    type="overlay"
    :swipe-gesture="false"
    class="profile-menu"
    aria-label="Menú de perfil"
  >
    <ion-content>
      <div class="profile">
        <div class="profile__header">
          <h1 class="t-title">Perfil</h1>
          <button class="profile__close" type="button" aria-label="Cerrar menú" @click="close">
            <AppIcon name="x" />
          </button>
        </div>

        <div class="profile__user">
          <ProfileAvatar :name="session.user?.name" />
          <div class="profile__identity">
            <p class="profile__name">{{ session.user?.name }}</p>
            <p class="t-caption">{{ session.user?.email }}</p>
          </div>
        </div>

        <nav class="profile__menu" aria-label="Opciones de perfil">
          <SettingsRow icon="bell" @click="go('/alertas')">Alertas de clases</SettingsRow>
          <SettingsRow icon="calendar-check" @click="go('/reservas')">Mis reservas</SettingsRow>
          <SettingsRow icon="info" @click="go('/repaso-onboarding')">Ver onboarding</SettingsRow>
          <SettingsRow icon="locate-fixed" @click="openLocationStatus">Estado de ubicación</SettingsRow>
          <SettingsRow icon="building" @click="go('/edificios')">Edificio y pisos</SettingsRow>
          <SettingsRow icon="map-pin" @click="go('/cerca')">Lugares cerca de mí</SettingsRow>
          <SettingsRow icon="triangle-alert" @click="go('/reportar')">Reportar un error</SettingsRow>
        </nav>

        <AppButton class="profile__sign-out" @click="signOut">Cerrar sesión</AppButton>
      </div>
    </ion-content>
  </ion-menu>
</template>

<script setup lang="ts">
// Menú lateral de perfil (estilo Waze): se abre con el botón de hamburguesa del mapa principal.
import { IonContent, IonMenu, menuController, toastController, useIonRouter } from '@ionic/vue';

import ProfileAvatar from '@/components/profile/ProfileAvatar.vue';
import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import SettingsRow from '@/components/ui/SettingsRow.vue';
import { PROFILE_MENU_ID } from '@/components/profile/profileMenu';
import { useLocationStore } from '@/stores/location';
import { useSessionStore } from '@/stores/session';

const session = useSessionStore();
const location = useLocationStore();
const ionRouter = useIonRouter();

function close(): Promise<boolean> {
  return menuController.close(PROFILE_MENU_ID);
}

/** Cierra el menú antes de navegar, para que al regresar se vea el mapa. */
async function go(path: string): Promise<void> {
  await close();
  ionRouter.push(path);
}

async function openLocationStatus(): Promise<void> {
  const permission = await location.refresh();
  if (permission === 'denied') {
    await go('/ubicacion/denegado');
  } else if (permission === 'prompt') {
    await go('/ubicacion/activar');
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
  await close();
  await session.signOut();
  ionRouter.replace('/login');
}
</script>

<style scoped>
.profile-menu {
  --width: min(340px, 86vw);
  --background: var(--color-surface-muted);
}

.profile {
  display: flex;
  flex-direction: column;
  gap: var(--space-32);
  min-height: 100%;
  padding: calc(var(--space-24) + var(--safe-top)) var(--space-20) calc(var(--space-24) + var(--safe-bottom));
}

.profile__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.profile__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--size-control);
  height: var(--size-control);
  margin-right: calc(-1 * var(--space-12));
  padding: 0;
  color: var(--color-text-secondary);
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: var(--radius-pill);
}

.profile__close:active {
  background: var(--color-surface-subtle);
}

.profile__user {
  display: flex;
  gap: var(--space-16);
  align-items: center;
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

.profile__menu {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.profile__sign-out {
  margin-top: auto;
}
</style>
