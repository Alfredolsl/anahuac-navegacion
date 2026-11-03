import { defineStore } from 'pinia';
import { ref } from 'vue';

import { checkLocationPermission, getUserMapPosition, requestLocationPermission } from '@/services/location.service';
import type { LocationPermission, MapPoint } from '@/types/domain';

export const useLocationStore = defineStore('location', () => {
  const permission = ref<LocationPermission>('prompt');
  const position = ref<MapPoint | null>(null);

  async function apply(next: LocationPermission): Promise<LocationPermission> {
    permission.value = next;
    position.value = next === 'granted' ? await getUserMapPosition() : null;
    return next;
  }

  async function refresh(): Promise<LocationPermission> {
    return apply(await checkLocationPermission());
  }

  async function requestAccess(): Promise<LocationPermission> {
    return apply(await requestLocationPermission());
  }

  return { permission, position, refresh, requestAccess };
});
