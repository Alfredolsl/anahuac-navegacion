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

export function validatePasswordMatch(password: string, confirmation: string): string {
  return password === confirmation ? '' : 'Las contraseñas no coinciden.';
}
