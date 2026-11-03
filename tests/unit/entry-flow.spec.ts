import { describe, expect, test } from 'vitest';

import { resolveRedirect } from '@/router/guards';
import { resolveEntryStep } from '@/stores/session';

const user = { name: 'Natalia', email: 'natalia@anahuac.mx' };

describe('resolveEntryStep', () => {
  test('avanza en orden: onboarding, sesión, permiso, listo', () => {
    expect(resolveEntryStep({ onboardingDone: false, user: null, locationAsked: false })).toBe('onboarding');
    expect(resolveEntryStep({ onboardingDone: true, user: null, locationAsked: false })).toBe('auth');
    expect(resolveEntryStep({ onboardingDone: true, user, locationAsked: false })).toBe('permission');
    expect(resolveEntryStep({ onboardingDone: true, user, locationAsked: true })).toBe('done');
  });

  test('cerrar sesión vuelve a pedir login aunque ya se preguntó el permiso', () => {
    expect(resolveEntryStep({ onboardingDone: true, user: null, locationAsked: true })).toBe('auth');
  });
});

describe('resolveRedirect', () => {
  test('deja pasar a rutas del paso actual', () => {
    expect(resolveRedirect('auth', 'auth')).toBeUndefined();
    expect(resolveRedirect(undefined, 'done')).toBeUndefined();
  });

  test('impide saltarse pasos o regresar a uno terminado', () => {
    expect(resolveRedirect(undefined, 'onboarding')).toBe('/onboarding');
    expect(resolveRedirect('permission', 'auth')).toBe('/login');
    expect(resolveRedirect('onboarding', 'done')).toBe('/tabs/mapa');
  });
});
