import { describe, expect, test } from 'vitest';

import { FLOOR_PLANS } from '@/data/floor-plans';
import { PLACES } from '@/data/places.mock';
import { doorOf, indoorRoute } from '@/services/indoor-route.service';

const edificio1 = FLOOR_PLANS['edificio-1'];
const nameOf = (id: string): string => PLACES.find((p) => p.id === id)!.name;
const route = (floor: string, id: string) => indoorRoute(edificio1[floor], floor, id, nameOf(id));

describe('ruta interior', () => {
  test('la puerta queda en el muro que el cuarto comparte con el pasillo', () => {
    const plan = edificio1['2'];
    const salon = plan.rooms.find((r) => r.placeId === 'salon-132')!;
    expect(doorOf(salon, plan)).toEqual({ at: [604, 469], front: [604, 488] });
  });

  test('en pisos altos parte de la escalera, recorre el pasillo y dice de qué lado queda', () => {
    const r = route('2', 'salon-132')!;
    expect(r.points[0]).toEqual([801, 471]);
    expect(r.points.at(-1)).toEqual([604, 469]);
    expect(r.steps).toEqual([
      'Entra por el acceso principal y sube por la escalera central al piso 2.',
      'Camina hacia el oeste.',
      'Salón 132 queda a tu derecha.',
    ]);
  });

  test('en planta baja parte del acceso principal y avisa cada vuelta', () => {
    const r = route('PB', 'cae')!;
    expect(r.points[0]).toEqual([790, 662]);
    expect(r.steps[0]).toBe('Entra por el acceso principal del edificio.');
    expect(r.steps).toContain('Gira a la derecha y sigue hacia el este.');
    expect(r.steps.at(-1)).toMatch(/queda al frente\.$/);
  });

  test('desviarse del pasillo hacia la puerta no cuenta como vuelta', () => {
    expect(route('PB', 'clinica-fisioterapia')!.steps.slice(1)).toEqual([
      'Camina hacia el norte.',
      'Gira a la izquierda y sigue hacia el oeste.',
      'Clínica de fisioterapia queda a tu derecha.',
    ]);
  });

  test('el trazo solo usa tramos horizontales o verticales', () => {
    for (const [floor, plan] of Object.entries(edificio1)) {
      for (const room of plan.rooms.filter((r) => r.placeId)) {
        const r = route(floor, room.placeId!);
        if (!r) continue;
        for (let i = 1; i < r.points.length; i++) {
          const [a, b] = [r.points[i - 1], r.points[i]];
          expect(Math.min(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]))).toBeLessThan(1);
        }
      }
    }
  });

  test('Prototipado se alcanza por su pasillo propio, entre él y Modas', () => {
    const r = route('2', 'lab-prototipado')!;
    expect(r.points.at(-1)).toEqual([173, 403]);
    expect(r.steps.slice(1)).toEqual([
      'Camina hacia el oeste.',
      'Gira a la derecha y sigue hacia el norte.',
      'Laboratorio de prototipado queda al frente.',
    ]);
  });

  test('un espacio que no toca ningún pasillo queda sin ruta', () => {
    const plan = edificio1['2'];
    const aislado = { ...plan, rooms: plan.rooms.filter((r) => r.id !== 'p2-pasillo-prototipado') };
    expect(indoorRoute(aislado, '2', 'lab-prototipado', 'Prototipado')).toBeNull();
  });

  test('todos los espacios enlazados del Edificio 1 tienen ruta', () => {
    const sinRuta = Object.entries(edificio1).flatMap(([floor, plan]) =>
      plan.rooms.filter((r) => r.placeId && !route(floor, r.placeId)).map((r) => r.placeId),
    );
    expect(sinRuta).toEqual([]);
  });
});
