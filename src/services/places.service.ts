import { BUILDINGS } from '@/data/buildings.mock';
import { PLACES } from '@/data/places.mock';
import type { Building, Place, PlaceCategory } from '@/types/domain';

export async function listNearbyPlaces(category?: PlaceCategory): Promise<Place[]> {
  return PLACES.filter((place) => !category || place.category === category).sort(
    (a, b) => a.distanceMeters - b.distanceMeters,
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
};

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
