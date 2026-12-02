/*
 * Planos de piso, redibujados a partir de los croquis del equipo (Downloads/croquis_*.svg, con los nombres
 * de las imágenes rotuladas). Coordenadas en las unidades de esos croquis; cada piso tiene su propio viewBox.
 *
 * Los cuartos rotulados solo como "Salón" u "Oficinas" no enlazan a ningún lugar hasta saber cuáles son.
 */

export type PlanRoomKind = 'space' | 'stairs' | 'restroom' | 'hall' | 'other';

export interface PlanRoom {
  id: string;
  kind: PlanRoomKind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Texto en el plano (corto). Si falta y hay placeId, se usa el nombre del lugar. */
  label?: string;
  /** Lugar de la app al que corresponde: tocarlo lo resalta y permite abrir su detalle. */
  placeId?: string;
  /** Rotula en vertical (cuartos angostos y altos). */
  vertical?: boolean;
}

export type PlanPoint = [x: number, y: number];

/**
 * Red de pasillos por donde se camina dentro del piso (para la ruta interior). Las puertas de los cuartos
 * no se capturan: se calculan donde el cuarto toca un pasillo (`kind: 'hall'`).
 */
export interface WalkGraph {
  /** Nodo donde empieza la ruta en este piso: el acceso principal en PB, la escalera en los demás. */
  start: string;
  nodes: Record<string, PlanPoint>;
  edges: [from: string, to: string][];
}

export interface FloorPlan {
  /** x, y, ancho y alto del área visible. */
  viewBox: [number, number, number, number];
  rooms: PlanRoom[];
  walk?: WalkGraph;
}

const PLANTA_BAJA: FloorPlan = {
  viewBox: [70, 75, 1435, 605],
  rooms: [
    { id: 'pb-norte-oeste', kind: 'other', x: 88, y: 90, w: 577, h: 168 },
    { id: 'pb-norte-centro', kind: 'other', x: 672, y: 90, w: 236, h: 88 },
    { id: 'pb-escalera-norte', kind: 'stairs', x: 672, y: 178, w: 236, h: 80 },
    { id: 'pb-norte-este', kind: 'other', x: 915, y: 90, w: 573, h: 168 },
    { id: 'pb-pasillo-oeste', kind: 'other', x: 88, y: 262, w: 217, h: 68 },
    { id: 'pb-oficinas-oeste', kind: 'space', x: 305, y: 262, w: 175, h: 68, label: 'Oficinas' },
    { id: 'pb-cae', kind: 'space', x: 480, y: 262, w: 185, h: 68, placeId: 'cae', label: 'CAE' },
    { id: 'pb-vestibulo-escalera', kind: 'hall', x: 665, y: 262, w: 250, h: 68 },
    { id: 'pb-este-1', kind: 'other', x: 918, y: 262, w: 186, h: 68 },
    { id: 'pb-oficinas-este', kind: 'space', x: 1104, y: 262, w: 176, h: 68, label: 'Oficinas' },
    { id: 'pb-este-2', kind: 'other', x: 1280, y: 262, w: 208, h: 68 },
    {
      id: 'pb-juicios',
      kind: 'space',
      x: 88,
      y: 333,
      w: 125,
      h: 335,
      placeId: 'sala-juicios-orales',
      label: 'Juicios orales',
      vertical: true,
    },
    {
      id: 'pb-fisioterapia',
      kind: 'space',
      x: 216,
      y: 333,
      w: 449,
      h: 129,
      placeId: 'clinica-fisioterapia',
      label: 'Fisioterapia',
    },
    { id: 'pb-escalera', kind: 'stairs', x: 672, y: 333, w: 236, h: 129 },
    { id: 'pb-wc-1', kind: 'restroom', x: 915, y: 333, w: 77, h: 129 },
    { id: 'pb-wc-2', kind: 'restroom', x: 992, y: 333, w: 83, h: 129 },
    { id: 'pb-este-3', kind: 'other', x: 1078, y: 333, w: 292, h: 129 },
    {
      id: 'pb-sutton',
      kind: 'space',
      x: 1372,
      y: 333,
      w: 116,
      h: 335,
      placeId: 'salon-sutton',
      label: 'Sutton',
      vertical: true,
    },
    { id: 'pb-vestibulo', kind: 'hall', x: 216, y: 465, w: 1152, h: 203 },
  ],
  // Se supone el acceso principal al centro del muro sur del vestíbulo, y que al pasillo de CAE se llega
  // rodeando la escalera por el oriente. Ajustar si el croquis dice otra cosa.
  walk: {
    start: 'acceso',
    nodes: {
      acceso: [790, 662],
      centro: [790, 566],
      oeste: [232, 566],
      este: [1352, 566],
      rodeo: [911, 566],
      rodeoNorte: [911, 296],
      cae: [680, 296],
    },
    edges: [
      ['acceso', 'centro'],
      ['centro', 'oeste'],
      ['centro', 'rodeo'],
      ['rodeo', 'este'],
      ['rodeo', 'rodeoNorte'],
      ['rodeoNorte', 'cae'],
    ],
  },
};

const PISO_1: FloorPlan = {
  viewBox: [55, 55, 1488, 625],
  rooms: [
    { id: 'p1-norte', kind: 'other', x: 70, y: 66, w: 1458, h: 174 },
    { id: 'p1-oficinas-oeste', kind: 'space', x: 70, y: 243, w: 133, h: 422, label: 'Oficinas', vertical: true },
    { id: 'p1-121', kind: 'space', x: 205, y: 243, w: 213, h: 214, placeId: 'salon-121', label: 'Salón 121' },
    { id: 'p1-122', kind: 'space', x: 420, y: 243, w: 255, h: 214, placeId: 'salon-122', label: 'Salón 122' },
    { id: 'p1-escalera', kind: 'stairs', x: 677, y: 243, w: 253, h: 214 },
    { id: 'p1-joyeria', kind: 'space', x: 932, y: 243, w: 248, h: 214, placeId: 'lab-joyeria', label: 'Joyería' },
    { id: 'p1-cisco', kind: 'space', x: 1182, y: 243, w: 228, h: 214, placeId: 'salon-cisco', label: 'CISCO' },
    { id: 'p1-este-1', kind: 'other', x: 1412, y: 243, w: 116, h: 127 },
    { id: 'p1-oficinas-este', kind: 'space', x: 1412, y: 370, w: 116, h: 155, label: 'Oficinas', vertical: true },
    { id: 'p1-este-2', kind: 'other', x: 1412, y: 525, w: 116, h: 140 },
    { id: 'p1-pasillo', kind: 'hall', x: 205, y: 460, w: 1205, h: 205 },
  ],
  walk: {
    start: 'escalera',
    nodes: { escalera: [803, 462], centro: [803, 530], oeste: [222, 530], este: [1393, 530] },
    edges: [
      ['escalera', 'centro'],
      ['centro', 'oeste'],
      ['centro', 'este'],
    ],
  },
};

const PISO_2: FloorPlan = {
  viewBox: [55, 65, 1485, 630],
  rooms: [
    { id: 'p2-norte', kind: 'other', x: 70, y: 80, w: 1454, h: 175 },
    {
      id: 'p2-prototipado',
      kind: 'space',
      x: 70,
      y: 258,
      w: 133,
      h: 145,
      placeId: 'lab-prototipado',
      label: 'Prototipado',
    },
    // Entre Prototipado y Modas no hay salón: un pasillo une Prototipado con el pasillo principal.
    { id: 'p2-oeste-muro', kind: 'other', x: 70, y: 403, w: 73, h: 150 },
    { id: 'p2-pasillo-prototipado', kind: 'hall', x: 143, y: 403, w: 60, h: 150 },
    { id: 'p2-modas', kind: 'space', x: 70, y: 553, w: 133, h: 127, placeId: 'lab-modas', label: 'Modas' },
    {
      id: 'p2-gesell',
      kind: 'space',
      x: 205,
      y: 258,
      w: 192,
      h: 210,
      placeId: 'camara-gesell',
      label: 'Cámara Gesell',
    },
    { id: 'p2-131', kind: 'space', x: 397, y: 258, w: 138, h: 210, placeId: 'salon-131', label: '131' },
    { id: 'p2-132', kind: 'space', x: 535, y: 258, w: 138, h: 210, placeId: 'salon-132', label: '132' },
    { id: 'p2-escalera', kind: 'stairs', x: 675, y: 258, w: 253, h: 210 },
    { id: 'p2-wc-1', kind: 'restroom', x: 930, y: 258, w: 67, h: 210 },
    { id: 'p2-wc-2', kind: 'restroom', x: 997, y: 258, w: 71, h: 210 },
    { id: 'p2-ceramica', kind: 'space', x: 1070, y: 258, w: 155, h: 210, placeId: 'lab-ceramica', label: 'Cerámica' },
    { id: 'p2-salon-centro', kind: 'space', x: 1227, y: 258, w: 178, h: 210, label: 'Salón' },
    { id: 'p2-salon-este-1', kind: 'space', x: 1408, y: 258, w: 116, h: 114, label: 'Salón' },
    { id: 'p2-salon-este-2', kind: 'space', x: 1408, y: 372, w: 116, h: 160, label: 'Salón' },
    { id: 'p2-salon-este-3', kind: 'space', x: 1408, y: 532, w: 116, h: 148, label: 'Salón' },
    { id: 'p2-pasillo', kind: 'hall', x: 205, y: 470, w: 1200, h: 210 },
  ],
  walk: {
    start: 'escalera',
    nodes: {
      escalera: [801, 471],
      centro: [801, 540],
      oeste: [222, 540],
      este: [1388, 540],
      prototipado: [173, 540],
      prototipadoNorte: [173, 418],
    },
    edges: [
      ['escalera', 'centro'],
      ['centro', 'oeste'],
      ['centro', 'este'],
      ['oeste', 'prototipado'],
      ['prototipado', 'prototipadoNorte'],
    ],
  },
};

/** Planos por edificio y piso ('PB', '1', '2'…). Por ahora solo el Edificio 1. */
export const FLOOR_PLANS: Record<string, Record<string, FloorPlan>> = {
  'edificio-1': { PB: PLANTA_BAJA, '1': PISO_1, '2': PISO_2 },
};

export function floorPlanFor(buildingId: string, floor: string): FloorPlan | null {
  return FLOOR_PLANS[buildingId]?.[floor] ?? null;
}
