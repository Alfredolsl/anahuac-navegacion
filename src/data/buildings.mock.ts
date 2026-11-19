import type { Building } from '@/types/domain';

/**
 * Centro de cada edificio, calculado de su huella en OpenStreetMap (© colaboradores de OpenStreetMap, ODbL):
 * - Edificio 1: way 1581569693 (contorno de la fila de siete módulos).
 * - Edificio 2 · Le Cordon Bleu: way 1581569691 (3 niveles).
 * - Edificio 3 · Negocios: way 1581569692 (4 niveles).
 * - Edificio de contabilidad: way 1581569694.
 * - Cafetería (con Starbucks): way 532221211.
 * null = ubicación por confirmar: el edificio no está dibujado en OpenStreetMap y no se muestra en el mapa.
 */
export const BUILDINGS: Building[] = [
  { id: 'edificio-1', name: 'Edificio 1', floors: ['PB', '1', '2'], geo: { lat: 21.06245, lng: -86.844094 } },
  { id: 'edificio-2', name: 'Edificio 2', floors: ['PB', '1', '2', '3'], geo: { lat: 21.06192, lng: -86.842638 } },
  { id: 'edificio-3', name: 'Edificio 3', floors: ['PB', '1', '2', '3'], geo: { lat: 21.061593, lng: -86.842571 } },
  { id: 'edificio-4', name: 'Edificio 4', floors: ['PB', '1', '2'], geo: null },
  {
    id: 'contabilidad',
    name: 'Edificio de contabilidad',
    floors: ['PB', '1'],
    geo: { lat: 21.062062, lng: -86.844093 },
  },
  { id: 'talleres', name: 'Talleres', floors: ['PB'], geo: null },
  { id: 'cafeteria', name: 'Cafetería', floors: ['PB'], geo: { lat: 21.062289, lng: -86.843533 } },
];
