import type { Trip } from '@/types/domain';

const MOCK_TRIP: Trip = {
  id: 'viaje-1',
  destinationId: 'salon-2703',
  destinationName: 'Salón 2703',
};

/** Simulado: `simulatePending` se activa con /tabs/mapa?viajePendiente=1. */
export async function getPendingTrip(simulatePending: boolean): Promise<Trip | null> {
  return simulatePending ? MOCK_TRIP : null;
}
