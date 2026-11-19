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

const visible = (page: Page) => page.locator('.ion-page:not(.ion-page-hidden)');

test('sin ubicación pide activarla', async ({ page }) => {
  await enterApp(page, '/navegacion?destino=salon-132');
  await expect(visible(page).locator('.nav__banner')).toContainText('Activa tu ubicación para guiarte');
  await expect(visible(page).locator('.nav__sheet')).toContainText('Distancia no disponible');
});

test('un destino sin ubicación lo indica', async ({ page }) => {
  await enterApp(page, '/navegacion?destino=salon-4d-ai-lab');
  await expect(visible(page).locator('.nav__banner')).toContainText('Este lugar aún no tiene ubicación en el mapa');
});

test('sin destino ni viaje guardado ofrece volver al mapa', async ({ page }) => {
  await enterApp(page, '/navegacion');
  await expect(visible(page).getByRole('heading', { name: 'No hay un viaje activo' })).toBeVisible();
  await visible(page).getByRole('button', { name: 'Ir al mapa' }).click();
  await expect(page).toHaveURL(/\/tabs\/mapa$/);
});

test.describe('con el GPS en la Cafetería', () => {
  test.use({ geolocation: { latitude: 21.062289, longitude: -86.843533 }, permissions: ['geolocation'] });

  test('guía hasta el salón, ajusta la instrucción al caminar y celebra la llegada', async ({ page, context }) => {
    await enterApp(page, '/lugar/salon-132');
    await visible(page).getByRole('button', { name: 'Iniciar viaje' }).click();
    await expect(page).toHaveURL(/\/navegacion\?destino=salon-132$/);

    const banner = visible(page).locator('.nav__banner');
    const sheet = visible(page).locator('.nav__sheet');
    // Quieto: dirección cardinal.
    await expect(banner).toContainText('A 80 m en línea recta');
    await expect(banner).toContainText('Dirígete al oeste');
    await expect(banner).toContainText('hacia Salón 132 · Edificio 1, Piso 2');
    await expect(sheet).toContainText('1 minuto');
    await expect(sheet).toContainText('80 m restantes');
    await expect(visible(page).locator('.campus-map__route')).toBeAttached();
    await expect(page.locator('ion-tab-bar')).toBeHidden();

    // Caminando hacia el oeste: el destino queda al frente.
    await context.setGeolocation({ latitude: 21.06232, longitude: -86.8438 });
    await expect(banner).toContainText('Sigue derecho');
    await expect(sheet).toContainText('50 m restantes');

    // Llegando a la puerta.
    await context.setGeolocation({ latitude: 21.062433, longitude: -86.844268 });
    await expect(page).toHaveURL(/\/llegada\?destino=salon-132$/);
    await expect(visible(page).getByRole('heading', { name: '¡Llegaste a tu destino!' })).toBeVisible();
    await expect(page.locator('.arrival')).toContainText('Salón 132 · Edificio 1, Piso 2');

    await visible(page).getByRole('button', { name: 'Finalizar viaje' }).click();
    await expect(page).toHaveURL(/\/tabs\/mapa$/);
    await expect(page.getByText('Viaje pendiente')).toHaveCount(0);
  });

  test('si sale de la navegación, el mapa ofrece retomar el viaje', async ({ page }) => {
    await enterApp(page, '/navegacion?destino=salon-132');
    await expect(visible(page).locator('.nav__banner')).toContainText('Dirígete al oeste');

    // Como si cerrara y volviera a abrir la app.
    await page.goto('/tabs/mapa');
    await expect(page.getByText('¿Aún vas a Salón 132?')).toBeVisible();
    await page.getByRole('button', { name: 'Continuar viaje' }).click();
    await expect(page).toHaveURL(/\/navegacion\?destino=salon-132$/);
  });

  test('cancelar termina el viaje', async ({ page }) => {
    await enterApp(page, '/lugar/salon-132');
    await visible(page).getByRole('button', { name: 'Iniciar viaje' }).click();
    const sheet = visible(page).locator('.nav__sheet');
    await sheet.getByRole('button', { name: 'Opciones del viaje' }).click();
    await sheet.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page).toHaveURL(/\/lugar\/salon-132$/);

    await page.goto('/tabs/mapa');
    await expect(page.getByText('Viaje pendiente')).toHaveCount(0);
  });
});
