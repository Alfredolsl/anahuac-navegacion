import { beforeEach, describe, expect, test } from 'vitest';

import {
  blocksFor,
  bookingDays,
  cancelReservation,
  createReservation,
  formatDuration,
  fullDate,
  isUpcoming,
  loadReservations,
  ReservationError,
  reservationDueForAlert,
  shortDate,
  toggleBlock,
  type ReservationInput,
} from '@/services/reservation.service';

/** Lunes 16 de noviembre de 2026, 3:00 pm en Cancún (el momento de los mockups). */
const MONDAY_3PM = new Date(Date.UTC(2026, 10, 16, 20, 0));

const input = (overrides: Partial<ReservationInput> = {}): ReservationInput => ({
  placeId: 'salon-conferencias',
  date: '2026-11-16',
  start: '16:00',
  end: '17:30',
  reason: 'Trabajo en equipo',
  people: 6,
  note: '  Preparación de proyecto final  ',
  userEmail: 'nlimon@anahuac.mx',
  capacity: 80,
  ...overrides,
});

describe('reservas: calendario y bloques', () => {
  test('ofrece hoy y los 6 días siguientes', () => {
    const days = bookingDays(MONDAY_3PM);
    expect(days).toHaveLength(7);
    expect(days[0]).toEqual({
      date: '2026-11-16',
      day: 1,
      label: 'Hoy · Lun',
      short: '16 nov',
      long: 'lunes 16 de noviembre',
    });
    expect(days[6]).toMatchObject({ date: '2026-11-22', label: 'Dom', short: '22 nov' });
    expect(fullDate('2026-11-16')).toBe('Lunes 16 de noviembre de 2026');
    expect(shortDate('2026-11-13')).toBe('Vie 13 nov');
  });

  test('marca bloques pasados, ocupados por clases y libres, como en el mockup', () => {
    const blocks = blocksFor('salon-conferencias', '2026-11-16', MONDAY_3PM, []);
    expect(blocks.map((b) => `${b.start} ${b.status}`)).toEqual([
      '07:00 past',
      '08:30 past',
      '10:00 past',
      '11:30 past',
      '13:00 past',
      '14:30 past',
      '16:00 free',
      '17:30 occupied',
      '19:00 free',
    ]);
    expect(blocks[8].end).toBe('20:30');
  });

  test('permite 1 o 2 bloques libres seguidos', () => {
    const blocks = blocksFor('salon-conferencias', '2026-11-17', MONDAY_3PM, []);
    expect(toggleBlock([], 6, blocks)).toEqual([6]);
    expect(toggleBlock([6], 7, blocks)).toEqual([6, 7]);
    expect(toggleBlock([7], 6, blocks)).toEqual([6, 7]);
    expect(toggleBlock([6], 6, blocks)).toEqual([]);
    expect(toggleBlock([6], 8, blocks)).toEqual([8]);
    expect(toggleBlock([6, 7], 8, blocks)).toEqual([8]);
    // Un bloque ocupado no se puede elegir.
    const monday = blocksFor('salon-conferencias', '2026-11-16', MONDAY_3PM, []);
    expect(toggleBlock([6], 7, monday)).toEqual([6]);
    expect(formatDuration('16:00', '17:30')).toBe('90 minutos');
    expect(formatDuration('16:00', '19:00')).toBe('3 horas');
  });
});

describe('reservas: crear y cancelar', () => {
  beforeEach(() => localStorage.clear());

  test('confirma al instante con folio y ocupa el bloque para los demás', async () => {
    const reservation = await createReservation(input(), MONDAY_3PM);
    expect(reservation).toMatchObject({
      folio: 'RES-0001',
      status: 'confirmed',
      note: 'Preparación de proyecto final',
    });

    const blocks = blocksFor('salon-conferencias', '2026-11-16', MONDAY_3PM, await loadReservations());
    expect(blocks[6].status).toBe('occupied');
    await expect(createReservation(input({ userEmail: 'otra@anahuac.mx' }), MONDAY_3PM)).rejects.toMatchObject({
      code: 'occupied',
      nextFree: { start: '19:00', end: '20:30' },
    });

    await cancelReservation('RES-0001');
    const freed = blocksFor('salon-conferencias', '2026-11-16', MONDAY_3PM, await loadReservations());
    expect(freed[6].status).toBe('free');
  });

  test('rechaza bloques ocupados por clases, cupo excedido y más de 2 reservas activas', async () => {
    await expect(createReservation(input({ start: '17:30', end: '19:00' }), MONDAY_3PM)).rejects.toBeInstanceOf(
      ReservationError,
    );
    await expect(createReservation(input({ people: 81 }), MONDAY_3PM)).rejects.toMatchObject({ code: 'capacity' });

    await createReservation(input(), MONDAY_3PM);
    await createReservation(input({ date: '2026-11-17', start: '16:00', end: '19:00' }), MONDAY_3PM);
    await expect(createReservation(input({ date: '2026-11-18' }), MONDAY_3PM)).rejects.toMatchObject({ code: 'limit' });
  });

  test('sabe si una reserva sigue próxima y cuándo avisar', async () => {
    const reservation = await createReservation(input(), MONDAY_3PM);
    expect(isUpcoming(reservation, MONDAY_3PM)).toBe(true);
    expect(isUpcoming(reservation, new Date(Date.UTC(2026, 10, 16, 22, 31)))).toBe(false);

    const at345 = new Date(Date.UTC(2026, 10, 16, 20, 45));
    expect(reservationDueForAlert([reservation], at345, 15)).toMatchObject({ minutesUntil: 15 });
    expect(reservationDueForAlert([reservation], at345, 10)).toBeNull();
  });
});
