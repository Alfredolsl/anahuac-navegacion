import { capacityOf, CLASS_SESSIONS, SCHEDULABLE_CATEGORIES } from '@/data/schedule.mock';
import { getBuilding } from '@/services/places.service';
import type { Availability, ClassSession, Place, PlaceCategory, Weekday } from '@/types/domain';

/** Los horarios son de Cancún (UTC−5, sin horario de verano), sin importar la zona del teléfono. */
export const CAMPUS_TIME_ZONE = 'America/Cancun';

const WEEKDAYS: Record<string, Weekday> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export interface SpaceAvailability {
  place: Place;
  capacity: number;
  availability: Availability;
}

export interface SpaceFilter {
  buildingId?: string;
  category?: PlaceCategory;
}

/** Día y minuto del día en la hora del campus. */
export function campusClock(date: Date): { day: Weekday; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CAMPUS_TIME_ZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return { day: WEEKDAYS[get('weekday')], minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function isSchedulable(place: Place): boolean {
  return SCHEDULABLE_CATEGORIES.includes(place.category);
}

/** Clases de un espacio en un día, en orden. */
export function sessionsFor(placeId: string, day: Weekday): ClassSession[] {
  return CLASS_SESSIONS.filter((session) => session.placeId === placeId && session.day === day).sort(
    (a, b) => toMinutes(a.start) - toMinutes(b.start),
  );
}

/**
 * Ocupado: hasta que termine la clase actual y las que le siguen sin pausa.
 * Disponible: hasta que empiece la siguiente clase del día, o el resto del día.
 */
export function getAvailability(placeId: string, date: Date = new Date()): Availability {
  const { day, minutes } = campusClock(date);
  const sessions = sessionsFor(placeId, day);
  const index = sessions.findIndex((s) => toMinutes(s.start) <= minutes && minutes < toMinutes(s.end));

  if (index === -1) {
    const next = sessions.find((s) => toMinutes(s.start) > minutes);
    return { status: 'available', until: next?.start ?? null };
  }

  let until = sessions[index].end;
  for (const session of sessions.slice(index + 1)) {
    if (toMinutes(session.start) > toMinutes(until)) break;
    until = session.end;
  }
  return { status: 'occupied', until, course: sessions[index].course };
}

/** Espacios con horario, filtrados, ordenados por edificio y nombre. */
export function listSpaces(places: Place[], filter: SpaceFilter = {}, date: Date = new Date()): SpaceAvailability[] {
  const buildingName = (place: Place) => getBuilding(place.buildingId)?.name ?? '';
  return places
    .filter(isSchedulable)
    .filter((place) => !filter.buildingId || place.buildingId === filter.buildingId)
    .filter((place) => !filter.category || place.category === filter.category)
    .sort((a, b) => buildingName(a).localeCompare(buildingName(b), 'es') || a.name.localeCompare(b.name, 'es'))
    .map((place) => ({ place, capacity: capacityOf(place), availability: getAvailability(place.id, date) }));
}

/** "7 pm", "5:30 pm", "12 pm", "8:30 am". */
export function formatClockTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours < 12 ? 'am' : 'pm';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return minutes === 0 ? `${hour12} ${suffix}` : `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

/** Texto principal y secundario como en el wireframe: "Ocupado" / "Hasta las 7 pm". */
export function describeAvailability(availability: Availability): { label: string; detail: string | null } {
  if (availability.status === 'occupied') {
    return { label: 'Ocupado', detail: `Hasta las ${formatClockTime(availability.until)}` };
  }
  return {
    label: 'Disponible',
    detail: availability.until ? `Hasta las ${formatClockTime(availability.until)}` : null,
  };
}
