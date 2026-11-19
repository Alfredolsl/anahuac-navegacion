import { describe, expect, test } from 'vitest';

import { BUILDINGS } from '@/data/buildings.mock';
import { PLACES } from '@/data/places.mock';
import { CAMPUS_CENTER, distanceMeters, isOnCampus } from '@/services/campus';

describe('campus', () => {
  test('el centro y todos los edificios y lugares ubicados caen dentro del campus', () => {
    expect(isOnCampus(CAMPUS_CENTER)).toBe(true);
    for (const { name, geo } of [...BUILDINGS, ...PLACES]) {
      if (geo) expect(isOnCampus(geo), name).toBe(true);
    }
  });

  test('un lugar tiene ubicación solo si su edificio la tiene, y queda a menos de 40 m de él', () => {
    for (const place of PLACES) {
      const building = BUILDINGS.find(({ id }) => id === place.buildingId)!;
      expect(place.geo === null, place.name).toBe(building.geo === null);
      if (place.geo && building.geo) expect(distanceMeters(place.geo, building.geo), place.name).toBeLessThan(40);
    }
  });

  test('los edificios identificados en OpenStreetMap tienen ubicación', () => {
    const located = BUILDINGS.filter(({ geo }) => geo).map(({ id }) => id);
    expect(located).toEqual(['edificio-1', 'edificio-2', 'edificio-3', 'contabilidad', 'cafeteria']);
  });

  test('detecta puntos fuera del campus', () => {
    // Zona hotelera de Cancún, a varios kilómetros.
    expect(isOnCampus({ lat: 21.1333, lng: -86.7466 })).toBe(false);
  });

  test('calcula distancias en metros', () => {
    expect(distanceMeters(CAMPUS_CENTER, CAMPUS_CENTER)).toBe(0);
    // 0.001° de latitud ≈ 111 m en cualquier lugar.
    const north = { lat: CAMPUS_CENTER.lat + 0.001, lng: CAMPUS_CENTER.lng };
    expect(distanceMeters(CAMPUS_CENTER, north)).toBeCloseTo(111.2, 0);
  });
});
