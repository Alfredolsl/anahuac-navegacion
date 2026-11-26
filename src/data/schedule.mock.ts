import { PLACES } from '@/data/places.mock';
import type { ClassSession, Place, PlaceCategory, Weekday } from '@/types/domain';

/*
 * DATOS DE PRUEBA para la sección de Disponibilidad. No son horarios reales de la universidad.
 *
 * - Los espacios del wireframe tienen horarios escritos a mano para que la pantalla coincida con el diseño
 *   un lunes a las 3 pm: Sutton ocupado hasta las 7 pm, 122 hasta las 4 pm, Taller de maderas hasta las
 *   5:30 pm, y Salón de conferencias y Salón 132 disponibles.
 * - El resto se genera de forma determinista (el mismo espacio siempre recibe el mismo horario), con
 *   bloques de 90 minutos de 7:00 a 20:30, lunes a viernes, y algunos sábados por la mañana.
 *
 * Para usar horarios reales, reemplaza CLASS_SESSIONS por los datos de la universidad con la misma forma.
 */

/** Categorías de espacio que tienen horario de clases. */
export const SCHEDULABLE_CATEGORIES: PlaceCategory[] = ['salon', 'laboratorio', 'taller'];

export const SLOTS = ['07:00', '08:30', '10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00'];
export const SLOT_MINUTES = 90;

const COURSES: Record<string, string[]> = {
  salon: [
    'Regional B',
    'Cálculo diferencial',
    'Derecho constitucional',
    'Mercadotecnia digital',
    'Ética y persona',
    'Estadística aplicada',
    'Comunicación oral y escrita',
    'Finanzas corporativas',
    'Psicología del desarrollo',
    'Liderazgo de acción positiva',
    'Historia del arte',
    'Programación estructurada',
  ],
  laboratorio: [
    'Práctica de laboratorio',
    'Taller de cerámica',
    'Ensamble musical',
    'Diseño de joyería',
    'Proyecto integrador',
  ],
  taller: ['Taller de maderas', 'Fotografía digital', 'Modelado y prototipos', 'Iluminación de estudio'],
};

/** Proporción de bloques ocupados por tipo de espacio. */
const OCCUPANCY: Record<string, number> = { salon: 0.55, laboratorio: 0.4, taller: 0.45 };

const HANDWRITTEN: ClassSession[] = [
  // Salón Sutton: tarde completa el lunes → "Ocupado hasta las 7 pm" a las 3 pm.
  { placeId: 'salon-sutton', day: 1, start: '14:30', end: '16:00', course: 'Derecho constitucional', group: 'Grupo 1' },
  { placeId: 'salon-sutton', day: 1, start: '16:00', end: '17:30', course: 'Ética y persona', group: 'Grupo 2' },
  { placeId: 'salon-sutton', day: 1, start: '17:30', end: '19:00', course: 'Finanzas corporativas', group: 'Grupo 1' },
  { placeId: 'salon-sutton', day: 3, start: '10:00', end: '11:30', course: 'Derecho constitucional', group: 'Grupo 1' },
  // Salón 122 → "Ocupado hasta las 4 pm".
  { placeId: 'salon-122', day: 1, start: '13:00', end: '14:30', course: 'Cálculo diferencial', group: 'Grupo 3' },
  { placeId: 'salon-122', day: 1, start: '14:30', end: '16:00', course: 'Estadística aplicada', group: 'Grupo 1' },
  { placeId: 'salon-122', day: 4, start: '08:30', end: '10:00', course: 'Cálculo diferencial', group: 'Grupo 3' },
  // Taller de maderas: sesión larga → "Ocupado hasta las 5:30 pm".
  { placeId: 'taller-maderas', day: 1, start: '14:00', end: '17:30', course: 'Taller de maderas', group: 'Grupo 1' },
  { placeId: 'taller-maderas', day: 3, start: '14:00', end: '17:30', course: 'Taller de maderas', group: 'Grupo 2' },
  // Salón de conferencias: libre por la tarde hasta su clase de las 5:30 pm.
  {
    placeId: 'salon-conferencias',
    day: 1,
    start: '17:30',
    end: '19:00',
    course: 'Liderazgo de acción positiva',
    group: 'Grupo 1',
  },
  // Salón 132: la clase de Regional B que usa la tarjeta "Próxima clase" del diseño.
  { placeId: 'salon-132', day: 1, start: '10:00', end: '11:30', course: 'Regional B', group: 'Grupo 1' },
  { placeId: 'salon-132', day: 3, start: '10:00', end: '11:30', course: 'Regional B', group: 'Grupo 1' },
  { placeId: 'salon-132', day: 5, start: '08:30', end: '10:00', course: 'Programación estructurada', group: 'Grupo 2' },
];

/** Hash FNV-1a de 32 bits: reparte de forma estable sin depender de Math.random. */
function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 0x01000193);
  }
  return value >>> 0;
}

function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function generateFor(place: Place): ClassSession[] {
  const courses = COURSES[place.category];
  const sessions: ClassSession[] = [];
  for (const day of [1, 2, 3, 4, 5, 6] as Weekday[]) {
    SLOTS.forEach((start, index) => {
      // Sábado: solo por la mañana y con la mitad de ocupación.
      if (day === 6 && index > 3) return;
      const rate = OCCUPANCY[place.category] * (day === 6 ? 0.5 : 1);
      const seed = hash(`${place.id}|${day}|${start}`);
      if ((seed % 1000) / 1000 >= rate) return;
      sessions.push({
        placeId: place.id,
        day,
        start,
        end: addMinutes(start, SLOT_MINUTES),
        course: courses[seed % courses.length],
        group: `Grupo ${1 + (seed % 4)}`,
      });
    });
  }
  return sessions;
}

const handwrittenIds = new Set(HANDWRITTEN.map(({ placeId }) => placeId));

export const CLASS_SESSIONS: ClassSession[] = [
  ...HANDWRITTEN,
  ...PLACES.filter((place) => SCHEDULABLE_CATEGORIES.includes(place.category) && !handwrittenIds.has(place.id)).flatMap(
    generateFor,
  ),
];

/** Cupo de cada espacio (datos de prueba). Los que no aparecen usan el valor por tipo. */
const CAPACITY_OVERRIDES: Record<string, number> = {
  'auditorio-jp2': 250,
  'camara-gesell': 12,
  'sala-juicios-orales': 60,
  'salon-baile': 40,
  'salon-computo-1': 30,
  'salon-cisco': 24,
  'salon-conferencias': 80,
  'salon-conferencias-1': 80,
};

const CAPACITY_BY_CATEGORY: Record<string, number> = { salon: 35, laboratorio: 20, taller: 18 };

export function capacityOf(place: Place): number {
  return CAPACITY_OVERRIDES[place.id] ?? CAPACITY_BY_CATEGORY[place.category] ?? 0;
}
