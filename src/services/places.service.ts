import { BUILDINGS } from '@/data/buildings.mock';
import { PLACES } from '@/data/places.mock';
import type { Place, PlaceCategory } from '@/types/domain';

export async function listNearbyPlaces(category?: PlaceCategory): Promise<Place[]> {
  return PLACES.filter((place) => !category || place.category === category).sort(
    (a, b) => a.distanceMeters - b.distanceMeters,
  );
}

export async function listPlaces(): Promise<Place[]> {
  return PLACES;
}

/** Nombre del edificio de un lugar: "Edificio 1". */
export function describePlaceBuilding(place: Place): string {
  return BUILDINGS.find(({ id }) => id === place.buildingId)?.name ?? '';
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
