import { Preferences } from '@capacitor/preferences';
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { INITIAL_FEATURED_IDS, INITIAL_RECENT_IDS } from '@/data/places.mock';
import { listPlaces } from '@/services/places.service';
import type { Place } from '@/types/domain';

const STORAGE_KEY = 'anahuac.savedPlaces';
export const MAX_RECENTS = 10;

export const useSavedPlacesStore = defineStore('savedPlaces', () => {
  const places = ref<Place[]>([]);
  const recentIds = ref<string[]>(INITIAL_RECENT_IDS);
  const featuredIds = ref<string[]>(INITIAL_FEATURED_IDS);
  const ready = ref(false);
  let hydration: Promise<void> | null = null;

  function resolve(ids: string[]): Place[] {
    return ids.flatMap((id) => places.value.find((place) => place.id === id) ?? []);
  }

  const recents = computed(() => resolve(recentIds.value));
  const featured = computed(() => resolve(featuredIds.value));

  async function read(): Promise<void> {
    places.value = await listPlaces();
    const { value } = await Preferences.get({ key: STORAGE_KEY });
    if (value) {
      try {
        const saved = JSON.parse(value);
        if (Array.isArray(saved.recentIds)) recentIds.value = saved.recentIds;
        if (Array.isArray(saved.featuredIds)) featuredIds.value = saved.featuredIds;
      } catch {
        await Preferences.remove({ key: STORAGE_KEY });
      }
    }
    ready.value = true;
  }

  function hydrate(): Promise<void> {
    hydration ??= read();
    return hydration;
  }

  function persist(): Promise<void> {
    return Preferences.set({
      key: STORAGE_KEY,
      value: JSON.stringify({ recentIds: recentIds.value, featuredIds: featuredIds.value }),
    });
  }

  function isFeatured(id: string): boolean {
    return featuredIds.value.includes(id);
  }

  function toggleFeatured(id: string): Promise<void> {
    featuredIds.value = isFeatured(id)
      ? featuredIds.value.filter((featuredId) => featuredId !== id)
      : [id, ...featuredIds.value];
    return persist();
  }

  function addRecent(id: string): Promise<void> {
    recentIds.value = [id, ...recentIds.value.filter((recentId) => recentId !== id)].slice(0, MAX_RECENTS);
    return persist();
  }

  return { places, recents, featured, ready, hydrate, isFeatured, toggleFeatured, addRecent };
});
