import { CLASS_SESSIONS } from '@/data/schedule.mock';
import type { ClassSession } from '@/types/domain';

/*
 * DATOS DE PRUEBA: materias inscritas del usuario de ejemplo. Se toman de los horarios de los salones
 * (schedule.mock.ts), así que la sección de Disponibilidad y las alertas siempre coinciden.
 *
 * Semana resultante:
 *   lunes      10:00–11:30 Regional B (Salón 132) · 13:00–14:30 Cálculo diferencial (Salón 122)
 *   miércoles  10:00–11:30 Regional B (Salón 132) · 14:00–17:30 Taller de maderas
 *   jueves     08:30–10:00 Cálculo diferencial (Salón 122)
 *   viernes    08:30–10:00 Programación estructurada (Salón 132)
 *
 * Con un sistema escolar real, esta lista vendría del horario del alumno.
 */
const ENROLLMENT: { placeId: string; course: string; group: string }[] = [
  { placeId: 'salon-132', course: 'Regional B', group: 'Grupo 1' },
  { placeId: 'salon-122', course: 'Cálculo diferencial', group: 'Grupo 3' },
  { placeId: 'taller-maderas', course: 'Taller de maderas', group: 'Grupo 2' },
  { placeId: 'salon-132', course: 'Programación estructurada', group: 'Grupo 2' },
];

export const STUDENT_CLASSES: ClassSession[] = CLASS_SESSIONS.filter((session) =>
  ENROLLMENT.some(
    ({ placeId, course, group }) => session.placeId === placeId && session.course === course && session.group === group,
  ),
);
