import { beforeEach, describe, expect, test } from 'vitest';

import {
  formatFolio,
  listReports,
  MAX_ATTACHMENT_BYTES,
  submitReport,
  validateAttachment,
} from '@/services/report.service';

describe('reportes de error', () => {
  beforeEach(() => localStorage.clear());

  test('acepta solo imágenes JPG o PNG de hasta 5 MB', () => {
    expect(validateAttachment({ type: 'image/png', size: 1000 })).toBe('');
    expect(validateAttachment({ type: 'image/jpeg', size: MAX_ATTACHMENT_BYTES })).toBe('');
    expect(validateAttachment({ type: 'application/pdf', size: 1000 })).toBe('Adjunta una imagen JPG o PNG.');
    expect(validateAttachment({ type: 'image/png', size: MAX_ATTACHMENT_BYTES + 1 })).toBe(
      'La imagen debe pesar menos de 5 MB.',
    );
  });

  test('da folios consecutivos con cuatro dígitos', async () => {
    expect(formatFolio(1)).toBe('UAC-0001');
    expect(formatFolio(12345)).toBe('UAC-12345');

    const first = await submitReport({
      type: 'Otro',
      description: '  El mapa no carga  ',
      placeId: null,
      attachment: null,
    });
    const second = await submitReport({
      type: 'Información de un lugar',
      description: 'El salón cambió de piso',
      placeId: 'salon-132',
      attachment: { name: 'foto.png', type: 'image/png', size: 2048 },
    });

    expect(first.folio).toBe('UAC-0001');
    expect(first.description).toBe('El mapa no carga');
    expect(second.folio).toBe('UAC-0002');
    expect((await listReports()).map(({ folio }) => folio)).toEqual(['UAC-0001', 'UAC-0002']);
  });
});
