/** Coordenada geográfica real (WGS 84), como la usan el GPS y OpenStreetMap. */
export interface GeoPoint {
  lat: number;
  lng: number;
}

export type PlaceCategory = 'salon' | 'oficina' | 'comida' | 'bano' | 'taller' | 'laboratorio' | 'servicio';

export interface Building {
  id: string;
  name: string;
  floors: string[];
  /** null mientras la ubicación del edificio esté por confirmar. */
  geo: GeoPoint | null;
}

export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  buildingId: string;
  floor: string | null;
  /** null mientras la ubicación de su edificio esté por confirmar. */
  geo: GeoPoint | null;
}

/** Día de la semana como en Date.getDay(): 0 = domingo … 6 = sábado. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Clase semanal recurrente en un espacio. Horas en 24 h ("14:30"), hora de Cancún. */
export interface ClassSession {
  placeId: string;
  day: Weekday;
  start: string;
  end: string;
  course: string;
  group: string;
}

/** Estado de un espacio en un momento dado. `until` es la hora en que cambia (null = libre el resto del día). */
export type Availability =
  { status: 'available'; until: string | null } | { status: 'occupied'; until: string; course: string };

export interface Trip {
  id: string;
  destinationId: string;
  destinationName: string;
  /** Inicio del viaje en milisegundos (Date.now()), para descartar viajes viejos. */
  startedAt: number;
}

export interface User {
  name: string;
  email: string;
}

export type LocationPermission = 'granted' | 'denied' | 'prompt';
