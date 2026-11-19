import type { IconName } from '@/components/ui/AppIcon.vue';
import type { GeoPoint } from '@/types/domain';

/**
 * Navegación versión 1: guía en línea recta hacia el destino. No sigue caminos porque los andadores
 * del campus no están dibujados en OpenStreetMap; cuando lo estén, aquí entra el cálculo de ruta.
 */

/** A esta distancia del destino se considera que el usuario llegó. Cubre el error típico del GPS. */
export const ARRIVAL_RADIUS_METERS = 15;

/** Movimiento mínimo entre dos lecturas para deducir hacia dónde camina el usuario. */
export const MIN_HEADING_STEP_METERS = 4;

const CARDINALS = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'];

/** Rumbo de a hacia b en grados (0 = norte, 90 = este). */
export function bearing(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLng = toRad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(toRad(b.lat));
  const x =
    Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) - Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export function cardinal(degrees: number): string {
  return CARDINALS[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];
}

export type Turn = 'straight' | 'right' | 'left' | 'back';

/** Giro necesario para pasar de caminar hacia `heading` a ir hacia `target` (ambos en grados). */
export function relativeTurn(heading: number, target: number): Turn {
  const delta = ((target - heading + 540) % 360) - 180; // −180…180, positivo = a la derecha
  if (Math.abs(delta) <= 30) return 'straight';
  if (Math.abs(delta) >= 150) return 'back';
  return delta > 0 ? 'right' : 'left';
}

export interface Instruction {
  icon: IconName;
  text: string;
  /** Rotación del ícono en grados, para la flecha que apunta hacia el destino (mapa con norte arriba). */
  rotate: number;
}

const TURNS: Record<Turn, Omit<Instruction, 'rotate'>> = {
  straight: { icon: 'arrow-up', text: 'Sigue derecho' },
  right: { icon: 'corner-up-right', text: 'Gira a la derecha' },
  left: { icon: 'corner-up-left', text: 'Gira a la izquierda' },
  back: { icon: 'undo-2', text: 'Da la vuelta' },
};

/**
 * Con rumbo conocido (el usuario se está moviendo) da un giro relativo;
 * sin rumbo, una dirección cardinal con una flecha orientada al destino.
 */
export function instructionFor(heading: number | null, target: number): Instruction {
  if (heading === null) return { icon: 'arrow-up', text: `Dirígete al ${cardinal(target)}`, rotate: target };
  return { ...TURNS[relativeTurn(heading, target)], rotate: 0 };
}

export function hasArrived(meters: number): boolean {
  return meters <= ARRIVAL_RADIUS_METERS;
}

export function formatMinutes(minutes: number): string {
  return minutes === 1 ? '1 minuto' : `${minutes} minutos`;
}
