import { expect, test, type Page } from '@playwright/test';

const SESSION = {
  onboardingDone: true,
  locationAsked: true,
  user: { name: 'Natalia Limón', email: 'nlimon@anahuac.mx' },
};

async function openProfile(page: Page): Promise<void> {
  await page.addInitScript((session) => {
    localStorage.setItem('CapacitorStorage.anahuac.session', JSON.stringify(session));
  }, SESSION);
  await page.goto('/tabs/perfil');
  await expect(page.getByRole('heading', { name: 'Perfil' })).toBeVisible();
}

function row(page: Page, name: string) {
  return page.getByRole('button', { name, exact: true });
}

test('muestra los datos del usuario, las 6 opciones y la tab activa', async ({ page }) => {
  await openProfile(page);

  await expect(page.getByText('Natalia Limón')).toBeVisible();
  await expect(page.getByText('nlimon@anahuac.mx')).toBeVisible();
  await expect(page.locator('.settings-row')).toHaveText([
    'Alertas de clases',
    'Ver onboarding',
    'Estado de ubicación',
    'Edificio y pisos',
    'Lugares cerca de mí',
    'Reportar un error',
  ]);
  await expect(page.locator('ion-tab-button.tab-selected')).toHaveText('Perfil');
});

for (const [label, path, title] of [
  ['Alertas de clases', '/alertas', 'Alertas de clases'],
  ['Edificio y pisos', '/edificios', 'Edificios y pisos'],
  ['Lugares cerca de mí', '/cerca', 'Cerca de mí'],
  ['Reportar un error', '/reportar', 'Reportar un error'],
]) {
  test(`"${label}" abre su pantalla sin tab bar y regresa a Perfil`, async ({ page }) => {
    await openProfile(page);
    await row(page, label).click();

    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.locator('ion-tab-bar')).toBeHidden();

    await page.locator('ion-back-button:visible').click();
    await expect(page).toHaveURL(/\/tabs\/perfil$/);
    await expect(page.locator('ion-tab-bar')).toBeVisible();
  });
}

test('"Ver onboarding" termina en Perfil sin pedir login', async ({ page }) => {
  await openProfile(page);
  await row(page, 'Ver onboarding').click();
  await expect(page).toHaveURL(/\/repaso-onboarding$/);

  for (let step = 0; step < 4; step += 1) {
    await page.getByRole('button', { name: 'Siguiente' }).click();
  }
  await expect(page).toHaveURL(/\/tabs\/perfil$/);
  await expect(page.getByText('Natalia Limón')).toBeVisible();

  await row(page, 'Ver onboarding').click();
  await expect(page.getByRole('heading', { name: 'Ubícate con facilidad' })).toBeVisible();
  await page.getByRole('button', { name: 'Omitir' }).click();
  await expect(page).toHaveURL(/\/tabs\/perfil$/);
});

test.describe('"Estado de ubicación"', () => {
  test('sin decidir, pregunta y "Ahora no" regresa a Perfil', async ({ page }) => {
    await openProfile(page);
    await row(page, 'Estado de ubicación').click();
    await expect(page).toHaveURL(/\/ubicacion\/activar$/);

    await page.getByRole('button', { name: 'Ahora no' }).click();
    await expect(page).toHaveURL(/\/tabs\/perfil$/);
  });

  test('si se rechaza al preguntar, muestra denegado y regresa a Perfil', async ({ page }) => {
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
    await expect(page).toHaveURL(/\/tabs\/perfil$/);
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
    test.use({ geolocation: { latitude: 21.05, longitude: -86.85 }, permissions: ['geolocation'] });

    test('avisa que está activa y se queda en Perfil', async ({ page }) => {
      await openProfile(page);
      await row(page, 'Estado de ubicación').click();
      await expect(page.locator('ion-toast').getByText('Tu ubicación está activa.')).toBeVisible();
      await expect(page).toHaveURL(/\/tabs\/perfil$/);
    });
  });
});

test('"Cerrar sesión" lleva al login y protege Perfil', async ({ page }) => {
  await page.goto('/onboarding');
  await page.evaluate((session) => {
    localStorage.setItem('CapacitorStorage.anahuac.session', JSON.stringify(session));
  }, SESSION);
  await page.goto('/tabs/perfil');

  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.goto('/tabs/perfil');
  await expect(page).toHaveURL(/\/login$/);
});
