import { describe, expect, test } from 'vitest';

import {
  bearing,
  cardinal,
  formatMinutes,
  hasArrived,
  instructionFor,
  relativeTurn,
} from '@/services/navigation.service';

const CAFETERIA = { lat: 21.062289, lng: -86.843533 };
const SALON_132 = { lat: 21.062433, lng: -86.844268 };

describe('navegación', () => {
  test('calcula el rumbo entre dos puntos', () => {
    expect(bearing(CAFETERIA, { lat: CAFETERIA.lat + 0.001, lng: CAFETERIA.lng })).toBeCloseTo(0, 0);
    expect(bearing(CAFETERIA, { lat: CAFETERIA.lat, lng: CAFETERIA.lng + 0.001 })).toBeCloseTo(90, 0);
    expect(bearing(CAFETERIA, { lat: CAFETERIA.lat - 0.001, lng: CAFETERIA.lng })).toBeCloseTo(180, 0);
    // Del la Cafetería al Salón 132: al oeste, un poco al norte.
    expect(bearing(CAFETERIA, SALON_132)).toBeCloseTo(282, 0);
  });

  test('traduce el rumbo a puntos cardinales', () => {
    expect(cardinal(0)).toBe('norte');
    expect(cardinal(44)).toBe('noreste');
    expect(cardinal(282)).toBe('oeste');
    expect(cardinal(359)).toBe('norte');
    expect(cardinal(-90)).toBe('oeste');
  });

  test('decide el giro según hacia dónde camina el usuario', () => {
    expect(relativeTurn(270, 282)).toBe('straight');
    expect(relativeTurn(0, 90)).toBe('right');
    expect(relativeTurn(0, 270)).toBe('left');
    expect(relativeTurn(350, 20)).toBe('straight');
    expect(relativeTurn(0, 180)).toBe('back');
  });

  test('sin rumbo da una dirección cardinal con flecha orientada', () => {
    expect(instructionFor(null, 282)).toEqual({ icon: 'arrow-up', text: 'Dirígete al oeste', rotate: 282 });
    expect(instructionFor(0, 90)).toEqual({ icon: 'corner-up-right', text: 'Gira a la derecha', rotate: 0 });
    expect(instructionFor(90, 270).text).toBe('Da la vuelta');
  });

  test('detecta la llegada a 15 m y formatea minutos', () => {
    expect(hasArrived(15)).toBe(true);
    expect(hasArrived(16)).toBe(false);
    expect(formatMinutes(1)).toBe('1 minuto');
    expect(formatMinutes(4)).toBe('4 minutos');
  });
});
