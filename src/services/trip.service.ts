import type { Trip } from '@/types/domain';

/** Un viaje sin terminar deja de ofrecerse después de este tiempo: ya no es "pendiente". */
export const TRIP_MAX_AGE_MS = 3 * 60 * 60 * 1000;

export function isTripExpired(trip: Pick<Trip, 'startedAt'>, now = Date.now()): boolean {
  return !Number.isFinite(trip.startedAt) || now - trip.startedAt > TRIP_MAX_AGE_MS;
}

/** Simulado: `simulatePending` se activa con /tabs/mapa?viajePendiente=1. */
export async function getPendingTrip(simulatePending: boolean): Promise<Trip | null> {
  return simulatePending
    ? { id: 'viaje-1', destinationId: 'salon-2703', destinationName: 'Salón 2703', startedAt: Date.now() }
    : null;
}
