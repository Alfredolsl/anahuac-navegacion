export interface FaqEntry {
  question: string;
  answer: string;
}

export interface SupportChannel {
  label: string;
  /** Enlace `mailto:`, `tel:` o `https:`. Mientras sea null, la app avisa que no está disponible. */
  href: string | null;
}

/** Las respuestas son texto provisional, pendiente de revisar con el contenido final. */
export const FAQ_ENTRIES: FaqEntry[] = [
  {
    question: '¿Cómo inicio una ruta?',
    answer: 'Escribe tu destino en "¿A dónde quieres ir?", elige un lugar de la lista y pulsa "Iniciar viaje".',
  },
  {
    question: '¿Cómo consulto un salón?',
    answer: 'Abre la pestaña Disponibilidad y filtra por edificio y tipo de espacio para ver si está libre.',
  },
  {
    question: 'Mi ubicación no aparece',
    answer:
      'Revisa que tu dispositivo tenga la ubicación encendida y que la app tenga permiso. Puedes comprobarlo en Perfil, dentro de "Estado de ubicación".',
  },
];

/** Datos de contacto pendientes de definir con la universidad. */
export const SUPPORT_CHANNELS: SupportChannel[] = [
  { label: 'Chat', href: null },
  { label: 'Correo', href: null },
  { label: 'Teléfono', href: null },
];
