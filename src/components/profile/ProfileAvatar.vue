<template>
  <div class="avatar">
    <button
      class="avatar__button"
      type="button"
      :aria-label="avatar.photo ? 'Cambiar foto de perfil' : 'Agregar foto de perfil'"
      @click="openOptions"
    >
      <img v-if="avatar.photo" class="avatar__photo" :src="avatar.photo" alt="" />
      <span v-else class="avatar__initials" aria-hidden="true">{{ initials(name) }}</span>
      <span class="avatar__badge" aria-hidden="true">
        <AppIcon name="camera" :size="16" />
      </span>
    </button>

    <!-- Selectores del sistema: con `capture` el teléfono abre la cámara frontal; sin él, la galería. -->
    <input ref="cameraInput" class="avatar__file" type="file" accept="image/*" capture="user" @change="pick" />
    <input ref="galleryInput" class="avatar__file" type="file" accept="image/*" @change="pick" />
  </div>
</template>

<script setup lang="ts">
// Foto de perfil del menú: tocarla ofrece tomar una foto, elegirla de la galería o quitarla.
import { actionSheetController, toastController } from '@ionic/vue';
import { ref } from 'vue';

import AppIcon from '@/components/ui/AppIcon.vue';
import { AvatarError, avatarErrorMessage, initials } from '@/services/avatar.service';
import { useAvatarStore } from '@/stores/avatar';

defineProps<{ name?: string }>();

const avatar = useAvatarStore();
const cameraInput = ref<HTMLInputElement>();
const galleryInput = ref<HTMLInputElement>();

async function notify(message: string): Promise<void> {
  const toast = await toastController.create({ message, duration: 3000, position: 'top' });
  await toast.present();
}

async function openOptions(): Promise<void> {
  const sheet = await actionSheetController.create({
    header: 'Foto de perfil',
    cssClass: 'avatar-sheet',
    buttons: [
      { text: 'Tomar foto', handler: () => cameraInput.value?.click() },
      { text: 'Elegir de la galería', handler: () => galleryInput.value?.click() },
      ...(avatar.photo ? [{ text: 'Quitar foto', role: 'destructive', handler: () => void removePhoto() }] : []),
      { text: 'Cancelar', role: 'cancel' },
    ],
  });
  await sheet.present();
}

async function pick(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    await avatar.set(file);
    await notify('Foto de perfil actualizada.');
  } catch (error) {
    if (!(error instanceof AvatarError)) throw error;
    await notify(avatarErrorMessage(error));
  }
}

async function removePhoto(): Promise<void> {
  await avatar.clear();
  await notify('Quitaste tu foto de perfil.');
}
</script>

<style scoped>
.avatar {
  flex: none;
}

.avatar__button {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  padding: 0;
  cursor: pointer;
  background: var(--color-surface-placeholder);
  border: 0;
  border-radius: var(--radius-pill);
}

.avatar__photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-pill);
}

.avatar__initials {
  font: var(--type-h5);
  color: var(--color-text-link);
}

/* Señal de que se puede cambiar: cámara en un círculo púrpura abajo a la derecha. */
.avatar__badge {
  position: absolute;
  right: -2px;
  bottom: -2px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  color: var(--color-on-action-primary);
  background: var(--color-action-primary);
  border: 2px solid var(--color-surface-muted);
  border-radius: var(--radius-pill);
}

.avatar__file {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
