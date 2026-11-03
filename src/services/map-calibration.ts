import type { GeoPoint, MapPoint } from '@/types/domain';

export const MAP_SIZE = { width: 1000, height: 1400 };

export interface ControlPoint {
  geo: GeoPoint;
  map: MapPoint;
}

export type ControlPoints = [ControlPoint, ControlPoint, ControlPoint];

/**
 * Tres puntos reales del campus medidos sobre la ilustración final.
 * Mientras sea null, la app usa SIMULATED_POSITION en lugar del GPS.
 */
export const CAMPUS_CONTROL_POINTS: ControlPoints | null = null;

export const SIMULATED_POSITION: MapPoint = { x: 500, y: 560 };

/** Convierte GPS a píxeles con una transformación afín de tres puntos no colineales. */
export function geoToMap(point: GeoPoint, [a, b, c]: ControlPoints): MapPoint {
  const det = (b.geo.lng - a.geo.lng) * (c.geo.lat - a.geo.lat) - (c.geo.lng - a.geo.lng) * (b.geo.lat - a.geo.lat);
  const u =
    ((point.lng - a.geo.lng) * (c.geo.lat - a.geo.lat) - (c.geo.lng - a.geo.lng) * (point.lat - a.geo.lat)) / det;
  const v =
    ((b.geo.lng - a.geo.lng) * (point.lat - a.geo.lat) - (point.lng - a.geo.lng) * (b.geo.lat - a.geo.lat)) / det;

  return {
    x: a.map.x + u * (b.map.x - a.map.x) + v * (c.map.x - a.map.x),
    y: a.map.y + u * (b.map.y - a.map.y) + v * (c.map.y - a.map.y),
  };
}
