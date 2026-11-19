import type { GeoPoint } from '@/types/domain';

/**
 * Campus de la Universidad Anáhuac Cancún según OpenStreetMap (way 896165658,
 * https://www.openstreetmap.org/way/896165658). Datos © colaboradores de OpenStreetMap, ODbL.
 */
export const CAMPUS_CENTER: GeoPoint = { lat: 21.0613173, lng: -86.8442537 };

export const CAMPUS_BOUNDS = {
  south: 21.0595463,
  west: -86.8467063,
  north: 21.0632017,
  east: -86.8418614,
};

/** Hasta dónde se puede desplazar el mapa alrededor del campus, en grados. */
export const CAMPUS_PAN_MARGIN = 0.004;

/**
 * Mosaicos del mapa. El servidor público de OpenStreetMap sirve para desarrollo; para publicar la app,
 * define VITE_MAP_TILE_URL con un proveedor (MapTiler, Stadia, CARTO…) y su atribución.
 * Política de uso: https://operations.osmfoundation.org/policies/tiles/
 */
export const MAP_TILES = {
  url: import.meta.env.VITE_MAP_TILE_URL ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution:
    import.meta.env.VITE_MAP_TILE_ATTRIBUTION ??
    '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  maxZoom: 19,
};

export function isOnCampus({ lat, lng }: GeoPoint): boolean {
  const { south, west, north, east } = CAMPUS_BOUNDS;
  return lat >= south && lat <= north && lng >= west && lng <= east;
}

/** Distancia en metros entre dos puntos (fórmula del haversine). */
export function distanceMeters(a: GeoPoint, b: GeoPoint): number {
  const R = 6_371_000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
