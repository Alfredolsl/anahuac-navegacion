import { describe, expect, test } from 'vitest';

import { validateInstitutionalEmail, validateName, validatePassword, validatePasswordMatch } from '@/utils/validators';

describe('validators', () => {
  test('acepta solo correos @anahuac.mx', () => {
    expect(validateInstitutionalEmail(' Natalia@Anahuac.mx ')).toBe('');
    expect(validateInstitutionalEmail('')).not.toBe('');
    expect(validateInstitutionalEmail('natalia@gmail.com')).not.toBe('');
    expect(validateInstitutionalEmail('natalia@anahuac.mx.evil.com')).not.toBe('');
  });

  test('exige contraseña de al menos 8 caracteres', () => {
    expect(validatePassword('1234567')).not.toBe('');
    expect(validatePassword('12345678')).toBe('');
  });

  test('exige que las contraseñas coincidan', () => {
    expect(validatePasswordMatch('abcdefgh', 'abcdefgh')).toBe('');
    expect(validatePasswordMatch('abcdefgh', 'abcdefgi')).not.toBe('');
  });

  test('rechaza nombre vacío', () => {
    expect(validateName('   ')).not.toBe('');
    expect(validateName('Natalia')).toBe('');
  });
});
