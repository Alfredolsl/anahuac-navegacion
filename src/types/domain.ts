/** Punto en píxeles de la imagen del mapa; el origen está arriba a la izquierda. */
export interface MapPoint {
  x: number;
  y: number;
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export type PlaceCategory = 'salon' | 'oficina' | 'comida' | 'bano' | 'taller';

export interface Building {
  id: string;
  name: string;
  floors: string[];
  map: MapPoint;
}

export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  buildingId: string;
  floor: string | null;
  distanceMeters: number;
  map: MapPoint;
}

export interface Trip {
  id: string;
  destinationId: string;
  destinationName: string;
}

export interface User {
  name: string;
  email: string;
}

export type LocationPermission = 'granted' | 'denied' | 'prompt';
