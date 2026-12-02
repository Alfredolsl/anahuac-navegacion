import { expect, test, type Page } from '@playwright/test';

async function enterApp(page: Page, path: string): Promise<void> {
  await page.goto('/onboarding');
  await page.evaluate(() => {
    localStorage.setItem(
      'CapacitorStorage.anahuac.session',
      JSON.stringify({
        onboardingDone: true,
        locationAsked: true,
        user: { name: 'Natalia Limón', email: 'nlimon@anahuac.mx' },
      }),
    );
  });
  await page.goto(path);
}

const panel = (page: Page) => page.locator('.ion-page:not(.ion-page-hidden) .nearby__panel');

test('el botón del mapa abre Cerca de mí como panel sobre el mapa', async ({ page }) => {
  await enterApp(page, '/tabs/mapa');
  await page.getByRole('button', { name: 'Cerca de mí' }).click();

  await expect(page).toHaveURL(/\/cerca$/);
  await expect(panel(page).getByRole('heading', { name: 'Cerca de mí' })).toBeVisible();
  await expect(page.locator('ion-tab-bar')).toBeHidden();
  await expect(panel(page).getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true');
});

test('sin ubicación pide activarla y ordena por nombre, sin distancias', async ({ page }) => {
  await enterApp(page, '/cerca');
  await expect(panel(page).getByRole('status')).toContainText('Activa tu ubicación');
  await expect(panel(page).locator('.place-row__name').first()).toHaveText('Atención preuniversitaria');
  await expect(panel(page).locator('.place-row__main > .place-row__detail')).toHaveCount(0);

  await panel(page).getByRole('button', { name: 'Activar' }).click();
  await expect(page).toHaveURL(/\/ubicacion\/activar$/);
});

test('los filtros muestran solo ese tipo de lugar', async ({ page }) => {
  await enterApp(page, '/cerca');
  await panel(page).getByRole('button', { name: 'Comidas' }).click();
  await expect(panel(page).locator('.place-row__name')).toHaveText(['Cafetería', 'Starbucks']);

  await panel(page).getByRole('button', { name: 'Baños' }).click();
  await expect(panel(page).getByText('No hay lugares de este tipo registrados.')).toBeVisible();

  await panel(page).getByRole('button', { name: 'Laboratorios' }).click();
  await expect(panel(page).locator('.place-row__name')).toHaveText([
    'Laboratorio de Cerámica',
    'Laboratorio de Joyería',
    'Laboratorio de modas',
    'Laboratorio de música',
    'Laboratorio de prototipado',
  ]);
});

test.describe('con el GPS en la Cafetería', () => {
  test.use({ geolocation: { latitude: 21.062289, longitude: -86.843533 }, permissions: ['geolocation'] });

  test('ordena por cercanía, muestra la distancia y abre el detalle', async ({ page, context }) => {
    await enterApp(page, '/cerca');
    const names = panel(page).locator('.place-row__name');
    await expect(panel(page).getByRole('status')).toHaveCount(0);
    await expect(names.first()).toHaveText('Cafetería');
    await expect(names.nth(1)).toHaveText('Starbucks');
    await expect(panel(page).locator('.place-row').first()).toContainText('5 m');
    // Los lugares sin ubicación confirmada quedan al final y sin distancia.
    await expect(names.last()).toHaveText('Taller de maderas');

    // Al caminar hacia Le Cordon Bleu, el Salón 232 pasa al primer lugar.
    await context.setGeolocation({ latitude: 21.06192, longitude: -86.842638 });
    await expect(names.first()).toHaveText('Salón 232');

    await panel(page).locator('.place-row__main').first().click();
    await expect(page).toHaveURL(/\/lugar\/salon-232$/);
  });
});
