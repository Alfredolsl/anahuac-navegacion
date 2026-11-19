import { describe, expect, test } from 'vitest';

import { isTripExpired, TRIP_MAX_AGE_MS } from '@/services/trip.service';

describe('viaje pendiente', () => {
  const now = Date.UTC(2026, 10, 18, 18, 0);

  test('se ofrece durante 3 horas desde que empezó', () => {
    expect(TRIP_MAX_AGE_MS).toBe(3 * 60 * 60 * 1000);
    expect(isTripExpired({ startedAt: now }, now)).toBe(false);
    expect(isTripExpired({ startedAt: now - TRIP_MAX_AGE_MS }, now)).toBe(false);
    expect(isTripExpired({ startedAt: now - TRIP_MAX_AGE_MS - 1 }, now)).toBe(true);
  });

  test('un viaje guardado sin fecha se considera vencido', () => {
    expect(isTripExpired({ startedAt: undefined as unknown as number }, now)).toBe(true);
  });
});
