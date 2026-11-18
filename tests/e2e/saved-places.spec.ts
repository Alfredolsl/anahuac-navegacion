import { expect, test, type Page } from '@playwright/test';

/** Solo siembra la sesión: los lugares guardados arrancan con los datos del wireframe. */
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

const RECENTS = [
  ['Salón 2703', 'Edificio 3'],
  ['Auditorio San Juan Pablo II', 'Edificio de contabilidad'],
  ['Salón de Conferencias 1', 'Edificio 3'],
  ['Salón 4D AI Lab', 'Edificio 4'],
  ['Taller de maderas', 'Talleres'],
  ['CASA', 'Edificio de contabilidad'],
  ['Salón de confección', 'Edificio 1'],
  ['Laboratorio de Fotografía', 'Talleres'],
  ['Salón 123', 'Edificio 1'],
  ['Salón de Baile', 'Edificio 3'],
];

const FEATURED = [
  ['Salón de Conferencias 1', 'Edificio 3, Piso 1'],
  ['Salón 132', 'Edificio 1, Piso 3'],
  ['Salón 3207', 'Edificio 3, Piso 2'],
  ['Salón de Baile', 'Edificio 3, Piso 3'],
  ['Cafetería', 'Cafetería'],
  ['Salón de cómputo 1', 'Edificio 3, Piso 3'],
  ['Salón 232', 'Edificio 2, Piso 3'],
  ['Salón de conferencias', 'Edificio 3, Piso 1'],
];

test('la barra del mapa abre las búsquedas recientes del wireframe', async ({ page }) => {
  await enterApp(page, '/tabs/mapa');
  await page.getByRole('button', { name: '¿A dónde quieres ir?' }).click();

  await expect(page).toHaveURL(/\/buscar$/);
  await expect(page.getByRole('heading', { name: 'Búsquedas recientes' })).toBeVisible();
  await expect(page.locator('ion-tab-bar')).toBeHidden();
  await expect(page.locator('.place-row__name')).toHaveText(RECENTS.map(([name]) => name));
  await expect(page.locator('.place-row__detail')).toHaveText(RECENTS.map(([, detail]) => detail));

  await page.getByRole('button', { name: 'Regresar' }).click();
  await expect(page).toHaveURL(/\/tabs\/mapa$/);
});

test('Destacados muestra los datos del wireframe', async ({ page }) => {
  await enterApp(page, '/tabs/destacados');

  await expect(page.locator('.place-row__name')).toHaveText(FEATURED.map(([name]) => name));
  await expect(page.locator('.place-row__detail')).toHaveText(FEATURED.map(([, detail]) => detail));
  await expect(page.getByRole('button', { name: 'Ir a Salón 132' })).toBeVisible();
});

test('marcar desde recientes lo agrega a Destacados y sobrevive a recargar', async ({ page }) => {
  await enterApp(page, '/buscar');

  const star = page.getByRole('button', { name: 'Agregar CASA a destacados' });
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  await star.click();
  await expect(page.getByRole('button', { name: 'Quitar CASA de destacados' })).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/tabs/destacados');
  await expect(page.locator('.place-row__name').first()).toHaveText('CASA');
  await expect(page.locator('.place-row')).toHaveCount(FEATURED.length + 1);

  await page.reload();
  await expect(page.locator('.place-row__name').first()).toHaveText('CASA');
});

test('quitar desde Destacados actualiza la estrella en recientes', async ({ page }) => {
  await enterApp(page, '/tabs/destacados');

  await page.getByRole('button', { name: 'Quitar Salón de Baile de destacados' }).click();
  await expect(page.locator('.place-row')).toHaveCount(FEATURED.length - 1);
  await expect(page.getByText('Salón de Baile')).toHaveCount(0);

  await page.goto('/buscar');
  await expect(page.getByRole('button', { name: 'Agregar Salón de Baile a destacados' })).toBeVisible();
});

test('muestra un mensaje cuando no quedan destacados', async ({ page }) => {
  await enterApp(page, '/tabs/destacados');
  for (const [name] of FEATURED) {
    await page.getByRole('button', { name: `Quitar ${name} de destacados` }).click();
  }
  await expect(page.getByText('Aún no tienes destacados.')).toBeVisible();
});

test('la búsqueda filtra, permite destacar y elegir un resultado lo vuelve reciente', async ({ page }) => {
  await enterApp(page, '/buscar');
  const input = page.getByRole('searchbox', { name: '¿A dónde quieres ir?' });

  await input.fill('zzz');
  await expect(page.getByText('No encontramos lugares con ese nombre.')).toBeVisible();

  await input.fill('camara');
  await expect(page.getByRole('heading', { name: 'Resultados' })).toBeVisible();
  await expect(page.locator('.place-row__name')).toHaveText(['Cámara de Gesell']);
  await expect(page.locator('.place-row__detail')).toHaveText(['Edificio 1, Piso 3']);

  await page.getByRole('button', { name: 'Agregar Cámara de Gesell a destacados' }).click();
  await page.locator('.place-row__main').click();
  await expect(page).toHaveURL(/\/lugar\/camara-gesell$/);

  await page.goto('/buscar');
  await expect(page.locator('.place-row__name').first()).toHaveText('Cámara de Gesell');
  await expect(page.locator('.place-row')).toHaveCount(RECENTS.length);
});

test('pulsar la estrella no abre el lugar y "Ir" inicia la navegación', async ({ page }) => {
  await enterApp(page, '/buscar');
  await page.getByRole('button', { name: 'Agregar CASA a destacados' }).click();
  await expect(page).toHaveURL(/\/buscar$/);

  await page.goto('/tabs/destacados');
  await page.getByRole('button', { name: 'Ir a CASA' }).click();
  await expect(page).toHaveURL(/\/navegacion\?destino=casa$/);
});
