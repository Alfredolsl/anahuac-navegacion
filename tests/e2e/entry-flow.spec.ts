import { expect, test, type Page } from '@playwright/test';

async function finishOnboarding(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page).toHaveURL(/\/onboarding$/);
  for (const title of [
    'Ubícate con facilidad',
    'Encuentra cualquier lugar',
    'Llega paso a paso',
    'Aprovecha mejor tu tiempo',
  ]) {
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await page.getByRole('button', { name: 'Siguiente' }).click();
  }
  await expect(page).toHaveURL(/\/login$/);
}

async function expectMapVisible(page: Page): Promise<void> {
  const canvas = await page.locator('.campus-map__canvas').boundingBox();
  expect(canvas?.height).toBeGreaterThan(600);
  expect(canvas?.width).toBeGreaterThan(300);

  // Mosaicos de OpenStreetMap con su atribución obligatoria, y los edificios del campus a la vista.
  await expect(page.locator('.leaflet-tile-container img').first()).toBeAttached();
  await expect(page.locator('.leaflet-control-attribution')).toContainText('OpenStreetMap');
  await expect(page.locator('[data-building="edificio-1"]')).toBeInViewport();
}

async function submitLogin(page: Page): Promise<void> {
  await page.getByLabel('Correo institucional').fill('natalia@anahuac.mx');
  await page.getByLabel('Contraseña', { exact: true }).fill('12345678');
  await page.getByRole('button', { name: 'Entrar' }).click();
}

async function logIn(page: Page): Promise<void> {
  await submitLogin(page);
  await expect(page).toHaveURL(/\/permiso-ubicacion$/);
}

test.describe('con ubicación concedida', () => {
  test.use({ geolocation: { latitude: 21.0613, longitude: -86.8443 }, permissions: ['geolocation'] });

  test('recorre el flujo completo, muestra el mapa y recuerda el avance', async ({ page }) => {
    await finishOnboarding(page);
    await logIn(page);

    await page.getByRole('button', { name: 'Activar ubicación' }).click();
    await expect(page).toHaveURL(/\/tabs\/mapa$/);
    await expectMapVisible(page);
    await expect(page.locator('.campus-map__user')).toBeInViewport();
    await expect(page.getByRole('button', { name: '¿A dónde quieres ir?' })).toBeVisible();
    await expect(page.getByText('Viaje pendiente')).toHaveCount(0);

    await page.reload();
    await expect(page).toHaveURL(/\/tabs\/mapa$/);
    await expectMapVisible(page);
  });

  test('navega por las 5 tabs y cierra sesión', async ({ page }) => {
    await finishOnboarding(page);
    await logIn(page);
    await page.getByRole('button', { name: 'Activar ubicación' }).click();
    await expect(page).toHaveURL(/\/tabs\/mapa$/);

    for (const [label, path] of [
      ['Disponibilidad', 'disponibilidad'],
      ['Destacados', 'destacados'],
      ['Ayuda', 'ayuda'],
      ['Mapa', 'mapa'],
    ]) {
      await page.locator('ion-tab-button', { hasText: label }).click();
      await expect(page).toHaveURL(new RegExp(`/tabs/${path}$`));
      const selected = page.locator('ion-tab-button.tab-selected');
      await expect(selected).toHaveText(label);
      // Activo: superficie suave, ícono púrpura y barra indicadora. La etiqueta solo es para lectores.
      await expect(selected).toHaveCSS('background-color', 'rgb(241, 239, 245)');
      await expect(selected).toHaveCSS('color', 'rgb(67, 47, 100)');
      await expect(selected.locator('svg')).toBeVisible();
      await expect(selected.locator('.tab-indicator')).toHaveCSS('background-color', 'rgb(67, 47, 100)');
      expect((await selected.locator('.tab-label').boundingBox())?.width).toBeLessThanOrEqual(1);
      await expect(page.getByRole('tab', { name: label })).toBeVisible();
    }

    // El perfil ya no es pestaña: se abre con el botón de hamburguesa del mapa.
    await expect(page.locator('ion-tab-button')).toHaveCount(4);
    await page.getByRole('button', { name: 'Abrir menú de perfil' }).click();
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();

    // El permiso ya se preguntó en este dispositivo: vuelve directo al mapa.
    await submitLogin(page);
    await expect(page).toHaveURL(/\/tabs\/mapa$/);
  });

  test('muestra la tarjeta de viaje pendiente y la descarta', async ({ page }) => {
    await finishOnboarding(page);
    await logIn(page);
    await page.getByRole('button', { name: 'Ahora no' }).click();
    await expect(page).toHaveURL(/\/tabs\/mapa$/);

    await page.goto('/tabs/mapa?viajePendiente=1');
    await expect(page.getByText('¿Aún vas a Salón 2703?')).toBeVisible();
    await page.getByRole('button', { name: 'No', exact: true }).click();
    await expect(page.getByText('Viaje pendiente')).toHaveCount(0);
  });
});

test('el permiso rechazado lleva a Permiso denegado y luego al mapa sin ubicación', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (_success, error) =>
      error?.({ code: 1, message: 'denied', PERMISSION_DENIED: 1 } as GeolocationPositionError);
  });
  await finishOnboarding(page);
  await logIn(page);

  await page.getByRole('button', { name: 'Activar ubicación' }).click();
  await expect(page).toHaveURL(/\/permiso-denegado$/);
  // Durante la transición conviven dos pantallas con este botón.
  await expect(page.getByRole('button', { name: 'Ahora no' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Ahora no' }).click();
  await expect(page).toHaveURL(/\/tabs\/mapa$/);
  await expectMapVisible(page);
  await expect(page.locator('.campus-map__user')).toHaveCount(0);
});

test('valida el correo institucional y permite crear cuenta', async ({ page }) => {
  await finishOnboarding(page);

  await page.getByLabel('Correo institucional').fill('natalia@gmail.com');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('Usa tu correo institucional (@anahuac.mx).')).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);

  await page.getByRole('button', { name: 'Regístrate' }).click();
  await expect(page).toHaveURL(/\/registro$/);
  await page.getByLabel('Nombre completo').fill('Natalia Limón');
  await page.getByLabel('Correo institucional').fill('natalia@anahuac.mx');
  const password = page.getByLabel('Contraseña', { exact: true });
  const strength = page.getByRole('progressbar', { name: /Seguridad de la contraseña/ });
  await password.fill('12345678');
  await expect(strength).toHaveAttribute('aria-valuenow', '50');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.getByText('Tu contraseña debe cumplir todos los requisitos.')).toBeVisible();

  await password.fill('Anahuac2026');
  await expect(strength).toHaveAttribute('aria-valuenow', '100');
  await page.getByLabel('Confirmar contraseña', { exact: true }).fill('Anahuac2025');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.getByText('Las contraseñas no coinciden.')).toBeVisible();

  await page.getByLabel('Confirmar contraseña', { exact: true }).fill('Anahuac2026');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page).toHaveURL(/\/permiso-ubicacion$/);
});

test('aplica la identidad de marca', async ({ page }) => {
  await page.goto('/onboarding');
  const title = page.getByRole('heading', { name: 'Ubícate con facilidad' });
  await expect(title).toHaveCSS('font-family', /Zilla Slab/);
  await expect(title).toHaveCSS('font-weight', '600');
  await expect(page.locator('.t-body').last()).toHaveCSS('font-family', /Roboto/);

  const button = page.getByRole('button', { name: 'Siguiente' });
  await expect(button).toHaveCSS('background-color', 'rgb(67, 47, 100)');
  await expect(button).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(button).toHaveCSS('border-top-left-radius', '8px');
  await expect(title).toHaveCSS('font-size', '28px');
  expect(await page.evaluate(() => document.fonts.check('600 28px "Zilla Slab"'))).toBe(true);

  // Campus · Sistema visual 1.0: naranja #F15D22 para pines, rojo #B32634 para errores.
  await page.goto('/dev/componentes');
  await expect(page.locator('.pin-icon').first()).toHaveCSS('background-color', 'rgb(241, 93, 34)');
  await expect(page.locator('.field__input--invalid')).toHaveCSS('border-top-color', 'rgb(179, 38, 52)');
  await expect(page.locator('.field__message--error')).toHaveCSS('color', 'rgb(179, 38, 52)');
});

test('Omitir salta el onboarding y no se puede saltar el login', async ({ page }) => {
  await page.goto('/tabs/perfil');
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole('button', { name: 'Omitir' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto('/tabs/mapa');
  await expect(page).toHaveURL(/\/login$/);
});
