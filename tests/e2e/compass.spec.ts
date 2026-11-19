import { expect, test, type Page } from '@playwright/test';

async function openMap(page: Page): Promise<void> {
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
  await page.goto('/tabs/mapa');
}

test('la brújula está arriba a la izquierda, con el norte naranja y sin sombra', async ({ page }) => {
  await openMap(page);
  const compass = page.getByRole('button', { name: /Brújula/ });
  await expect(compass).toBeVisible();

  const box = await compass.boundingBox();
  expect(box!.x).toBeCloseTo(24, 0);
  expect(box!.y).toBeLessThan(80);
  expect(box!.width).toBeCloseTo(48, 0);

  await expect(compass).toHaveCSS('box-shadow', 'none');
  await expect(compass).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(compass.locator('.compass__north')).toHaveCSS('fill', 'rgb(241, 93, 34)');
});

test('tocar la brújula regresa el mapa a la vista del campus', async ({ page }) => {
  await openMap(page);
  const building = page.locator('[data-building="edificio-1"]');
  await expect(building).toBeInViewport();

  // Arrastra el mapa con el dedo hacia la izquierda hasta sacar el Edificio 1 (el dispositivo emulado es
  // táctil). En horizontal: los límites del campus dejan más margen que en vertical.
  const canvas = (await page.locator('.campus-map__canvas').boundingBox())!;
  const x = canvas.x + canvas.width * 0.8;
  const y = canvas.y + canvas.height * 0.5;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let step = 1; step <= 10; step += 1) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - step * 30, y }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(building).not.toBeInViewport();

  await page.getByRole('button', { name: /Brújula/ }).click();
  await expect(building).toBeInViewport();
});
