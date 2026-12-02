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

test('el plano del piso resalta el lugar que se abrió desde su detalle', async ({ page }) => {
  await enterApp(page, '/lugar/salon-132');
  await visible(page).getByRole('button', { name: 'Ver edificio y pisos' }).click();

  const screen = visible(page);
  await expect(screen.getByRole('heading', { name: 'Plano de piso 2' })).toBeVisible();
  const plan = screen.getByRole('group', { name: 'Plano de piso 2 de Edificio 1' });
  await expect(plan.locator('[data-place="salon-132"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(screen.locator('.building__selection')).toContainText('Salón 132');
});

test('al seleccionar un espacio se dibuja la ruta interior con sus indicaciones', async ({ page }) => {
  await enterApp(page, '/edificios/edificio-1?piso=2&lugar=salon-132');
  const screen = visible(page);
  await expect(screen.locator('.floor-plan__route')).toBeVisible();
  const steps = screen.locator('.building__steps li');
  await expect(steps).toHaveText([
    'Entra por el acceso principal y sube por la escalera central al piso 2.',
    'Camina hacia el oeste.',
    'Salón 132 queda a tu derecha.',
  ]);

  // Prototipado se alcanza por el pasillo que lo une con el pasillo principal.
  await screen.locator('[data-place="lab-prototipado"]').click();
  await expect(steps.last()).toHaveText('Laboratorio de prototipado queda al frente.');

  // Deseleccionar quita la ruta.
  await screen.locator('[data-place="lab-prototipado"]').click();
  await expect(screen.locator('.floor-plan__route')).toHaveCount(0);
  await expect(screen.locator('.building__selection')).toHaveCount(0);
});

test('tocar un espacio del plano lo selecciona y abre su detalle', async ({ page }) => {
  await enterApp(page, '/edificios/edificio-1?piso=2');
  const screen = visible(page);
  await expect(screen.locator('.building__selection')).toHaveCount(0);

  const ceramica = screen.getByRole('button', { name: 'Laboratorio de Cerámica', exact: true });
  await ceramica.click();
  await expect(ceramica).toHaveAttribute('aria-pressed', 'true');
  await expect(screen.locator('.building__selection')).toContainText('Laboratorio de Cerámica');

  // Tocarlo de nuevo lo deselecciona.
  await ceramica.click();
  await expect(screen.locator('.building__selection')).toHaveCount(0);

  await screen.locator('[data-place="salon-131"]').click();
  await screen.locator('.building__selection').getByRole('button', { name: 'Ver detalle' }).click();
  await expect(page).toHaveURL(/\/lugar\/salon-131$/);
});

test('cada piso muestra su propio plano', async ({ page }) => {
  await enterApp(page, '/edificios/edificio-1?piso=2');
  const screen = visible(page);
  await screen.locator('[data-place="salon-132"]').click();

  await screen.getByRole('button', { name: 'PB', exact: true }).click();
  await expect(screen.getByRole('heading', { name: 'Plano de planta baja' })).toBeVisible();
  await expect(screen.locator('[data-place="salon-sutton"]')).toBeVisible();
  await expect(screen.locator('[data-place="salon-132"]')).toHaveCount(0);
  // Cambiar de piso limpia la selección.
  await expect(screen.locator('.building__selection')).toHaveCount(0);

  await screen.getByRole('button', { name: '1', exact: true }).click();
  await expect(screen.locator('[data-place="salon-cisco"]')).toBeVisible();
  await expect(screen.locator('[data-place="lab-joyeria"]')).toBeVisible();
});

test('los edificios sin croquis no muestran plano', async ({ page }) => {
  await enterApp(page, '/edificios/cafeteria');
  const screen = visible(page);
  await expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(screen.locator('.floor-plan')).toHaveCount(0);
});
