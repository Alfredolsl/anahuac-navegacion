import { expect, test, type Page } from '@playwright/test';

/** Lunes 16 de noviembre de 2026, 9:45 am en Cancún: 15 minutos antes de Regional B. */
const MONDAY_945 = new Date(Date.UTC(2026, 10, 16, 14, 45));

async function enterApp(page: Page, path: string, alerts: object = { enabled: true, leadMinutes: 15 }): Promise<void> {
  await page.clock.setFixedTime(MONDAY_945);
  await page.addInitScript((alertSettings) => {
    localStorage.setItem(
      'CapacitorStorage.anahuac.session',
      JSON.stringify({
        onboardingDone: true,
        locationAsked: true,
        user: { name: 'Natalia Limón', email: 'nlimon@anahuac.mx' },
      }),
    );
    // Solo la primera vez: las pruebas que recargan conservan lo que cambió el usuario.
    if (!sessionStorage.getItem('alertas-sembradas')) {
      localStorage.setItem('CapacitorStorage.anahuac.alerts', JSON.stringify(alertSettings));
      sessionStorage.setItem('alertas-sembradas', '1');
    }
  }, alerts);
  await page.goto(path);
}

const screen = (page: Page) => page.locator('.ion-page:not(.ion-page-hidden) .alerts');

test('se abre desde el menú de perfil y muestra la próxima clase', async ({ page }) => {
  await enterApp(page, '/tabs/mapa', { enabled: false, leadMinutes: 15 });
  await page.getByRole('button', { name: 'Abrir menú de perfil' }).click();
  await page.locator('ion-menu').getByRole('button', { name: 'Alertas de clases', exact: true }).click();
  await expect(page).toHaveURL(/\/alertas$/);

  await expect(screen(page).getByRole('status')).toContainText('Tu próxima clase es en 15 minutos');
  await expect(screen(page).getByRole('status')).toContainText(
    'Tu clase de Regional B empieza a las 10 am en Salón 132.',
  );
  await expect(screen(page).getByRole('button', { name: 'lunes' })).toHaveAttribute('aria-pressed', 'true');
  await expect(screen(page).getByRole('heading', { name: 'Clases de hoy' })).toBeVisible();
  await expect(screen(page).locator('.class-card__title')).toHaveText([
    '10:00–11:30 · Regional B',
    '13:00–14:30 · Cálculo diferencial',
  ]);
  await expect(screen(page).locator('.class-card').first()).toContainText('Salón 132 · Edificio 1, Piso 2');
});

test('los días muestran sus clases y "Ir al salón" abre la navegación', async ({ page }) => {
  await enterApp(page, '/alertas');

  await screen(page).getByRole('button', { name: 'martes' }).click();
  await expect(screen(page).getByRole('heading', { name: 'Clases del martes' })).toBeVisible();
  await expect(screen(page).getByText('No tienes clases este día.')).toBeVisible();

  await screen(page).getByRole('button', { name: 'miércoles' }).click();
  await expect(screen(page).locator('.class-card__title')).toHaveText([
    '10:00–11:30 · Regional B',
    '14:00–17:30 · Taller de maderas',
  ]);

  await screen(page).getByRole('button', { name: 'Ir al salón de Taller de maderas' }).click();
  await expect(page).toHaveURL(/\/navegacion\?destino=taller-maderas$/);
});

test('la anticipación y el interruptor se guardan', async ({ page }) => {
  await enterApp(page, '/alertas');
  const toggle = screen(page).getByRole('switch', { name: 'Alertas activas' });
  await expect(toggle).toHaveAttribute('aria-checked', 'true');

  await screen(page).getByLabel('Anticipación de alerta').selectOption('30');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'false');

  await page.reload();
  await expect(screen(page).getByLabel('Anticipación de alerta')).toHaveValue('30');
  await expect(screen(page).getByRole('switch', { name: 'Alertas activas' })).toHaveAttribute('aria-checked', 'false');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('CapacitorStorage.anahuac.alerts')!));
  expect(saved).toEqual({ enabled: false, leadMinutes: 30 });
});

test('con la app abierta, avisa 15 minutos antes y "Ver ruta" lleva al salón', async ({ page }) => {
  await enterApp(page, '/tabs/mapa');
  const toast = page.locator('ion-toast.class-alert-toast');
  await expect(toast).toContainText('Tu clase de Regional B empieza en 15 minutos · Salón 132.');

  await toast.getByRole('button', { name: 'Ver ruta' }).click();
  await expect(page).toHaveURL(/\/navegacion\?destino=salon-132$/);
});

test('no avisa con las alertas apagadas ni si falta más que la anticipación', async ({ page }) => {
  await enterApp(page, '/tabs/mapa', { enabled: true, leadMinutes: 10 });
  await expect(page.getByRole('button', { name: 'Abrir menú de perfil' })).toBeVisible();
  await page.waitForTimeout(1000);
  await expect(page.locator('ion-toast.class-alert-toast')).toHaveCount(0);
});

test('con las alertas apagadas no hay aviso', async ({ page }) => {
  await enterApp(page, '/tabs/mapa', { enabled: false, leadMinutes: 15 });
  await expect(page.getByRole('button', { name: 'Abrir menú de perfil' })).toBeVisible();
  await page.waitForTimeout(1000);
  await expect(page.locator('ion-toast.class-alert-toast')).toHaveCount(0);
});
