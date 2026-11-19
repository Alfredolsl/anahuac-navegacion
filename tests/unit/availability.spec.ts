import { describe, expect, test } from 'vitest';

import { PLACES } from '@/data/places.mock';
import { CLASS_SESSIONS } from '@/data/schedule.mock';
import {
  campusClock,
  describeAvailability,
  formatClockTime,
  getAvailability,
  isSchedulable,
  listSpaces,
  toMinutes,
} from '@/services/availability.service';

/** Lunes 16 de noviembre de 2026, 3:00 pm en Cancún (UTC−5): el momento del wireframe. */
const MONDAY_3PM = new Date(Date.UTC(2026, 10, 16, 20, 0));
const SUNDAY_NOON = new Date(Date.UTC(2026, 10, 15, 17, 0));

describe('horarios de prueba', () => {
  test('cada clase es válida: espacio con horario, dentro de 7:00–20:30 y sin traslapes', () => {
    const schedulable = new Set(PLACES.filter(isSchedulable).map(({ id }) => id));
    for (const s of CLASS_SESSIONS) {
      expect(schedulable.has(s.placeId), s.placeId).toBe(true);
      expect(toMinutes(s.start)).toBeGreaterThanOrEqual(toMinutes('07:00'));
      expect(toMinutes(s.end)).toBeLessThanOrEqual(toMinutes('20:30'));
      expect(toMinutes(s.start)).toBeLessThan(toMinutes(s.end));
    }
    const byRoomAndDay = Map.groupBy(CLASS_SESSIONS, (s) => `${s.placeId}|${s.day}`);
    for (const [key, sessions] of byRoomAndDay) {
      const sorted = sessions.toSorted((a, b) => toMinutes(a.start) - toMinutes(b.start));
      sorted
        .slice(1)
        .forEach((s, i) => expect(toMinutes(s.start), key).toBeGreaterThanOrEqual(toMinutes(sorted[i].end)));
    }
  });

  test('todos los espacios con horario tienen clases y nadie da clase en domingo', () => {
    for (const place of PLACES.filter(isSchedulable)) {
      expect(
        CLASS_SESSIONS.some((s) => s.placeId === place.id),
        place.name,
      ).toBe(true);
    }
    expect(CLASS_SESSIONS.filter((s) => s.day === 0)).toEqual([]);
  });
});

describe('disponibilidad', () => {
  test('lee la hora de Cancún aunque el dispositivo esté en otra zona', () => {
    expect(campusClock(MONDAY_3PM)).toEqual({ day: 1, minutes: 15 * 60 });
    // Martes 1:00 UTC sigue siendo lunes 8 pm en Cancún.
    expect(campusClock(new Date(Date.UTC(2026, 10, 17, 1, 0)))).toEqual({ day: 1, minutes: 20 * 60 });
  });

  test('coincide con el wireframe el lunes a las 3 pm', () => {
    expect(getAvailability('salon-sutton', MONDAY_3PM)).toEqual({
      status: 'occupied',
      until: '19:00',
      course: 'Derecho constitucional',
    });
    expect(getAvailability('salon-122', MONDAY_3PM)).toMatchObject({ status: 'occupied', until: '16:00' });
    expect(getAvailability('taller-maderas', MONDAY_3PM)).toMatchObject({ status: 'occupied', until: '17:30' });
    expect(getAvailability('salon-conferencias', MONDAY_3PM)).toEqual({ status: 'available', until: '17:30' });
    expect(getAvailability('salon-132', MONDAY_3PM)).toEqual({ status: 'available', until: null });
  });

  test('en domingo todo está disponible', () => {
    for (const { place, availability } of listSpaces(PLACES, {}, SUNDAY_NOON)) {
      expect(availability, place.name).toEqual({ status: 'available', until: null });
    }
  });

  test('lista y filtra los espacios con horario', () => {
    expect(listSpaces(PLACES, {}, MONDAY_3PM)).toHaveLength(25);
    expect(listSpaces(PLACES, { buildingId: 'edificio-1' }, MONDAY_3PM)).toHaveLength(14);
    expect(listSpaces(PLACES, { category: 'taller' }, MONDAY_3PM).map(({ place }) => place.name)).toEqual([
      'Laboratorio de Fotografía',
      'Taller de maderas',
    ]);
    const auditorio = listSpaces(PLACES, { buildingId: 'contabilidad' }, MONDAY_3PM)[0];
    expect(auditorio).toMatchObject({ capacity: 250 });
    expect(auditorio.place.name).toBe('Auditorio San Juan Pablo II');
  });

  test('formatea como el wireframe', () => {
    expect(formatClockTime('19:00')).toBe('7 pm');
    expect(formatClockTime('17:30')).toBe('5:30 pm');
    expect(formatClockTime('12:00')).toBe('12 pm');
    expect(formatClockTime('08:30')).toBe('8:30 am');
    expect(describeAvailability({ status: 'occupied', until: '19:00', course: 'X' })).toEqual({
      label: 'Ocupado',
      detail: 'Hasta las 7 pm',
    });
    expect(describeAvailability({ status: 'available', until: null })).toEqual({ label: 'Disponible', detail: null });
  });
});
