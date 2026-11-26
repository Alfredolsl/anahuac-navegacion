import { expect, test, type Page } from '@playwright/test';

async function openProfileMenu(page: Page): Promise<void> {
  await page.addInitScript(() => {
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
  await page.getByRole('button', { name: 'Abrir menú de perfil' }).click();
  await expect(page.locator('ion-menu').getByRole('heading', { name: 'Perfil' })).toBeVisible();
}

/** Genera en el navegador un PNG rectangular de 600 × 300 para comprobar el recorte cuadrado. */
async function makePng(page: Page): Promise<Buffer> {
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 300;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#432f64';
    context.fillRect(0, 0, 600, 300);
    context.fillStyle = '#f15d22';
    context.fillRect(150, 0, 300, 300);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  return Buffer.from(base64, 'base64');
}

async function chooseFromGallery(page: Page, file: { name: string; mimeType: string; buffer: Buffer }) {
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Elegir de la galería' }).click();
  await (await chooser).setFiles(file);
}

const avatarButton = (page: Page) => page.locator('ion-menu .avatar__button');

test('sin foto muestra las iniciales; al elegir una imagen la recorta y la guarda', async ({ page }) => {
  await openProfileMenu(page);
  await expect(avatarButton(page)).toHaveAccessibleName('Agregar foto de perfil');
  await expect(avatarButton(page)).toContainText('NL');

  await avatarButton(page).click();
  await expect(page.locator('ion-action-sheet')).toContainText('Foto de perfil');
  await expect(page.getByRole('button', { name: 'Tomar foto' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Quitar foto' })).toHaveCount(0);
  await chooseFromGallery(page, { name: 'yo.png', mimeType: 'image/png', buffer: await makePng(page) });

  const photo = page.locator('ion-menu .avatar__photo');
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute('src', /^data:image\/jpeg/);
  expect(await photo.evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight])).toEqual([256, 256]);
  await expect(page.locator('ion-toast')).toContainText('Foto de perfil actualizada.');
  await expect(avatarButton(page)).toHaveAccessibleName('Cambiar foto de perfil');

  // Se conserva al volver a abrir la app.
  await page.reload();
  await page.getByRole('button', { name: 'Abrir menú de perfil' }).click();
  await expect(page.locator('ion-menu .avatar__photo')).toBeVisible();
});

test('"Tomar foto" abre la cámara del teléfono (selector con capture)', async ({ page }) => {
  await openProfileMenu(page);
  await avatarButton(page).click();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Tomar foto' }).click();
  const input = (await chooser).element();
  expect(await input.getAttribute('capture')).toBe('user');
});

test('"Quitar foto" vuelve a las iniciales', async ({ page }) => {
  await openProfileMenu(page);
  await avatarButton(page).click();
  await chooseFromGallery(page, { name: 'yo.png', mimeType: 'image/png', buffer: await makePng(page) });
  await expect(page.locator('ion-menu .avatar__photo')).toBeVisible();

  await avatarButton(page).click();
  await page.getByRole('button', { name: 'Quitar foto' }).click();
  await expect(page.locator('ion-menu .avatar__photo')).toHaveCount(0);
  await expect(avatarButton(page)).toContainText('NL');
});

test('un archivo que no es imagen muestra un aviso y no cambia la foto', async ({ page }) => {
  await openProfileMenu(page);
  await avatarButton(page).click();
  await chooseFromGallery(page, { name: 'notas.txt', mimeType: 'text/plain', buffer: Buffer.from('hola') });
  await expect(page.locator('ion-toast')).toContainText('No pudimos leer esa imagen. Usa una foto JPG o PNG.');
  await expect(page.locator('ion-menu .avatar__photo')).toHaveCount(0);
});
