<template>
  <PermissionLayout title="Activa tu ubicación">
    <template #description>
      Usamos tu ubicación para mostrarte en el mapa, encontrar lugares cercanos y guiarte por el campus.
    </template>
    <AppButton @click="activate">Activar ubicación</AppButton>
    <AppButton variant="secondary" @click="finish">Ahora no</AppButton>
  </PermissionLayout>
</template>

<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue';
import { useLocationStore } from '@/stores/location';
import PermissionLayout from '@/views/entry/PermissionLayout.vue';
import { useLocationFlow } from '@/views/entry/useLocationFlow';

const location = useLocationStore();
const { finish, showDenied } = useLocationFlow();

async function activate(): Promise<void> {
  const permission = await location.requestAccess();
  if (permission === 'granted') {
    await finish();
  } else {
    showDenied();
  }
}
</script>
