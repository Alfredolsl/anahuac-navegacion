import { expect, test, type Page } from '@playwright/test';

const SESSION = {
  onboardingDone: true,
  locationAsked: true,
  user: { name: 'Natalia Limón', email: 'nlimon@anahuac.mx' },
};

const menu = (page: Page) => page.locator('ion-menu');

/** Abre el menú de perfil desde el botón de hamburguesa del mapa principal. */
async function openProfile(page: Page): Promise<void> {
  await page.addInitScript((session) => {
    localStorage.setItem('CapacitorStorage.anahuac.session', JSON.stringify(session));
  }, SESSION);
  await page.goto('/tabs/mapa');
  await page.getByRole('button', { name: 'Abrir menú de perfil' }).click();
  await expect(menu(page).getByRole('heading', { name: 'Perfil' })).toBeVisible();
}

function row(page: Page, name: string) {
  return menu(page).getByRole('button', { name, exact: true });
}

test('el botón de hamburguesa está arriba a la izquierda, con la brújula debajo', async ({ page }) => {
  await page.addInitScript((session) => {
    localStorage.setItem('CapacitorStorage.anahuac.session', JSON.stringify(session));
  }, SESSION);
  await page.goto('/tabs/mapa');

  const hamburger = (await page.getByRole('button', { name: 'Abrir menú de perfil' }).boundingBox())!;
  const compass = (await page.getByRole('button', { name: /Brújula/ }).boundingBox())!;
  expect(hamburger.x).toBeCloseTo(24, 0);
  expect(hamburger.y).toBeLessThan(80);
  expect(compass.x).toBeCloseTo(hamburger.x, 0);
  expect(compass.y).toBeGreaterThan(hamburger.y + hamburger.height);

  // La barra inferior ya no tiene Perfil.
  await expect(page.locator('ion-tab-button')).toHaveCount(4);
  await expect(page.getByRole('tab', { name: 'Perfil' })).toHaveCount(0);
});

test('el menú muestra los datos del usuario y las 7 opciones, y se cierra con la ×', async ({ page }) => {
  await openProfile(page);

  await expect(menu(page).getByText('Natalia Limón')).toBeVisible();
  await expect(menu(page).getByText('nlimon@anahuac.mx')).toBeVisible();
  await expect(menu(page).locator('.settings-row')).toHaveText([
    'Alertas de clases',
    'Mis reservas',
    'Ver onboarding',
    'Estado de ubicación',
    'Edificio y pisos',
    'Lugares cerca de mí',
    'Reportar un error',
  ]);

  await menu(page).getByRole('button', { name: 'Cerrar menú' }).click();
  await expect(menu(page).getByRole('heading', { name: 'Perfil' })).toBeHidden();
  await expect(page).toHaveURL(/\/tabs\/mapa$/);
});

for (const [label, path, title] of [
  ['Alertas de clases', '/alertas', 'Alertas de clases'],
  ['Edificio y pisos', '/edificios', 'Edificios y pisos'],
  ['Lugares cerca de mí', '/cerca', 'Cerca de mí'],
  ['Reportar un error', '/reportar', 'Reportar un error'],
]) {
  test(`"${label}" cierra el menú, abre su pantalla y regresa al mapa`, async ({ page }) => {
    await openProfile(page);
    await row(page, label).click();

    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.locator('ion-tab-bar')).toBeHidden();

    await page.locator('button[aria-label="Regresar"]:visible').click();
    await expect(page).toHaveURL(/\/tabs\/mapa$/);
    await expect(page.locator('ion-tab-bar')).toBeVisible();
  });
}

test('"Ver onboarding" termina en el mapa sin pedir login', async ({ page }) => {
  await openProfile(page);
  await row(page, 'Ver onboarding').click();
  await expect(page).toHaveURL(/\/repaso-onboarding$/);

  for (let step = 0; step < 4; step += 1) {
    await page.getByRole('button', { name: 'Siguiente' }).click();
  }
  await expect(page).toHaveURL(/\/tabs\/mapa$/);
});

test.describe('"Estado de ubicación"', () => {
  test('sin decidir, pregunta y "Ahora no" regresa al mapa', async ({ page }) => {
    await openProfile(page);
    await row(page, 'Estado de ubicación').click();
    await expect(page).toHaveURL(/\/ubicacion\/activar$/);

    await page.getByRole('button', { name: 'Ahora no' }).click();
    await expect(page).toHaveURL(/\/tabs\/mapa$/);
  });

  test('si se rechaza al preguntar, muestra denegado y regresa al mapa', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.geolocation.getCurrentPosition = (_success, error) =>
        error?.({ code: 1, message: 'denied', PERMISSION_DENIED: 1 } as GeolocationPositionError);
    });
    await openProfile(page);
    await row(page, 'Estado de ubicación').click();

    await page.getByRole('button', { name: 'Activar ubicación' }).click();
    await expect(page).toHaveURL(/\/ubicacion\/denegado$/);
    // Durante la transición conviven dos pantallas con este botón.
    await expect(page.getByRole('button', { name: 'Ahora no' })).toHaveCount(1);
    await page.getByRole('button', { name: 'Ahora no' }).click();
    await expect(page).toHaveURL(/\/tabs\/mapa$/);
  });

  test('con permiso bloqueado, abre Permiso denegado', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.permissions.query = async () => ({ state: 'denied' }) as PermissionStatus;
    });
    await openProfile(page);
    await row(page, 'Estado de ubicación').click();
    await expect(page).toHaveURL(/\/ubicacion\/denegado$/);
  });

  test.describe('con permiso concedido', () => {
    test.use({ geolocation: { latitude: 21.0613, longitude: -86.8443 }, permissions: ['geolocation'] });

    test('avisa que está activa y se queda en el mapa', async ({ page }) => {
      await openProfile(page);
      await row(page, 'Estado de ubicación').click();
      await expect(page.locator('ion-toast').getByText('Tu ubicación está activa.')).toBeVisible();
      await expect(page).toHaveURL(/\/tabs\/mapa$/);
    });
  });
});

test('"Cerrar sesión" lleva al login y protege la app', async ({ page }) => {
  await page.goto('/onboarding');
  await page.evaluate((session) => {
    localStorage.setItem('CapacitorStorage.anahuac.session', JSON.stringify(session));
  }, SESSION);
  await page.goto('/tabs/mapa');
  await page.getByRole('button', { name: 'Abrir menú de perfil' }).click();

  await menu(page).getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.goto('/tabs/mapa');
  await expect(page).toHaveURL(/\/login$/);
});

test('la ruta vieja /tabs/perfil lleva al mapa', async ({ page }) => {
  await page.addInitScript((session) => {
    localStorage.setItem('CapacitorStorage.anahuac.session', JSON.stringify(session));
  }, SESSION);
  await page.goto('/tabs/perfil');
  await expect(page).toHaveURL(/\/tabs\/mapa$/);
});
