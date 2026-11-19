import { defineStore } from 'pinia';
import { ref } from 'vue';

import { distanceMeters } from '@/services/campus';
import {
  checkLocationPermission,
  getUserPosition,
  requestLocationPermission,
  stopWatchingPosition,
  watchUserPosition,
} from '@/services/location.service';
import { bearing, MIN_HEADING_STEP_METERS } from '@/services/navigation.service';
import type { GeoPoint, LocationPermission } from '@/types/domain';

export const useLocationStore = defineStore('location', () => {
  const permission = ref<LocationPermission>('prompt');
  const position = ref<GeoPoint | null>(null);
  /** Hacia dónde camina el usuario, en grados; null mientras no se haya movido. */
  const heading = ref<number | null>(null);
  // Promesa del seguimiento activo: evita abrir dos seguimientos si se piden a la vez.
  let watch: Promise<string | null> | null = null;
  // Última posición usada para deducir el rumbo cuando el GPS no lo reporta.
  let anchor: GeoPoint | null = null;

  function update(next: GeoPoint, gpsHeading: number | null = null): void {
    if (gpsHeading !== null) {
      heading.value = gpsHeading;
    } else if (anchor && distanceMeters(anchor, next) >= MIN_HEADING_STEP_METERS) {
      heading.value = bearing(anchor, next);
    }
    if (!anchor || distanceMeters(anchor, next) >= MIN_HEADING_STEP_METERS) anchor = next;
    position.value = next;
  }

  function startWatching(): void {
    watch ??= watchUserPosition(update);
  }

  async function stopWatching(): Promise<void> {
    const id = await watch;
    watch = null;
    if (id) await stopWatchingPosition(id);
  }

  async function apply(next: LocationPermission): Promise<LocationPermission> {
    permission.value = next;
    if (next === 'granted') {
      // Con el seguimiento activo la posición ya llega sola: pedir otra lectura puede tardar segundos
      // (o agotar su tiempo) y bloquearía a quien solo quiere saber el permiso.
      if (!watch) {
        const current = await getUserPosition();
        if (current) update(current);
      }
      startWatching();
    } else {
      await stopWatching();
      position.value = null;
      heading.value = null;
      anchor = null;
    }
    return next;
  }

  async function refresh(): Promise<LocationPermission> {
    return apply(await checkLocationPermission());
  }

  async function requestAccess(): Promise<LocationPermission> {
    return apply(await requestLocationPermission());
  }

  return { permission, position, heading, refresh, requestAccess };
});
