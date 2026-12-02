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

test('la búsqueda abre el detalle como panel sobre el mapa', async ({ page }) => {
  await enterApp(page, '/buscar');
  await page.getByRole('searchbox', { name: '¿A dónde quieres ir?' }).fill('132');
  await page.getByRole('button', { name: /^Salón 132/ }).click();

  await expect(page).toHaveURL(/\/lugar\/salon-132$/);
  const panel = visible(page).locator('.detail__panel');
  await expect(panel.getByRole('heading', { level: 1, name: 'Salón 132' })).toBeVisible();
  await expect(panel).toContainText('Edificio 1, Piso 2');
  // Sin permiso de ubicación no hay distancia que mostrar.
  await expect(panel.locator('.detail__distance')).toHaveCount(0);
  await expect(panel.getByRole('button', { name: 'Iniciar viaje' })).toBeVisible();
  await expect(panel.getByRole('button', { name: 'Ver edificio y pisos' })).toBeVisible();
  await expect(visible(page).locator('.campus-map__pin[data-place="salon-132"]')).toBeVisible();
  await expect(page.locator('ion-tab-bar')).toBeHidden();

  await panel.getByRole('button', { name: 'Iniciar viaje' }).click();
  await expect(page).toHaveURL(/\/navegacion\?destino=salon-132$/);
});

test('el detalle marca destacados y regresa', async ({ page }) => {
  await enterApp(page, '/lugar/salon-133');
  const panel = visible(page).locator('.detail__panel');

  await panel.getByRole('button', { name: 'Agregar Salón 133 a destacados' }).click();
  await expect(panel.getByRole('button', { name: 'Quitar Salón 133 de destacados' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  await page.goto('/tabs/destacados');
  await expect(page.locator('.place-row__name').first()).toHaveText('Salón 133');
});

test('"Ver edificio y pisos" abre el piso del lugar y lista sus espacios', async ({ page }) => {
  await enterApp(page, '/lugar/salon-132');
  await visible(page).getByRole('button', { name: 'Ver edificio y pisos' }).click();

  await expect(page).toHaveURL(/\/edificios\/edificio-1\?piso=2&lugar=salon-132$/);
  const screen = visible(page);
  await expect(screen.getByRole('heading', { level: 1, name: 'Edificio 1' })).toBeVisible();
  await expect(screen.getByRole('button', { name: '2', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(screen.getByRole('heading', { name: 'Espacios en piso 2' })).toBeVisible();
  // Directorio real del Edificio 1, nivel 2; sin GPS se ordena por nombre y no muestra distancias.
  await expect(screen.locator('.place-row__name')).toHaveText([
    'Cámara Gesell',
    'Escuela Internacional de Biotecnología',
    'Escuela Internacional de Ingeniería',
    'Escuela Internacional de Psicología',
    'Laboratorio de Cerámica',
    'Laboratorio de modas',
    'Laboratorio de prototipado',
    'Salón 131',
    'Salón 132',
    'Salón 133',
    'Salón 135',
    'Salón 136',
  ]);
  await expect(screen.locator('.place-row__main .place-row__detail')).toHaveCount(12);
  await expect(screen.getByRole('button', { name: '3', exact: true })).toHaveCount(0);

  await screen.getByRole('button', { name: 'PB', exact: true }).click();
  await expect(screen.getByRole('heading', { name: 'Espacios en planta baja' })).toBeVisible();
  await expect(screen.locator('.place-row__name')).toHaveText([
    'Atención preuniversitaria',
    'CAE',
    'Clínica de fisioterapia',
    'Sala de juicios orales',
    'Salón Sutton',
  ]);

  await screen.locator('.place-row__main').first().click();
  await expect(page).toHaveURL(/\/lugar\/atencion-preuniversitaria$/);
});

test('Perfil lista los edificios', async ({ page }) => {
  await enterApp(page, '/edificios');
  await visible(page).getByRole('button', { name: 'Talleres' }).click();
  await expect(page).toHaveURL(/\/edificios\/talleres$/);
  await expect(visible(page).getByText('Ubicación en el mapa por confirmar')).toBeVisible();
  await expect(visible(page).locator('.place-row__name')).toHaveText([
    'Laboratorio de Fotografía',
    'Taller de maderas',
  ]);
});

test('las insignias de edificio listan sus lugares y enlazan a sus pisos', async ({ page }) => {
  await enterApp(page, '/tabs/mapa');
  const badge = page.getByRole('button', { name: 'Edificio de contabilidad: 2 lugares' });
  await expect(badge).toBeVisible();
  await badge.click();

  const card = page.locator('.map-overlay__selection');
  await expect(card).toContainText('Edificio de contabilidad');
  await expect(card.locator('.place-row__name')).toHaveText(['Auditorio San Juan Pablo II', 'CASA']);

  await card.getByRole('button', { name: 'Cerrar' }).click();
  await expect(card).toBeHidden();

  await badge.click();
  await card.getByRole('button', { name: 'Ver edificio y pisos' }).click();
  await expect(page).toHaveURL(/\/edificios\/contabilidad$/);
});

test('solo los edificios con ubicación confirmada aparecen en el mapa', async ({ page }) => {
  await enterApp(page, '/tabs/mapa');
  await expect(page.getByRole('button', { name: 'Edificio 1: 25 lugares' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cafetería: 2 lugares' })).toBeVisible();
  await expect(page.locator('.campus-map__building')).toHaveCount(5);
});

test('un lugar sin ubicación confirmada lo indica en el panel', async ({ page }) => {
  await enterApp(page, '/lugar/salon-4d-ai-lab');
  const panel = visible(page).locator('.detail__panel');
  await expect(panel.getByRole('heading', { level: 1, name: 'Salón 4D AI Lab' })).toBeVisible();
  await expect(panel.getByText('Ubicación en el mapa por confirmar')).toBeVisible();
  await expect(visible(page).locator('.campus-map__pin')).toHaveCount(0);
  await expect(panel.getByRole('button', { name: 'Iniciar viaje' })).toBeVisible();
});

test('"Cerca de mí" queda alineado a la izquierda, igual que la búsqueda', async ({ page }) => {
  await enterApp(page, '/tabs/mapa');
  const nearby = await page.getByRole('button', { name: 'Cerca de mí' }).boundingBox();
  const search = await page.getByRole('button', { name: '¿A dónde quieres ir?' }).boundingBox();
  expect(nearby!.x).toBeCloseTo(search!.x, 0);
});

test('un lugar inexistente muestra un aviso', async ({ page }) => {
  await enterApp(page, '/lugar/no-existe');
  await expect(page.getByRole('heading', { name: 'No encontramos este lugar' })).toBeVisible();
  await page.getByRole('button', { name: 'Buscar un lugar' }).click();
  await expect(page).toHaveURL(/\/buscar$/);
});

test.describe('con el GPS en la Cafetería', () => {
  test.use({ geolocation: { latitude: 21.062289, longitude: -86.843533 }, permissions: ['geolocation'] });

  test('el detalle muestra la distancia real y se actualiza al moverse', async ({ page, context }) => {
    await enterApp(page, '/lugar/salon-132');
    const distance = visible(page).locator('.detail__distance');
    await expect(distance).toHaveText('80 m');
    await expect(visible(page).locator('.campus-map__user')).toBeVisible();

    // Caminando hasta la puerta del salón.
    await context.setGeolocation({ latitude: 21.0624325, longitude: -86.8442683 });
    await expect(distance).toHaveText('5 m');
  });

  test('Edificios y pisos ordena los espacios del más cercano al más lejano', async ({ page }) => {
    await enterApp(page, '/edificios/edificio-1?piso=2');
    const screen = visible(page);
    await expect(screen.locator('.place-row__name').first()).toHaveText('Escuela Internacional de Biotecnología');
    await expect(screen.locator('.place-row__name').last()).toHaveText('Cámara Gesell');
    await expect(screen.locator('.place-row').first()).toContainText('30 m');
    await expect(screen.locator('.place-row').last()).toContainText('90 m');
  });
});
