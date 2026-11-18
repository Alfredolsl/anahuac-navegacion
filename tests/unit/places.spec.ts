import { describe, expect, test } from 'vitest';

import { BUILDINGS } from '@/data/buildings.mock';
import { INITIAL_FEATURED_IDS, INITIAL_RECENT_IDS, PLACES } from '@/data/places.mock';
import {
  describePlaceBuilding,
  describePlaceLocation,
  filterPlaces,
  getBuilding,
  placesInBuilding,
  walkingMinutes,
} from '@/services/places.service';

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

  test('lista los lugares de un edificio por piso y nombre', () => {
    const names = placesInBuilding(PLACES, 'edificio-1').map(({ name }) => name);
    expect(names[0]).toBe('Baños');
    expect(names.slice(-4)).toEqual(['Cámara de Gesell', 'Salón 132', 'Salón 133', 'Salón de confección']);
    expect(placesInBuilding(PLACES, 'no-existe')).toEqual([]);
  });

  test('todos los edificios tienen al menos un lugar', () => {
    for (const { id } of BUILDINGS) expect(placesInBuilding(PLACES, id).length).toBeGreaterThan(0);
  });

  test('estima minutos caminando', () => {
    expect(walkingMinutes(0)).toBe(1);
    expect(walkingMinutes(80)).toBe(1);
    expect(walkingMinutes(81)).toBe(2);
    expect(walkingMinutes(470)).toBe(6);
  });

  test('encuentra edificios por id', () => {
    expect(getBuilding('talleres')?.name).toBe('Talleres');
    expect(getBuilding('no-existe')).toBeUndefined();
  });

  test('busca sin distinguir mayúsculas ni acentos', () => {
    const names = (query: string) => filterPlaces(PLACES, query).map(({ name }) => name);
    expect(names('computo')).toEqual(['Salón de cómputo 1']);
    expect(names('SALÓN 132')).toEqual(['Salón 132']);
    expect(names('talleres')).toContain('Taller de maderas');
    expect(names('no existe')).toEqual([]);
  });
});
