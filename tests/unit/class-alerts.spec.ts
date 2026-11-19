import { describe, expect, test } from 'vitest';

import { STUDENT_CLASSES } from '@/data/student-schedule.mock';
import {
  classDueForAlert,
  classesOn,
  describeNextClass,
  nextClass,
  occurrenceKey,
} from '@/services/class-alerts.service';

/** Hora de Cancún (UTC−5) de la semana del 16 de noviembre de 2026 (lunes). */
const cancun = (day: number, hour: number, minute = 0) => new Date(Date.UTC(2026, 10, day, hour + 5, minute));
const MONDAY = 16;
const FRIDAY = 20;
const SUNDAY = 22;

describe('horario del alumno', () => {
  test('toma sus clases de los horarios de los salones', () => {
    const summary = STUDENT_CLASSES.map((c) => `${c.day} ${c.start} ${c.course}`).sort();
    expect(summary).toEqual([
      '1 10:00 Regional B',
      '1 13:00 Cálculo diferencial',
      '3 10:00 Regional B',
      '3 14:00 Taller de maderas',
      '4 08:30 Cálculo diferencial',
      '5 08:30 Programación estructurada',
    ]);
    expect(classesOn(2)).toEqual([]);
    expect(classesOn(1).map((c) => c.course)).toEqual(['Regional B', 'Cálculo diferencial']);
  });
});

describe('próxima clase', () => {
  test('a las 9:45 del lunes, Regional B empieza en 15 minutos', () => {
    const next = nextClass(cancun(MONDAY, 9, 45));
    expect(next).toMatchObject({ status: 'today', minutesUntil: 15, session: { course: 'Regional B' } });
    expect(describeNextClass(next!, 'Salón 132')).toEqual({
      title: 'Tu próxima clase es en 15 minutos',
      detail: 'Tu clase de Regional B empieza a las 10 am en Salón 132.',
    });
  });

  test('durante la clase dice que está en curso', () => {
    const next = nextClass(cancun(MONDAY, 10, 30));
    expect(next).toMatchObject({ status: 'now', minutesLeft: 60 });
    expect(describeNextClass(next!, 'Salón 132').title).toBe('Tienes clase ahora');
  });

  test('más tarde el mismo día, mañana u otro día de la semana', () => {
    expect(describeNextClass(nextClass(cancun(MONDAY, 11, 45))!, 'Salón 122').title).toBe(
      'Tu próxima clase es hoy a las 1 pm',
    );
    expect(describeNextClass(nextClass(cancun(SUNDAY, 9))!, 'Salón 132').title).toBe(
      'Tu próxima clase es mañana a las 10 am',
    );
    expect(describeNextClass(nextClass(cancun(MONDAY, 15))!, 'Salón 132').title).toBe(
      'Tu próxima clase es el miércoles a las 10 am',
    );
    // Viernes después de su única clase: la siguiente es el lunes.
    expect(nextClass(cancun(FRIDAY, 11))).toMatchObject({ status: 'later', daysAhead: 3 });
  });
});

describe('alertas', () => {
  test('avisa solo dentro de la anticipación elegida y antes de que empiece', () => {
    expect(classDueForAlert(cancun(MONDAY, 9, 45), 15)).toMatchObject({ minutesUntil: 15 });
    expect(classDueForAlert(cancun(MONDAY, 9, 45), 10)).toBeNull();
    expect(classDueForAlert(cancun(MONDAY, 10, 30), 30)).toBeNull();
    expect(classDueForAlert(cancun(MONDAY, 12, 40), 30)).toMatchObject({ session: { course: 'Cálculo diferencial' } });
  });

  test('cada clase tiene una clave por fecha para no avisar dos veces', () => {
    const session = STUDENT_CLASSES.find((c) => c.day === 1 && c.start === '10:00')!;
    expect(occurrenceKey(session, cancun(MONDAY, 9, 45))).toBe('2026-11-16|salon-132|10:00');
    expect(occurrenceKey(session, cancun(MONDAY + 7, 9, 45))).toBe('2026-11-23|salon-132|10:00');
  });
});
