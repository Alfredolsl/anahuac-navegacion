import { expect, test, type Page } from '@playwright/test';

/** Lunes 16 de noviembre de 2026, 3:00 pm en Cancún: el momento del wireframe. */
const MONDAY_3PM = new Date(Date.UTC(2026, 10, 16, 20, 0));
const SUNDAY_NOON = new Date(Date.UTC(2026, 10, 15, 17, 0));

async function openAvailability(page: Page, at: Date): Promise<void> {
  await page.clock.setFixedTime(at);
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
  await page.goto('/tabs/disponibilidad');
}

/** Tarjeta por nombre exacto ("Salón de conferencias" no debe coincidir con "Salón de Conferencias 1"). */
const card = (page: Page, name: string) =>
  page.locator('.space-card').filter({ has: page.locator('.space-card__name').getByText(name, { exact: true }) });

test('muestra los espacios con su estado como en el wireframe', async ({ page }) => {
  await openAvailability(page, MONDAY_3PM);

  await expect(page.getByRole('heading', { level: 1, name: 'Disponibilidad' })).toBeVisible();
  await expect(page.getByText('Encuentra un espacio en tu campus.')).toBeVisible();
  await expect(page.getByText('27 resultados')).toBeVisible();

  await expect(card(page, 'Salón Sutton')).toContainText('Ocupado');
  await expect(card(page, 'Salón Sutton')).toContainText('Hasta las 7 pm');
  await expect(card(page, 'Salón 122')).toContainText('Hasta las 4 pm');
  await expect(card(page, 'Taller de maderas')).toContainText('Hasta las 5:30 pm');

  const conferencias = card(page, 'Salón de conferencias');
  await expect(conferencias).toContainText('Edificio 3, Piso 1');
  await expect(conferencias).toContainText('Disponible · hasta las 5:30 pm');
  await expect(conferencias.getByRole('button', { name: 'Agendar Salón de conferencias' })).toBeVisible();
  await expect(card(page, 'Salón Sutton').getByRole('button', { name: /Agendar/ })).toHaveCount(0);
});

test('filtra por edificio y tipo de espacio', async ({ page }) => {
  await openAvailability(page, MONDAY_3PM);

  await page.getByLabel('Edificio').selectOption({ label: 'Talleres' });
  await expect(page.getByText('2 resultados')).toBeVisible();
  await expect(page.locator('.space-card__name')).toHaveText(['Laboratorio de Fotografía', 'Taller de maderas']);

  await page.getByLabel('Edificio').selectOption({ label: 'Edificio 1' });
  await page.getByLabel('Tipos de espacio').selectOption({ label: 'Laboratorios' });
  await expect(page.locator('.space-card__name')).toHaveText([
    'Laboratorio de Cerámica',
    'Laboratorio de Joyería',
    'Laboratorio de modas',
    'Laboratorio de música',
    'Laboratorio de prototipado',
  ]);

  await page.getByLabel('Edificio').selectOption({ label: 'Edificio 4' });
  await expect(page.getByText('0 resultados')).toBeVisible();
  await expect(page.getByText('No hay espacios con esos filtros.')).toBeVisible();

  // La Cafetería no tiene espacios con horario, así que no aparece como opción.
  await expect(page.getByLabel('Edificio').locator('option', { hasText: 'Cafetería' })).toHaveCount(0);
});

test('Agendar abre la reserva del espacio y la tarjeta abre el lugar', async ({ page }) => {
  await openAvailability(page, MONDAY_3PM);

  await card(page, 'Salón de conferencias')
    .getByRole('button', { name: /Agendar/ })
    .click();
  await expect(page).toHaveURL(/\/reservar\/salon-conferencias$/);

  await page.goto('/tabs/disponibilidad');
  await card(page, 'Salón Sutton').locator('.space-card__main').click();
  await expect(page).toHaveURL(/\/lugar\/salon-sutton$/);
});

test('en domingo todos los espacios están disponibles', async ({ page }) => {
  await openAvailability(page, SUNDAY_NOON);
  await expect(page.getByText('27 resultados')).toBeVisible();
  await expect(page.locator('.space-card--occupied')).toHaveCount(0);
  await expect(page.locator('.space-card--available')).toHaveCount(27);
});
