import { Preferences } from '@capacitor/preferences';

/**
 * Reportes de error. Mientras no haya backend se guardan en el dispositivo con un folio consecutivo;
 * para enviarlos a un servidor o por correo, solo cambia `submitReport`.
 */

const STORAGE_KEY = 'anahuac.reports';

export const REPORT_TYPES = [
  'Ubicación incorrecta en el mapa',
  'Ruta o indicaciones incorrectas',
  'Información de un lugar',
  'Disponibilidad de un espacio',
  'Problema con la app',
  'Otro',
] as const;

export type ReportType = (typeof REPORT_TYPES)[number];

/** Del archivo adjunto solo se guardan sus datos; el archivo se subiría al conectar un backend. */
export interface ReportAttachment {
  name: string;
  type: string;
  size: number;
}

export interface ErrorReport {
  folio: string;
  type: ReportType;
  description: string;
  placeId: string | null;
  attachment: ReportAttachment | null;
  createdAt: string;
}

export const ATTACHMENT_TYPES = ['image/jpeg', 'image/png'];
export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;

/** Devuelve el mensaje de error del adjunto, o una cadena vacía si es válido. */
export function validateAttachment(file: Pick<ReportAttachment, 'type' | 'size'>): string {
  if (!ATTACHMENT_TYPES.includes(file.type)) return 'Adjunta una imagen JPG o PNG.';
  if (file.size > MAX_ATTACHMENT_BYTES) return 'La imagen debe pesar menos de 5 MB.';
  return '';
}

export function formatFolio(sequence: number): string {
  return `UAC-${String(sequence).padStart(4, '0')}`;
}

async function readReports(): Promise<ErrorReport[]> {
  const { value } = await Preferences.get({ key: STORAGE_KEY });
  if (!value) return [];
  try {
    const saved = JSON.parse(value);
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export async function submitReport(input: Omit<ErrorReport, 'folio' | 'createdAt'>): Promise<ErrorReport> {
  const reports = await readReports();
  const report: ErrorReport = {
    ...input,
    description: input.description.trim(),
    folio: formatFolio(reports.length + 1),
    createdAt: new Date().toISOString(),
  };
  await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify([...reports, report]) });
  return report;
}

export function listReports(): Promise<ErrorReport[]> {
  return readReports();
}
