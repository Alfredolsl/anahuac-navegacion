/*
 * Ruta interior: del acceso principal (o de la escalera, en pisos altos) a la puerta de un espacio.
 *
 * La puerta no se captura a mano: está donde el cuarto toca un pasillo (`kind: 'hall'`). Desde un punto
 * frente a ella se busca el tramo más cercano de la red de pasillos del piso (`plan.walk`) y se camina por
 * la red con Dijkstra. Las coordenadas son las del plano; el norte está arriba.
 */
import type { FloorPlan, PlanPoint, PlanRoom } from '@/data/floor-plans';

export interface IndoorRoute {
  /** Trazo de la ruta, del inicio a la puerta, sin puntos intermedios en línea recta. */
  points: PlanPoint[];
  door: PlanPoint;
  /** Indicaciones en texto, en orden. */
  steps: string[];
}

interface Door {
  at: PlanPoint;
  /** Punto dentro del pasillo, justo frente a la puerta. */
  front: PlanPoint;
}

/** Distancia máxima entre el muro del cuarto y el del pasillo para considerarlos pegados. */
const TOUCH = 10;
/** Separación entre la puerta y el punto frente a ella. */
const FRONT = 18;
/** Ancho mínimo de muro compartido para que quepa una puerta. */
const MIN_SHARED = 20;
/** Los tramos más cortos que esto no merecen indicación (p. ej., salir de la escalera al pasillo). */
const MIN_LEG = 80;

type Direction = 'norte' | 'sur' | 'este' | 'oeste';

const dist = (a: PlanPoint, b: PlanPoint): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
const same = (a: PlanPoint, b: PlanPoint): boolean => dist(a, b) < 1;

function shared(a0: number, a1: number, b0: number, b1: number): [number, number] | null {
  const from = Math.max(a0, b0);
  const to = Math.min(a1, b1);
  return to - from >= MIN_SHARED ? [from, to] : null;
}

/** Puerta del cuarto: al centro del muro más largo que comparte con un pasillo. */
export function doorOf(room: PlanRoom, plan: FloorPlan): Door | null {
  let best: { door: Door; length: number } | null = null;
  const consider = (span: [number, number] | null, make: (mid: number) => Door): void => {
    if (!span) return;
    const length = span[1] - span[0];
    if (!best || length > best.length) best = { door: make((span[0] + span[1]) / 2), length };
  };

  for (const hall of plan.rooms) {
    if (hall.kind !== 'hall' || hall.id === room.id) continue;
    const xs = shared(room.x, room.x + room.w, hall.x, hall.x + hall.w);
    const ys = shared(room.y, room.y + room.h, hall.y, hall.y + hall.h);
    const roomBottom = room.y + room.h;
    const roomRight = room.x + room.w;
    const hallBottom = hall.y + hall.h;
    const hallRight = hall.x + hall.w;

    if (Math.abs(roomBottom - hall.y) <= TOUCH) {
      consider(xs, (x) => ({ at: [x, (roomBottom + hall.y) / 2], front: [x, hall.y + FRONT] }));
    }
    if (Math.abs(hallBottom - room.y) <= TOUCH) {
      consider(xs, (x) => ({ at: [x, (hallBottom + room.y) / 2], front: [x, hallBottom - FRONT] }));
    }
    if (Math.abs(roomRight - hall.x) <= TOUCH) {
      consider(ys, (y) => ({ at: [(roomRight + hall.x) / 2, y], front: [hall.x + FRONT, y] }));
    }
    if (Math.abs(hallRight - room.x) <= TOUCH) {
      consider(ys, (y) => ({ at: [(hallRight + room.x) / 2, y], front: [hallRight - FRONT, y] }));
    }
  }
  return (best as { door: Door } | null)?.door ?? null;
}

function project(p: PlanPoint, a: PlanPoint, b: PlanPoint): PlanPoint {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2));
  return [a[0] + t * dx, a[1] + t * dy];
}

/** Camino más corto entre nodos de la red (Dijkstra; las redes son de unos cuantos nodos). */
function shortestPaths(plan: FloorPlan): { cost: Record<string, number>; prev: Record<string, string> } {
  const { nodes, edges, start } = plan.walk!;
  const cost: Record<string, number> = { [start]: 0 };
  const prev: Record<string, string> = {};
  const pending = new Set(Object.keys(nodes));
  while (pending.size > 0) {
    let current: string | null = null;
    for (const id of pending)
      if (cost[id] !== undefined && (current === null || cost[id] < cost[current])) current = id;
    if (current === null) break;
    pending.delete(current);
    for (const [a, b] of edges) {
      const next = a === current ? b : b === current ? a : null;
      if (!next || !pending.has(next)) continue;
      const candidate = cost[current] + dist(nodes[current], nodes[next]);
      if (cost[next] === undefined || candidate < cost[next]) {
        cost[next] = candidate;
        prev[next] = current;
      }
    }
  }
  return { cost, prev };
}

function directionOf(a: PlanPoint, b: PlanPoint): Direction {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'oeste' : 'este';
  return dy < 0 ? 'norte' : 'sur';
}

const UNIT: Record<Direction, PlanPoint> = { norte: [0, -1], sur: [0, 1], este: [1, 0], oeste: [-1, 0] };
/** Lado derecho de quien camina hacia `d` (el eje y crece hacia abajo). */
const rightOf = (d: Direction): PlanPoint => [-UNIT[d][1], UNIT[d][0]];
const dot = (a: PlanPoint, b: PlanPoint): number => a[0] * b[0] + a[1] * b[1];

/** Quita puntos repetidos y los que quedan en línea recta entre sus vecinos. */
function simplify(points: PlanPoint[]): PlanPoint[] {
  const unique = points.filter((p, i) => i === 0 || !same(p, points[i - 1]));
  return unique.filter((p, i) => {
    if (i === 0 || i === unique.length - 1) return true;
    const [a, b] = [unique[i - 1], unique[i + 1]];
    const cross = (p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0]);
    return Math.abs(cross) > 1;
  });
}

/** `walk` va del inicio al punto del pasillo donde uno se desvía hacia la puerta. */
function describe(walk: PlanPoint[], door: PlanPoint, floor: string, placeName: string): string[] {
  const steps = [
    floor === 'PB'
      ? 'Entra por el acceso principal del edificio.'
      : `Entra por el acceso principal y sube por la escalera central al piso ${floor}.`,
  ];

  // Tramos seguidos en la misma dirección cuentan como uno.
  const legs: { direction: Direction; length: number }[] = [];
  for (let i = 1; i < walk.length; i++) {
    const length = dist(walk[i - 1], walk[i]);
    if (length < 1) continue;
    const direction = directionOf(walk[i - 1], walk[i]);
    const last = legs[legs.length - 1];
    if (last?.direction === direction) last.length += length;
    else legs.push({ direction, length });
  }

  let heading: Direction | null = null;
  for (const leg of legs.filter(({ length }) => length >= MIN_LEG)) {
    if (heading === null) {
      steps.push(`Camina hacia el ${leg.direction}.`);
    } else {
      const turn = dot(UNIT[leg.direction], rightOf(heading)) > 0 ? 'derecha' : 'izquierda';
      steps.push(`Gira a la ${turn} y sigue hacia el ${leg.direction}.`);
    }
    heading = leg.direction;
  }

  const turnOff = walk[walk.length - 1];
  const toDoor: PlanPoint = [door[0] - turnOff[0], door[1] - turnOff[1]];
  let side = 'al frente';
  if (heading) {
    const ahead = dot(toDoor, UNIT[heading]);
    const right = dot(toDoor, rightOf(heading));
    if (Math.abs(right) > ahead) side = right > 0 ? 'a tu derecha' : 'a tu izquierda';
  }
  steps.push(`${placeName} queda ${side}.`);
  return steps;
}

/** Ruta al espacio `placeId` en este piso, o null si el piso no tiene red o el espacio no da a un pasillo. */
export function indoorRoute(plan: FloorPlan, floor: string, placeId: string, placeName: string): IndoorRoute | null {
  const room = plan.rooms.find((r) => r.placeId === placeId);
  if (!room || !plan.walk) return null;
  const door = doorOf(room, plan);
  if (!door) return null;

  const { nodes, edges } = plan.walk;
  const { cost, prev } = shortestPaths(plan);

  // Tramo de la red más cercano al frente de la puerta, y por cuál de sus extremos conviene llegar.
  let best: { node: string; entry: PlanPoint; total: number; reach: number } | null = null;
  for (const [a, b] of edges) {
    const entry = project(door.front, nodes[a], nodes[b]);
    const reach = dist(entry, door.front);
    for (const node of [a, b]) {
      if (cost[node] === undefined) continue;
      const total = cost[node] + dist(nodes[node], entry);
      if (!best || reach < best.reach - 1 || (Math.abs(reach - best.reach) <= 1 && total < best.total)) {
        best = { node, entry, total, reach };
      }
    }
  }
  if (!best) return null;

  const path: PlanPoint[] = [];
  for (let id: string | undefined = best.node; id !== undefined; id = prev[id]) path.unshift(nodes[id]);
  path.push(best.entry);
  const steps = describe(path, door.at, floor, placeName);
  // Llega al frente de la puerta en escuadra, no en diagonal.
  const last = path[path.length - 1];
  if (Math.abs(last[0] - door.front[0]) > 1 && Math.abs(last[1] - door.front[1]) > 1) {
    path.push(Math.abs(nodes[best.node][1] - last[1]) < 1 ? [door.front[0], last[1]] : [last[0], door.front[1]]);
  }
  path.push(door.front);

  return {
    points: simplify([...path, door.at]),
    door: door.at,
    steps,
  };
}
