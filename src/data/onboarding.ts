export interface OnboardingStep {
  title: string;
  description: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    title: 'Ubícate con facilidad',
    description: 'Explora edificios, instalaciones, y servicios dentro del campus.',
  },
  {
    title: 'Encuentra cualquier lugar',
    description: 'Busca salones, oficinas, talleres, y servicios por nombre o categoría.',
  },
  {
    title: 'Llega paso a paso',
    description: 'Sigue la ruta más corta con indicaciones claras durante tu recorrido.',
  },
  {
    title: 'Aprovecha mejor tu tiempo',
    description: 'Consulta salones y espacios disponibles antes de caminar hasta ellos.',
  },
];
