import { describe, expect, test } from 'vitest';

import { BUILDINGS } from '@/data/buildings.mock';
import { INITIAL_FEATURED_IDS, INITIAL_RECENT_IDS, PLACES } from '@/data/places.mock';
import {
  describePlaceBuilding,
  describePlaceLocation,
  filterPlaces,
  getBuilding,
  placesInBuilding,
  placesOnFloor,
  sortByDistance,
  distanceTo,
  formatDistance,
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
    expect(describePlaceLocation(salon132)).toBe('Edificio 1, Piso 2');
  });

  test('lista los lugares de un edificio por piso y nombre', () => {
    const names = placesInBuilding(PLACES, 'edificio-1').map(({ name }) => name);
    expect(names).toHaveLength(25);
    expect(names.slice(0, 5)).toEqual([
      'Atención preuniversitaria',
      'CAE',
      'Clínica de fisioterapia',
      'Sala de juicios orales',
      'Salón Sutton',
    ]);
    expect(names.slice(-3)).toEqual(['Salón 133', 'Salón 135', 'Salón 136']);
    expect(placesInBuilding(PLACES, 'no-existe')).toEqual([]);
  });

  test('todos los edificios tienen al menos un lugar', () => {
    for (const { id } of BUILDINGS) expect(placesInBuilding(PLACES, id).length).toBeGreaterThan(0);
  });

  test('filtra los espacios de un piso, con PB para los lugares sin piso', () => {
    const names = (building: string, floor: string) => placesOnFloor(PLACES, building, floor).map(({ name }) => name);
    // Según los croquis: Joyería en el piso 1 y Cerámica en el 2.
    expect(names('edificio-1', '1')).toContain('Laboratorio de Joyería');
    expect(names('edificio-1', '1')).not.toContain('Laboratorio de Cerámica');
    expect(names('edificio-1', '2')).toEqual(
      expect.arrayContaining(['Laboratorio de Cerámica', 'Laboratorio de modas']),
    );
    expect(names('edificio-1', 'PB')).toEqual([
      'Clínica de fisioterapia',
      'Sala de juicios orales',
      'Salón Sutton',
      'Atención preuniversitaria',
      'CAE',
    ]);
    expect(names('cafeteria', 'PB')).toEqual(['Cafetería', 'Starbucks']);
    expect(names('edificio-1', '9')).toEqual([]);
  });

  test('mide la distancia real desde el usuario', () => {
    const cafeteria = { lat: 21.062289, lng: -86.843533 };
    expect(distanceTo(cafeteria, salon132)).toBeCloseTo(77.9, 0);
    expect(distanceTo(null, salon132)).toBeNull();
    const pending = PLACES.find(({ id }) => id === 'salon-4d-ai-lab')!;
    expect(distanceTo(cafeteria, pending)).toBeNull();
  });

  test('formatea distancias redondeadas a 5 m', () => {
    expect(formatDistance(0)).toBe('5 m');
    expect(formatDistance(77.9)).toBe('80 m');
    expect(formatDistance(152)).toBe('150 m');
    expect(formatDistance(1234)).toBe('1.2 km');
  });

  test('ordena por cercanía; sin posición, por nombre', () => {
    const floor2 = placesOnFloor(PLACES, 'edificio-1', '2');
    const cafeteria = { lat: 21.062289, lng: -86.843533 };
    expect(sortByDistance(floor2, cafeteria)[0].name).toBe('Escuela Internacional de Biotecnología');
    expect(sortByDistance(floor2, cafeteria).at(-1)!.name).toBe('Cámara Gesell');
    expect(sortByDistance(floor2, null)[0].name).toBe('Cámara Gesell');
    expect(sortByDistance(floor2, null)[1].name).toBe('Escuela Internacional de Biotecnología');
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
