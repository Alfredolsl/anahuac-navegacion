import { describe, expect, test } from 'vitest';

import { BUILDINGS } from '@/data/buildings.mock';
import { INITIAL_FEATURED_IDS, INITIAL_RECENT_IDS, PLACES } from '@/data/places.mock';
import { describePlaceBuilding, describePlaceLocation, filterPlaces } from '@/services/places.service';

describe('datos de ejemplo', () => {
  test('los ids son únicos y todo apunta a algo que existe', () => {
    const ids = PLACES.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of [...INITIAL_RECENT_IDS, ...INITIAL_FEATURED_IDS]) expect(ids).toContain(id);
    for (const place of PLACES) expect(BUILDINGS.map(({ id }) => id)).toContain(place.buildingId);
  });

  test('las listas iniciales no repiten lugares', () => {
    expect(new Set(INITIAL_RECENT_IDS).size).toBe(INITIAL_RECENT_IDS.length);
    expect(new Set(INITIAL_FEATURED_IDS).size).toBe(INITIAL_FEATURED_IDS.length);
  });
});

describe('places.service', () => {
  const salon132 = PLACES.find(({ id }) => id === 'salon-132')!;

  test('describe edificio y piso', () => {
    expect(describePlaceBuilding(salon132)).toBe('Edificio 1');
    expect(describePlaceLocation(salon132)).toBe('Edificio 1, Piso 3');
  });

  test('busca sin distinguir mayúsculas ni acentos', () => {
    const names = (query: string) => filterPlaces(PLACES, query).map(({ name }) => name);
    expect(names('computo')).toEqual(['Salón de cómputo 1']);
    expect(names('SALÓN 132')).toEqual(['Salón 132']);
    expect(names('talleres')).toContain('Taller de maderas');
    expect(names('no existe')).toEqual([]);
  });
});
