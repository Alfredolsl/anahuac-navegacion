import { describe, expect, test } from 'vitest';

import { AvatarError, avatarErrorMessage, initials } from '@/services/avatar.service';

describe('foto de perfil', () => {
  test('usa las iniciales del nombre y apellido cuando no hay foto', () => {
    expect(initials('Natalia Limón')).toBe('NL');
    expect(initials('  maría   josé   ortiz  ')).toBe('MO');
    expect(initials('Natalia')).toBe('N');
    expect(initials('')).toBe('');
    expect(initials(undefined)).toBe('');
  });

  test('explica por qué no se pudo usar una imagen', () => {
    expect(avatarErrorMessage(new AvatarError('size'))).toBe('La imagen debe pesar menos de 10 MB.');
    expect(avatarErrorMessage(new AvatarError('type'))).toBe('No pudimos leer esa imagen. Usa una foto JPG o PNG.');
  });
});
