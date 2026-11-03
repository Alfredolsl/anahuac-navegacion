import type { RouteLocationNormalized } from 'vue-router';

import { useSessionStore, type EntryStep } from '@/stores/session';

declare module 'vue-router' {
  interface RouteMeta {
    /** Paso del flujo de entrada al que pertenece. Sin valor, requiere el flujo terminado. */
    step?: EntryStep;
    /** Accesible sin importar el progreso (galería de desarrollo). */
    public?: boolean;
    /** Título de una pantalla provisional. */
    title?: string;
  }
}

const STEP_HOME: Record<EntryStep, string> = {
  onboarding: '/onboarding',
  auth: '/login',
  permission: '/permiso-ubicacion',
  done: '/tabs/mapa',
};

/** Devuelve la ruta a la que redirigir, o undefined si la navegación puede seguir. */
export function resolveRedirect(routeStep: EntryStep | undefined, currentStep: EntryStep): string | undefined {
  return (routeStep ?? 'done') === currentStep ? undefined : STEP_HOME[currentStep];
}

export async function entryGuard(to: RouteLocationNormalized): Promise<string | undefined> {
  if (to.meta.public) return undefined;
  const session = useSessionStore();
  await session.hydrate();
  return resolveRedirect(to.meta.step, session.step);
}
