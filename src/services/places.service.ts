import { BUILDINGS } from '@/data/buildings.mock';
import { PLACES } from '@/data/places.mock';
import { distanceMeters } from '@/services/campus';
import type { Building, GeoPoint, Place, PlaceCategory } from '@/types/domain';

/** Distancia en línea recta desde el usuario, o null si no hay posición o el lugar no tiene ubicación. */
export function distanceTo(origin: GeoPoint | null, place: Place): number | null {
  return origin && place.geo ? distanceMeters(origin, place.geo) : null;
}

/** "5 m", "155 m", "1.2 km". Redondea a 5 m: el GPS de un teléfono no es más preciso. */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.max(5, Math.round(meters / 5) * 5)} m`;
  return `${(meters / 1000).toLocaleString('es-MX', { maximumFractionDigits: 1 })} km`;
}

/** Ordena por distancia al usuario; sin posición, los lugares sin distancia quedan por nombre. */
export function sortByDistance(places: Place[], origin: GeoPoint | null): Place[] {
  const byName = (a: Place, b: Place) => a.name.localeCompare(b.name, 'es');
  return [...places].sort((a, b) => {
    const da = distanceTo(origin, a);
    const db = distanceTo(origin, b);
    if (da === null || db === null) return (da === null ? 1 : 0) - (db === null ? 1 : 0) || byName(a, b);
    return da - db;
  });
}

export async function listNearbyPlaces(origin: GeoPoint | null, category?: PlaceCategory): Promise<Place[]> {
  return sortByDistance(
    PLACES.filter((place) => !category || place.category === category),
    origin,
  );
}

export async function listPlaces(): Promise<Place[]> {
  return PLACES;
}

export const CATEGORY_LABELS: Record<PlaceCategory, string> = {
  salon: 'Salón',
  oficina: 'Oficina',
  comida: 'Comida',
  bano: 'Baños',
  taller: 'Taller',
  laboratorio: 'Laboratorio',
  servicio: 'Servicio',
};

/** Filtros de "Cerca de mí": los del wireframe primero, luego el resto de las categorías. */
export const NEARBY_FILTERS: { label: string; category?: PlaceCategory }[] = [
  { label: 'Todos' },
  { label: 'Oficinas', category: 'oficina' },
  { label: 'Comidas', category: 'comida' },
  { label: 'Baños', category: 'bano' },
  { label: 'Salones', category: 'salon' },
  { label: 'Laboratorios', category: 'laboratorio' },
  { label: 'Talleres', category: 'taller' },
  { label: 'Servicios', category: 'servicio' },
];

/** Velocidad de caminata promedio, en metros por minuto. */
const WALKING_METERS_PER_MINUTE = 80;

export function getBuilding(id: string): Building | undefined {
  return BUILDINGS.find((building) => building.id === id);
}

/** Lugares del mismo edificio, ordenados por piso y nombre. */
export function placesInBuilding(places: Place[], buildingId: string): Place[] {
  const floorOrder = (floor: string | null) => (floor === null || floor === 'PB' ? 0 : Number(floor));
  return places
    .filter((place) => place.buildingId === buildingId)
    .sort((a, b) => floorOrder(a.floor) - floorOrder(b.floor) || a.name.localeCompare(b.name, 'es'));
}

/** Piso de un lugar: "Piso 3", o "Planta baja" si no tiene. */
export function describeFloor(place: Place): string {
  return place.floor && place.floor !== 'PB' ? `Piso ${place.floor}` : 'Planta baja';
}

/** Lugares de un edificio en un piso ('PB' incluye los lugares sin piso), en el orden de los datos. */
export function placesOnFloor(places: Place[], buildingId: string, floor: string): Place[] {
  return places.filter((place) => place.buildingId === buildingId && (place.floor ?? 'PB') === floor);
}

/** Minutos caminando, redondeados hacia arriba y con mínimo de uno. */
export function walkingMinutes(meters: number): number {
  return Math.max(1, Math.ceil(meters / WALKING_METERS_PER_MINUTE));
}

/** Nombre del edificio de un lugar: "Edificio 1". */
export function describePlaceBuilding(place: Place): string {
  return getBuilding(place.buildingId)?.name ?? '';
}

/** Texto secundario de un lugar: "Edificio 1, Piso 3". */
export function describePlaceLocation(place: Place): string {
  const building = describePlaceBuilding(place);
  return place.floor ? `${building}, Piso ${place.floor}` : building;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Busca por nombre o edificio, sin distinguir mayúsculas ni acentos. */
export function filterPlaces(places: Place[], query: string): Place[] {
  const term = normalize(query);
  return places.filter((place) => normalize(`${place.name} ${describePlaceBuilding(place)}`).includes(term));
}
