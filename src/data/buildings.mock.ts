import type { Building } from '@/types/domain';

/** Coordenadas alineadas con public/map/campus-placeholder.svg. */
export const BUILDINGS: Building[] = [
  { id: 'edificio-1', name: 'Edificio 1', floors: ['PB', '1', '2', '3'], map: { x: 250, y: 350 } },
  { id: 'edificio-2', name: 'Edificio 2', floors: ['PB', '1', '2', '3'], map: { x: 500, y: 200 } },
  { id: 'edificio-3', name: 'Edificio 3', floors: ['PB', '1', '2', '3'], map: { x: 740, y: 350 } },
  { id: 'edificio-4', name: 'Edificio 4', floors: ['PB', '1', '2'], map: { x: 740, y: 760 } },
  { id: 'contabilidad', name: 'Edificio de contabilidad', floors: ['PB', '1'], map: { x: 250, y: 760 } },
  { id: 'talleres', name: 'Talleres', floors: ['PB'], map: { x: 250, y: 1130 } },
  { id: 'cafeteria', name: 'Cafetería', floors: ['PB'], map: { x: 740, y: 1130 } },
];
