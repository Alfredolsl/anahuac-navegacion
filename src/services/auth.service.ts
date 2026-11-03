import type { User } from '@/types/domain';

/** Autenticación simulada: no valida credenciales ni guarda contraseñas. */
export async function login(email: string): Promise<User> {
  const normalized = email.trim().toLowerCase();
  const localPart = normalized.split('@')[0];
  return { name: localPart.charAt(0).toUpperCase() + localPart.slice(1), email: normalized };
}

export async function register(name: string, email: string): Promise<User> {
  return { name: name.trim(), email: email.trim().toLowerCase() };
}
