import { Preferences } from '@capacitor/preferences';
import { defineStore } from 'pinia';
import { ref } from 'vue';

import { getPendingTrip, isTripExpired } from '@/services/trip.service';
import type { Place, Trip } from '@/types/domain';

const STORAGE_KEY = 'anahuac.trip';

/**
 * Viaje en curso. Se guarda al iniciar la navegación, así que si el usuario sale de ella
 * (o cierra la app) el mapa le pregunta "¿Aún vas a…?".
 */
export const useTripStore = defineStore('trip', () => {
  const pending = ref<Trip | null>(null);
  let hydration: Promise<void> | null = null;

  async function read(): Promise<void> {
    const { value } = await Preferences.get({ key: STORAGE_KEY });
    if (!value) return;
    try {
      const saved = JSON.parse(value);
      // Viajes de más de 3 horas (o guardados sin fecha) ya no se ofrecen.
      if (typeof saved?.destinationId === 'string' && !isTripExpired(saved)) {
        pending.value = saved;
        return;
      }
    } catch {
      // Contenido corrupto: se descarta igual que un viaje vencido.
    }
    await Preferences.remove({ key: STORAGE_KEY });
  }

  function hydrate(): Promise<void> {
    hydration ??= read();
    return hydration;
  }

  /** `simulatePending` se activa con /tabs/mapa?viajePendiente=1 para demostrar la tarjeta. */
  async function loadPending(simulatePending: boolean): Promise<void> {
    await hydrate();
    if (simulatePending) {
      pending.value = await getPendingTrip(true);
    } else if (pending.value && isTripExpired(pending.value)) {
      // La app pudo quedarse abierta más de 3 horas desde que se leyó.
      await end();
    }
  }

  async function start(place: Place): Promise<void> {
    await hydrate();
    if (pending.value?.destinationId === place.id) return;
    const startedAt = Date.now();
    pending.value = { id: `viaje-${startedAt}`, destinationId: place.id, destinationName: place.name, startedAt };
    await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(pending.value) });
  }

  /** Termina el viaje, ya sea porque llegó, lo canceló o dijo que ya no va. */
  async function end(): Promise<void> {
    await hydrate();
    pending.value = null;
    await Preferences.remove({ key: STORAGE_KEY });
  }

  return { pending, hydrate, loadPending, start, end, dismissPending: end };
});
