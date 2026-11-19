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

/** PNG de 1 × 1 píxel. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

const form = (page: Page) => page.locator('.ion-page:not(.ion-page-hidden) form.report');

test('el envío se habilita al completar tipo y descripción, y da un folio', async ({ page }) => {
  await enterApp(page, '/reportar');
  const send = form(page).getByRole('button', { name: 'Enviar reporte' });

  await expect(form(page).getByRole('heading', { name: 'Reportar un error' })).toBeVisible();
  await expect(send).toBeDisabled();
  await expect(form(page)).toContainText('Completa el tipo de error y la descripción para continuar');

  await form(page).getByLabel('Tipo de error').selectOption('Información de un lugar');
  await expect(send).toBeDisabled();
  await form(page).getByLabel('Descripción').fill('   ');
  await expect(send).toBeDisabled();
  await form(page).getByLabel('Descripción').fill('El Salón 135 aparece en el piso equivocado.');
  await expect(send).toBeEnabled();

  await form(page)
    .locator('input[type="file"]')
    .setInputFiles({ name: 'evidencia.png', mimeType: 'image/png', buffer: PNG });
  await expect(form(page)).toContainText('evidencia.png');

  await send.click();
  await expect(page).toHaveURL(/\/reportar\/enviado\?folio=UAC-0001$/);
  await expect(page.getByRole('heading', { name: 'Reporte enviado' })).toBeVisible();
  await expect(page.getByText('#UAC-0001')).toBeVisible();

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('CapacitorStorage.anahuac.reports') ?? '[]'));
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({
    folio: 'UAC-0001',
    type: 'Información de un lugar',
    attachment: { name: 'evidencia.png', type: 'image/png' },
  });

  await page.getByRole('button', { name: 'Volver al mapa' }).click();
  await expect(page).toHaveURL(/\/tabs\/mapa$/);
});

test('rechaza adjuntos que no son JPG o PNG', async ({ page }) => {
  await enterApp(page, '/reportar');
  await form(page)
    .locator('input[type="file"]')
    .setInputFiles({ name: 'documento.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
  await expect(form(page).getByRole('alert')).toHaveText('Adjunta una imagen JPG o PNG.');
  await expect(form(page)).toContainText('Adjuntar evidencia');

  await form(page)
    .locator('input[type="file"]')
    .setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: PNG });
  await expect(form(page).getByRole('alert')).toHaveCount(0);
  await form(page).getByRole('button', { name: 'Quitar adjunto' }).click();
  await expect(form(page)).toContainText('Adjuntar evidencia');
});

test('desde la llegada, el reporte ya trae el lugar y el tipo', async ({ page }) => {
  await enterApp(page, '/llegada?destino=salon-132');
  await page.getByRole('button', { name: 'Reportar un problema' }).click();

  await expect(form(page)).toContainText('Sobre: Salón 132 · Edificio 1, Piso 2');
  await expect(form(page).getByLabel('Tipo de error')).toHaveValue('Ruta o indicaciones incorrectas');
  await form(page).getByLabel('Descripción').fill('La guía me mandó a la puerta trasera.');
  await form(page).getByRole('button', { name: 'Enviar reporte' }).click();

  await expect(page).toHaveURL(/folio=UAC-0001$/);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('CapacitorStorage.anahuac.reports') ?? '[]'));
  expect(saved[0]).toMatchObject({ placeId: 'salon-132', type: 'Ruta o indicaciones incorrectas' });
});
