import { expect, test, type Page } from '@playwright/test';

const HOUR = 60 * 60 * 1000;

/** Siembra la sesión y un viaje a Salón 132 que empezó hace `hoursAgo` horas. */
async function enterWithTrip(page: Page, hoursAgo: number): Promise<void> {
  await page.goto('/onboarding');
  await page.evaluate(
    (startedAt) => {
      localStorage.setItem(
        'CapacitorStorage.anahuac.session',
        JSON.stringify({
          onboardingDone: true,
          locationAsked: true,
          user: { name: 'Natalia Limón', email: 'nlimon@anahuac.mx' },
        }),
      );
      localStorage.setItem(
        'CapacitorStorage.anahuac.trip',
        JSON.stringify({ id: 'viaje-1', destinationId: 'salon-132', destinationName: 'Salón 132', startedAt }),
      );
    },
    Date.now() - hoursAgo * HOUR,
  );
  await page.goto('/tabs/mapa');
}

test('un viaje de hace una hora se ofrece; sin GPS, sin distancia', async ({ page }) => {
  await enterWithTrip(page, 1);
  await expect(page.getByText('¿Aún vas a Salón 132?')).toBeVisible();
  await expect(page.locator('.card__eyebrow')).toHaveText('Viaje pendiente');
});

test('un viaje de hace más de 3 horas ya no se ofrece y se borra', async ({ page }) => {
  await enterWithTrip(page, 4);
  await expect(page.getByRole('button', { name: '¿A dónde quieres ir?' })).toBeVisible();
  await expect(page.getByText('Viaje pendiente')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('CapacitorStorage.anahuac.trip'))).toBeNull();
});

test('cerrar sesión borra el viaje pendiente', async ({ page }) => {
  await enterWithTrip(page, 1);
  await expect(page.getByText('¿Aún vas a Salón 132?')).toBeVisible();

  await page.getByRole('button', { name: 'Abrir menú de perfil' }).click();
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(await page.evaluate(() => localStorage.getItem('CapacitorStorage.anahuac.trip'))).toBeNull();
});

test.describe('con el GPS en la Cafetería', () => {
  test.use({ geolocation: { latitude: 21.062289, longitude: -86.843533 }, permissions: ['geolocation'] });

  test('la tarjeta muestra a qué distancia está el destino', async ({ page }) => {
    await enterWithTrip(page, 1);
    await expect(page.locator('.card__eyebrow')).toHaveText('Viaje pendiente · a 80 m');
  });
});
