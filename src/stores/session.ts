import { Preferences } from '@capacitor/preferences';
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { useTripStore } from '@/stores/trip';
import type { User } from '@/types/domain';

const STORAGE_KEY = 'anahuac.session';

export type EntryStep = 'onboarding' | 'auth' | 'permission' | 'done';

export function resolveEntryStep(state: {
  onboardingDone: boolean;
  user: User | null;
  locationAsked: boolean;
}): EntryStep {
  if (!state.onboardingDone) return 'onboarding';
  if (!state.user) return 'auth';
  return state.locationAsked ? 'done' : 'permission';
}

export const useSessionStore = defineStore('session', () => {
  const onboardingDone = ref(false);
  const locationAsked = ref(false);
  const user = ref<User | null>(null);
  let hydration: Promise<void> | null = null;

  const step = computed(() =>
    resolveEntryStep({
      onboardingDone: onboardingDone.value,
      user: user.value,
      locationAsked: locationAsked.value,
    }),
  );

  async function read(): Promise<void> {
    const { value } = await Preferences.get({ key: STORAGE_KEY });
    if (!value) return;
    try {
      const saved = JSON.parse(value);
      onboardingDone.value = saved.onboardingDone === true;
      locationAsked.value = saved.locationAsked === true;
      user.value = saved.user ?? null;
    } catch {
      await Preferences.remove({ key: STORAGE_KEY });
    }
  }

  function hydrate(): Promise<void> {
    hydration ??= read();
    return hydration;
  }

  function persist(): Promise<void> {
    return Preferences.set({
      key: STORAGE_KEY,
      value: JSON.stringify({
        onboardingDone: onboardingDone.value,
        locationAsked: locationAsked.value,
        user: user.value,
      }),
    });
  }

  function completeOnboarding(): Promise<void> {
    onboardingDone.value = true;
    return persist();
  }

  function signIn(signedInUser: User): Promise<void> {
    user.value = signedInUser;
    return persist();
  }

  function completeLocationStep(): Promise<void> {
    locationAsked.value = true;
    return persist();
  }

  async function signOut(): Promise<void> {
    user.value = null;
    // El viaje pendiente es de quien cerró sesión: la siguiente persona no debe verlo.
    await Promise.all([persist(), useTripStore().end()]);
  }

  return { user, step, hydrate, completeOnboarding, signIn, completeLocationStep, signOut };
});
