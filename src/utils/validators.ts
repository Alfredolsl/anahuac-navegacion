const INSTITUTIONAL_EMAIL = /^[^\s@]+@anahuac\.mx$/i;
export const MIN_PASSWORD_LENGTH = 8;

/** Cada validador devuelve el mensaje de error, o una cadena vacía si es válido. */
export function validateName(value: string): string {
  return value.trim() ? '' : 'Escribe tu nombre completo.';
}

export function validateInstitutionalEmail(value: string): string {
  const email = value.trim();
  if (!email) return 'Escribe tu correo institucional.';
  return INSTITUTIONAL_EMAIL.test(email) ? '' : 'Usa tu correo institucional (@anahuac.mx).';
}

export function validatePassword(value: string): string {
  return value.length >= MIN_PASSWORD_LENGTH ? '' : `Usa al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
}

export interface PasswordRule {
  id: 'length' | 'lowercase' | 'uppercase' | 'numberOrSymbol';
  label: string;
  met: boolean;
}

/** Requisitos de una contraseña nueva, en el orden en que se muestran. */
export function getPasswordRules(value: string): PasswordRule[] {
  return [
    { id: 'length', label: `Al menos ${MIN_PASSWORD_LENGTH} caracteres`, met: value.length >= MIN_PASSWORD_LENGTH },
    { id: 'lowercase', label: 'Al menos una letra minúscula', met: /\p{Ll}/u.test(value) },
    { id: 'uppercase', label: 'Al menos una letra mayúscula', met: /\p{Lu}/u.test(value) },
    { id: 'numberOrSymbol', label: 'Al menos un número o símbolo', met: /[\p{N}\p{P}\p{S}]/u.test(value) },
  ];
}

/** Porcentaje de requisitos cumplidos (0, 25, 50, 75 o 100). */
export function getPasswordStrength(value: string): number {
  const rules = getPasswordRules(value);
  return Math.round((rules.filter((rule) => rule.met).length / rules.length) * 100);
}

/** Para el registro: la contraseña debe cumplir todos los requisitos. */
export function validateNewPassword(value: string): string {
  if (!value) return 'Escribe una contraseña.';
  return getPasswordStrength(value) === 100 ? '' : 'Tu contraseña debe cumplir todos los requisitos.';
}

export function validatePasswordMatch(password: string, confirmation: string): string {
  return password === confirmation ? '' : 'Las contraseñas no coinciden.';
}
