import { Preferences } from '@capacitor/preferences';

import { CLASS_SESSIONS, SLOT_MINUTES, SLOTS } from '@/data/schedule.mock';
import { CAMPUS_TIME_ZONE, campusClock, toMinutes } from '@/services/availability.service';
import type { Weekday } from '@/types/domain';

/**
 * Reservas de espacios. Mientras no haya backend se guardan en el dispositivo; la disponibilidad
 * respeta el horario de clases (schedule.mock.ts) y las reservas ya hechas.
 */

const STORAGE_KEY = 'anahuac.reservations';

export const RESERVATION_REASONS = [
  'Estudio',
  'Trabajo en equipo',
  'Asesoría',
  'Clase extra',
  'Junta',
  'Otro',
] as const;
export type ReservationReason = (typeof RESERVATION_REASONS)[number];

/** Días que se pueden reservar: hoy y los 6 siguientes. */
export const BOOKING_DAYS = 7;
/** Máximo de bloques seguidos en una reserva (2 × 90 min = 3 horas). */
export const MAX_BLOCKS = 2;
/** Reservas activas (próximas) permitidas por persona. Regla de prueba, por confirmar con la universidad. */
export const MAX_ACTIVE_RESERVATIONS = 2;

export interface Reservation {
  folio: string;
  placeId: string;
  /** Fecha en hora de Cancún, "2026-11-16". */
  date: string;
  start: string;
  end: string;
  reason: ReservationReason;
  people: number;
  note: string;
  userEmail: string;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface BookingDay {
  date: string;
  day: Weekday;
  /** "Hoy · Lun" o "Mar". */
  label: string;
  /** "16 nov". */
  short: string;
  /** "lunes 16 de noviembre". */
  long: string;
}

export type BlockStatus = 'past' | 'occupied' | 'free';

export interface TimeBlock {
  start: string;
  end: string;
  status: BlockStatus;
}

const DAY_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DAY_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export class ReservationError extends Error {
  constructor(
    readonly code: 'occupied' | 'limit' | 'capacity' | 'offline',
    readonly nextFree: TimeBlock | null = null,
  ) {
    super(code);
  }
}

/** Fecha de hoy en el campus, "2026-11-16". */
export function campusDate(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: CAMPUS_TIME_ZONE }).format(now);
}

function parts(date: string): { y: number; m: number; d: number } {
  const [y, m, d] = date.split('-').map(Number);
  return { y, m, d };
}

export function addDays(date: string, days: number): string {
  const { y, m, d } = parts(date);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function weekdayOf(date: string): Weekday {
  const { y, m, d } = parts(date);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() as Weekday;
}

/** "lunes 16 de noviembre". */
export function longDate(date: string): string {
  const { m, d } = parts(date);
  return `${DAY_LONG[weekdayOf(date)]} ${d} de ${MONTHS[m - 1]}`;
}

/** "Lun 16 nov". */
export function shortDate(date: string): string {
  const { m, d } = parts(date);
  return `${DAY_SHORT[weekdayOf(date)]} ${d} ${MONTHS[m - 1].slice(0, 3)}`;
}

/** "Lunes 16 de noviembre de 2026". */
export function fullDate(date: string): string {
  const text = `${longDate(date)} de ${parts(date).y}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function bookingDays(now: Date): BookingDay[] {
  const today = campusDate(now);
  return Array.from({ length: BOOKING_DAYS }, (_, offset) => {
    const date = addDays(today, offset);
    const { m, d } = parts(date);
    const dayShort = DAY_SHORT[weekdayOf(date)];
    return {
      date,
      day: weekdayOf(date),
      label: offset === 0 ? `Hoy · ${dayShort}` : dayShort,
      short: `${d} ${MONTHS[m - 1].slice(0, 3)}`,
      long: longDate(date),
    };
  });
}

function addMinutes(time: string, minutes: number): string {
  const total = toMinutes(time) + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return toMinutes(aStart) < toMinutes(bEnd) && toMinutes(bStart) < toMinutes(aEnd);
}

/**
 * Bloques de 90 minutos de un espacio en una fecha. Un bloque que ya empezó cuenta como pasado;
 * está ocupado si choca con una clase o con otra reserva confirmada.
 */
export function blocksFor(placeId: string, date: string, now: Date, reservations: Reservation[]): TimeBlock[] {
  const isToday = date === campusDate(now);
  const nowMinutes = campusClock(now).minutes;
  const day = weekdayOf(date);
  const classes = CLASS_SESSIONS.filter((s) => s.placeId === placeId && s.day === day);
  const booked = reservations.filter((r) => r.placeId === placeId && r.date === date && r.status === 'confirmed');

  return SLOTS.map((start) => {
    const end = addMinutes(start, SLOT_MINUTES);
    let status: BlockStatus = 'free';
    if (isToday && toMinutes(start) <= nowMinutes) status = 'past';
    else if ([...classes, ...booked].some((item) => overlaps(start, end, item.start, item.end))) status = 'occupied';
    return { start, end, status };
  });
}

/**
 * Regla de selección: 1 o 2 bloques libres seguidos. Tocar un bloque libre junto al elegido lo agrega;
 * tocar el único elegido lo quita; cualquier otro toque empieza una selección nueva.
 */
export function toggleBlock(selection: number[], index: number, blocks: TimeBlock[]): number[] {
  if (blocks[index]?.status !== 'free') return selection;
  if (selection.length === 1 && selection[0] === index) return [];
  if (selection.length === 1 && Math.abs(selection[0] - index) === 1) {
    return [Math.min(selection[0], index), Math.max(selection[0], index)];
  }
  return [index];
}

export function nextFreeBlock(blocks: TimeBlock[], after = -1): TimeBlock | null {
  return blocks.find((block, i) => i > after && block.status === 'free') ?? null;
}

export function formatFolio(sequence: number): string {
  return `RES-${String(sequence).padStart(4, '0')}`;
}

/** Duración legible: "90 minutos" o "3 horas". */
export function formatDuration(start: string, end: string): string {
  const minutes = toMinutes(end) - toMinutes(start);
  return minutes % 60 === 0 ? `${minutes / 60} horas` : `${minutes} minutos`;
}

/** Una reserva es próxima mientras no haya terminado. */
export function isUpcoming(reservation: Reservation, now: Date): boolean {
  const today = campusDate(now);
  if (reservation.date !== today) return reservation.date > today;
  return toMinutes(reservation.end) > campusClock(now).minutes;
}

export async function loadReservations(): Promise<Reservation[]> {
  const { value } = await Preferences.get({ key: STORAGE_KEY });
  if (!value) return [];
  try {
    const saved = JSON.parse(value);
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

async function saveReservations(reservations: Reservation[]): Promise<void> {
  await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(reservations) });
}

export interface ReservationInput {
  placeId: string;
  date: string;
  start: string;
  end: string;
  reason: ReservationReason;
  people: number;
  note: string;
  userEmail: string;
  capacity: number;
}

/** Valida en el momento de confirmar, porque el espacio pudo ocuparse mientras se llenaba el formulario. */
export async function createReservation(input: ReservationInput, now: Date = new Date()): Promise<Reservation> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new ReservationError('offline');

  const reservations = await loadReservations();
  const blocks = blocksFor(input.placeId, input.date, now, reservations);
  const chosen = blocks.filter(
    (b) => toMinutes(b.start) >= toMinutes(input.start) && toMinutes(b.end) <= toMinutes(input.end),
  );
  if (chosen.length === 0 || chosen.some((b) => b.status !== 'free')) {
    const lastChosen = blocks.findIndex((b) => b.end === input.end);
    throw new ReservationError('occupied', nextFreeBlock(blocks, lastChosen));
  }
  if (!Number.isInteger(input.people) || input.people < 1 || input.people > input.capacity) {
    throw new ReservationError('capacity');
  }
  const active = reservations.filter(
    (r) => r.userEmail === input.userEmail && r.status === 'confirmed' && isUpcoming(r, now),
  );
  if (active.length >= MAX_ACTIVE_RESERVATIONS) throw new ReservationError('limit');

  const reservation: Reservation = {
    folio: formatFolio(reservations.length + 1),
    placeId: input.placeId,
    date: input.date,
    start: input.start,
    end: input.end,
    reason: input.reason,
    people: input.people,
    note: input.note.trim(),
    userEmail: input.userEmail,
    status: 'confirmed',
    createdAt: now.toISOString(),
  };
  await saveReservations([...reservations, reservation]);
  return reservation;
}

export async function cancelReservation(folio: string): Promise<void> {
  const reservations = await loadReservations();
  await saveReservations(reservations.map((r) => (r.folio === folio ? { ...r, status: 'cancelled' } : r)));
}

/** Reserva de hoy que empieza dentro de `leadMinutes` (para el aviso "15 minutos antes"). */
export function reservationDueForAlert(
  reservations: Reservation[],
  now: Date,
  leadMinutes: number,
): { reservation: Reservation; minutesUntil: number } | null {
  const today = campusDate(now);
  const nowMinutes = campusClock(now).minutes;
  for (const reservation of reservations) {
    if (reservation.status !== 'confirmed' || reservation.date !== today) continue;
    const minutesUntil = toMinutes(reservation.start) - nowMinutes;
    if (minutesUntil > 0 && minutesUntil <= leadMinutes) return { reservation, minutesUntil };
  }
  return null;
}
