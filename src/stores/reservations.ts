import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import {
  cancelReservation,
  createReservation,
  loadReservations,
  type Reservation,
  type ReservationInput,
} from '@/services/reservation.service';
import { useSessionStore } from '@/stores/session';

/** Reservas guardadas en el dispositivo; `mine` son las de quien tiene la sesión abierta. */
export const useReservationsStore = defineStore('reservations', () => {
  const all = ref<Reservation[]>([]);
  const ready = ref(false);
  const session = useSessionStore();

  const mine = computed(() => all.value.filter((r) => r.userEmail === session.user?.email && r.status === 'confirmed'));

  async function refresh(): Promise<void> {
    all.value = await loadReservations();
    ready.value = true;
  }

  async function create(input: ReservationInput): Promise<Reservation> {
    const reservation = await createReservation(input);
    await refresh();
    return reservation;
  }

  async function cancel(folio: string): Promise<void> {
    await cancelReservation(folio);
    await refresh();
  }

  return { all, mine, ready, refresh, create, cancel };
});
