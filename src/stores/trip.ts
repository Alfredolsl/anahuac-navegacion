import { defineStore } from 'pinia';
import { ref } from 'vue';

import { getPendingTrip } from '@/services/trip.service';
import type { Trip } from '@/types/domain';

export const useTripStore = defineStore('trip', () => {
  const pending = ref<Trip | null>(null);

  async function loadPending(simulatePending: boolean): Promise<void> {
    pending.value = await getPendingTrip(simulatePending);
  }

  function dismissPending(): void {
    pending.value = null;
  }

  return { pending, loadPending, dismissPending };
});
