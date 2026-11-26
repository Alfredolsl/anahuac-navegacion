import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

import { loadAvatar, removeAvatar, saveAvatar, toAvatar } from '@/services/avatar.service';
import { useSessionStore } from '@/stores/session';

/** Foto de perfil de quien tiene la sesión abierta; cambia sola al cambiar de cuenta. */
export const useAvatarStore = defineStore('avatar', () => {
  const session = useSessionStore();
  const photo = ref<string | null>(null);

  watch(
    () => session.user?.email,
    async (email) => {
      photo.value = email ? await loadAvatar(email) : null;
    },
    { immediate: true },
  );

  async function set(file: File): Promise<void> {
    const email = session.user?.email;
    if (!email) return;
    const dataUrl = await toAvatar(file);
    await saveAvatar(email, dataUrl);
    photo.value = dataUrl;
  }

  async function clear(): Promise<void> {
    const email = session.user?.email;
    if (!email) return;
    await removeAvatar(email);
    photo.value = null;
  }

  return { photo, set, clear };
});
