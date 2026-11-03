<template>
  <PermissionLayout title="Permiso denegado">
    <template #description>
      La navegación de tiempo real necesita acceso a tu ubicación. Puedes cambiarlo en la configuración.
    </template>
    <AppButton @click="openSettings">Ir a configuración</AppButton>
    <AppButton variant="secondary" @click="finish">Ahora no</AppButton>
  </PermissionLayout>
</template>

<script setup lang="ts">
import { toastController } from '@ionic/vue';
import { onBeforeUnmount, onMounted } from 'vue';

import AppButton from '@/components/ui/AppButton.vue';
import { canOpenSystemSettings, openLocationSettings } from '@/services/location.service';
import { useLocationStore } from '@/stores/location';
import PermissionLayout from '@/views/entry/PermissionLayout.vue';
import { useLocationFlow } from '@/views/entry/useLocationFlow';

const location = useLocationStore();
const { finish } = useLocationFlow();

async function openSettings(): Promise<void> {
  if (canOpenSystemSettings()) {
    await openLocationSettings();
    return;
  }
  const toast = await toastController.create({
    message: 'Permite la ubicación desde el icono junto a la dirección del navegador.',
    duration: 3500,
    position: 'bottom',
  });
  await toast.present();
}

/** Al volver de ajustes, continúa si el permiso ya se concedió. */
async function recheckPermission(): Promise<void> {
  if (document.visibilityState !== 'visible') return;
  if ((await location.refresh()) === 'granted') await finish();
}

onMounted(() => {
  document.addEventListener('visibilitychange', recheckPermission);
  window.addEventListener('focus', recheckPermission);
});

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', recheckPermission);
  window.removeEventListener('focus', recheckPermission);
});
</script>
