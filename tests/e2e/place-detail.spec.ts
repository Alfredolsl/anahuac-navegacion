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

test('la búsqueda abre el detalle de un lugar', async ({ page }) => {
  await enterApp(page, '/buscar');
  await page.getByRole('searchbox', { name: '¿A dónde quieres ir?' }).fill('132');
  await page.getByRole('button', { name: /^Salón 132/ }).click();

  await expect(page).toHaveURL(/\/lugar\/salon-132$/);
  const detail = page.locator('.ion-page:not(.ion-page-hidden)');
  await expect(detail.getByRole('heading', { level: 1, name: 'Salón 132' })).toBeVisible();
  await expect(detail.locator('.detail__fact')).toHaveText([
    /Edificio\s*Edificio 1/,
    /Piso\s*3/,
    /Distancia\s*155 m · 2 min caminando/,
  ]);
  await expect(detail.locator('.campus-map__pin[data-place="salon-132"]')).toBeVisible();
  await expect(page.locator('ion-tab-bar')).toBeHidden();
});

test('el detalle marca destacados y navega entre lugares del edificio', async ({ page }) => {
  await enterApp(page, '/lugar/salon-133');
  const detail = page.locator('.ion-page:not(.ion-page-hidden)');

  const star = detail.getByRole('button', { name: 'Agregar Salón 133 a destacados' });
  await star.click();
  await expect(detail.getByRole('button', { name: 'Quitar Salón 133 de destacados' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  await expect(detail.getByRole('heading', { name: 'Otros lugares en Edificio 1' })).toBeVisible();
  await detail.getByRole('button', { name: /Cámara de Gesell/ }).click();
  await expect(page).toHaveURL(/\/lugar\/camara-gesell$/);
  await expect(
    page.locator('.ion-page:not(.ion-page-hidden)').getByRole('heading', { level: 1, name: 'Cámara de Gesell' }),
  ).toBeVisible();

  await page.goto('/tabs/destacados');
  await expect(page.locator('.place-row__name').first()).toHaveText('Salón 133');
});

test('"Ver en el mapa" selecciona el lugar en la pestaña Mapa', async ({ page }) => {
  await enterApp(page, '/lugar/cafeteria');
  await page.getByRole('button', { name: 'Ver en el mapa', exact: true }).click();

  await expect(page).toHaveURL(/\/tabs\/mapa\?lugar=cafeteria$/);
  await expect(page.locator('.campus-map__pin[data-place="cafeteria"]')).toBeVisible();
  const card = page.locator('.map-overlay__selection');
  await expect(card).toContainText('Cafetería');
  await card.getByRole('button', { name: 'Ver detalle' }).click();
  await expect(page).toHaveURL(/\/lugar\/cafeteria$/);
});

test('las insignias de edificio listan sus lugares', async ({ page }) => {
  await enterApp(page, '/tabs/mapa');
  const badge = page.getByRole('button', { name: 'Talleres: 2 lugares' });
  await expect(badge).toBeVisible();
  await badge.click();

  const card = page.locator('.map-overlay__selection');
  await expect(card).toContainText('Talleres');
  await expect(card.locator('.place-row__name')).toHaveText(['Laboratorio de Fotografía', 'Taller de maderas']);

  await card.getByRole('button', { name: 'Cerrar' }).click();
  await expect(card).toBeHidden();
});

test('un lugar inexistente muestra un aviso', async ({ page }) => {
  await enterApp(page, '/lugar/no-existe');
  await expect(page.getByRole('heading', { name: 'No encontramos este lugar' })).toBeVisible();
  await page.getByRole('button', { name: 'Buscar un lugar' }).click();
  await expect(page).toHaveURL(/\/buscar$/);
});
