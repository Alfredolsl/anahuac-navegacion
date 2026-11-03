import { describe, expect, test } from 'vitest';

import { geoToMap, type ControlPoints } from '@/services/map-calibration';

const points: ControlPoints = [
  { geo: { lat: 21.0, lng: -86.9 }, map: { x: 100, y: 900 } },
  { geo: { lat: 21.0, lng: -86.8 }, map: { x: 900, y: 900 } },
  { geo: { lat: 21.1, lng: -86.9 }, map: { x: 100, y: 100 } },
];

describe('geoToMap', () => {
  test('los puntos de control caen en su píxel', () => {
    for (const { geo, map } of points) {
      const result = geoToMap(geo, points);
      expect(result.x).toBeCloseTo(map.x);
      expect(result.y).toBeCloseTo(map.y);
    }
  });

  test('interpola un punto intermedio', () => {
    const result = geoToMap({ lat: 21.05, lng: -86.85 }, points);
    expect(result.x).toBeCloseTo(500);
    expect(result.y).toBeCloseTo(500);
  });
});
