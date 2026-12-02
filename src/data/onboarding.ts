import type { IconName } from '@/components/ui/AppIcon.vue';

export interface OnboardingStep {
  icon: IconName;
  title: string;
  description: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    icon: 'map',
    title: 'Ubícate con facilidad',
    description: 'Explora edificios, instalaciones, y servicios dentro del campus.',
  },
  {
    icon: 'search',
    title: 'Encuentra cualquier lugar',
    description: 'Busca salones, oficinas, talleres, y servicios por nombre o categoría.',
  },
  {
    icon: 'corner-up-right',
    title: 'Llega paso a paso',
    description: 'Sigue la ruta más corta con indicaciones claras durante tu recorrido.',
  },
  {
    icon: 'clock',
    title: 'Aprovecha mejor tu tiempo',
    description: 'Consulta salones y espacios disponibles antes de caminar hasta ellos.',
  },
];
