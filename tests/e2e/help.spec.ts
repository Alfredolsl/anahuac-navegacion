import { expect, test, type Page } from '@playwright/test';

async function openHelp(page: Page): Promise<void> {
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
  await page.goto('/tabs/ayuda');
  await expect(page.getByRole('heading', { name: 'Ayuda y soporte' })).toBeVisible();
}

test('muestra las secciones del frame con la tab activa', async ({ page }) => {
  await openHelp(page);

  await expect(page.getByRole('heading', { name: 'Preguntas frecuentes' })).toBeVisible();
  await expect(page.locator('.faq-item__label')).toHaveText([
    '¿Cómo inicio una ruta?',
    '¿Cómo consulto un salón?',
    'Mi ubicación no aparece',
  ]);
  await expect(page.getByRole('heading', { name: '¿Necesitas más ayuda?' })).toBeVisible();
  await expect(page.locator('ion-tab-button.tab-selected')).toHaveText('Ayuda');
});

test('las preguntas se despliegan y se contraen', async ({ page }) => {
  await openHelp(page);
  const question = page.getByRole('button', { name: 'Mi ubicación no aparece' });
  const answer = page.getByText('Revisa que tu dispositivo tenga la ubicación encendida');

  await expect(answer).toBeHidden();
  await expect(question).toHaveAttribute('aria-expanded', 'false');

  await question.click();
  await expect(answer).toBeVisible();
  await expect(question).toHaveAttribute('aria-expanded', 'true');

  await question.click();
  await expect(answer).toBeHidden();
});

test('"Ver tutorial de nuevo" repite el onboarding y regresa a Ayuda', async ({ page }) => {
  await openHelp(page);
  await page.getByRole('button', { name: 'Ver tutorial de nuevo' }).click();
  await expect(page).toHaveURL(/\/repaso-onboarding$/);

  await page.getByRole('button', { name: 'Omitir' }).click();
  await expect(page).toHaveURL(/\/tabs\/ayuda$/);
});

for (const channel of ['Chat', 'Correo', 'Teléfono']) {
  test(`${channel} avisa que aún no está disponible`, async ({ page }) => {
    await openHelp(page);
    await page.getByRole('button', { name: channel, exact: true }).click();
    await expect(page.locator('ion-toast').getByText(`${channel}: este canal aún no está disponible.`)).toBeVisible();
    await expect(page).toHaveURL(/\/tabs\/ayuda$/);
  });
}

test('la búsqueda abre Búsquedas y regresa a Ayuda', async ({ page }) => {
  await openHelp(page);
  await page.getByRole('button', { name: '¿A dónde quieres ir?' }).click();
  await expect(page).toHaveURL(/\/buscar$/);

  await page.getByRole('button', { name: 'Regresar' }).click();
  await expect(page).toHaveURL(/\/tabs\/ayuda$/);
});
