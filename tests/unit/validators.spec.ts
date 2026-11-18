import { describe, expect, test } from 'vitest';

import {
  getPasswordRules,
  getPasswordStrength,
  validateInstitutionalEmail,
  validateName,
  validateNewPassword,
  validatePassword,
  validatePasswordMatch,
} from '@/utils/validators';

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

  test('evalúa cada requisito de la contraseña nueva', () => {
    const met = (value: string) => Object.fromEntries(getPasswordRules(value).map((rule) => [rule.id, rule.met]));

    expect(met('')).toEqual({ length: false, lowercase: false, uppercase: false, numberOrSymbol: false });
    expect(met('abcdefgh')).toEqual({ length: true, lowercase: true, uppercase: false, numberOrSymbol: false });
    expect(met('Ñ')).toMatchObject({ uppercase: true });
    expect(met('á')).toMatchObject({ lowercase: true });
    expect(met('a!')).toMatchObject({ numberOrSymbol: true });
    expect(met('a 1')).toMatchObject({ numberOrSymbol: true });
    expect(met('a b')).toMatchObject({ numberOrSymbol: false });
  });

  test('calcula la seguridad como porcentaje de requisitos cumplidos', () => {
    expect(getPasswordStrength('')).toBe(0);
    expect(getPasswordStrength('abc')).toBe(25);
    expect(getPasswordStrength('abcdefgh')).toBe(50);
    expect(getPasswordStrength('Abcdefgh')).toBe(75);
    expect(getPasswordStrength('Abcdefg1')).toBe(100);
  });

  test('el registro exige cumplir todos los requisitos', () => {
    expect(validateNewPassword('')).not.toBe('');
    expect(validateNewPassword('Abcdefgh')).not.toBe('');
    expect(validateNewPassword('Abcdefg1')).toBe('');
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
