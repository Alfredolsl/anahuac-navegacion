import { STUDENT_CLASSES } from '@/data/student-schedule.mock';
import { campusClock, formatClockTime, toMinutes } from '@/services/availability.service';
import type { ClassSession, Weekday } from '@/types/domain';

/** Anticipaciones que puede elegir el usuario, en minutos. */
export const ALERT_LEAD_OPTIONS = [5, 10, 15, 30] as const;

/** Días en el orden del diseño (L M M J V S D). */
export const WEEK_DAYS: { day: Weekday; short: string; name: string }[] = [
  { day: 1, short: 'L', name: 'lunes' },
  { day: 2, short: 'M', name: 'martes' },
  { day: 3, short: 'M', name: 'miércoles' },
  { day: 4, short: 'J', name: 'jueves' },
  { day: 5, short: 'V', name: 'viernes' },
  { day: 6, short: 'S', name: 'sábado' },
  { day: 0, short: 'D', name: 'domingo' },
];

export function dayName(day: Weekday): string {
  return WEEK_DAYS.find((entry) => entry.day === day)!.name;
}

/** Clases del alumno en un día, en orden. */
export function classesOn(day: Weekday, classes: ClassSession[] = STUDENT_CLASSES): ClassSession[] {
  return classes.filter((c) => c.day === day).sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
}

export type NextClass =
  | { session: ClassSession; status: 'now'; minutesLeft: number }
  | { session: ClassSession; status: 'today'; minutesUntil: number }
  | { session: ClassSession; status: 'later'; daysAhead: number };

/** La clase en curso o la siguiente de la semana, en hora de Cancún. */
export function nextClass(now: Date, classes: ClassSession[] = STUDENT_CLASSES): NextClass | null {
  const { day, minutes } = campusClock(now);
  const today = classesOn(day, classes);

  const current = today.find((c) => toMinutes(c.start) <= minutes && minutes < toMinutes(c.end));
  if (current) return { session: current, status: 'now', minutesLeft: toMinutes(current.end) - minutes };

  const laterToday = today.find((c) => toMinutes(c.start) > minutes);
  if (laterToday) return { session: laterToday, status: 'today', minutesUntil: toMinutes(laterToday.start) - minutes };

  for (let ahead = 1; ahead <= 7; ahead += 1) {
    const first = classesOn(((day + ahead) % 7) as Weekday, classes)[0];
    if (first) return { session: first, status: 'later', daysAhead: ahead };
  }
  return null;
}

/** Clase que empieza dentro de los próximos `leadMinutes` (la que merece una alerta ahora). */
export function classDueForAlert(
  now: Date,
  leadMinutes: number,
  classes: ClassSession[] = STUDENT_CLASSES,
): { session: ClassSession; minutesUntil: number } | null {
  const next = nextClass(now, classes);
  if (next?.status !== 'today' || next.minutesUntil > leadMinutes) return null;
  return { session: next.session, minutesUntil: next.minutesUntil };
}

/** Identifica una clase concreta (día de la semana + hora) para no alertar dos veces por la misma. */
export function occurrenceKey(session: ClassSession, now: Date): string {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Cancun' }).format(now);
  return `${date}|${session.placeId}|${session.start}`;
}

export function formatRange(session: ClassSession): string {
  return `${session.start}–${session.end}`;
}

function inMinutes(minutes: number): string {
  return minutes === 1 ? 'en 1 minuto' : `en ${minutes} minutos`;
}

/** Textos del aviso superior, como en el diseño: título y detalle. */
export function describeNextClass(next: NextClass, placeName: string): { title: string; detail: string } {
  const { session } = next;
  if (next.status === 'now') {
    return {
      title: 'Tienes clase ahora',
      detail: `${session.course} termina a las ${formatClockTime(session.end)} en ${placeName}.`,
    };
  }
  const startsAt = formatClockTime(session.start);
  const when =
    next.status === 'today'
      ? next.minutesUntil < 60
        ? inMinutes(next.minutesUntil)
        : `hoy a las ${startsAt}`
      : next.daysAhead === 1
        ? `mañana a las ${startsAt}`
        : `el ${dayName(session.day)} a las ${startsAt}`;
  return {
    title: `Tu próxima clase es ${when}`,
    detail: `Tu clase de ${session.course} empieza a las ${startsAt} en ${placeName}.`,
  };
}
