import { expect, test, type Page } from '@playwright/test';

/** Llega a Iniciar sesión con el onboarding ya visto. */
async function openLogin(page: Page): Promise<void> {
  await page.goto('/onboarding');
  await page.evaluate(() => {
    localStorage.setItem('CapacitorStorage.anahuac.session', JSON.stringify({ onboardingDone: true }));
  });
  await page.goto('/login');
}

test('el ojo muestra y oculta la contraseña', async ({ page }) => {
  await openLogin(page);
  const password = page.getByLabel('Contraseña', { exact: true });
  await password.fill('Secreta123');

  // Oculta al inicio: ojo cerrado y campo tipo password.
  const show = page.getByRole('button', { name: 'Mostrar contraseña' });
  await expect(password).toHaveAttribute('type', 'password');
  await expect(show).toHaveAttribute('aria-pressed', 'false');

  await show.click();
  await expect(password).toHaveAttribute('type', 'text');
  await expect(password).toHaveValue('Secreta123');
  const hide = page.getByRole('button', { name: 'Ocultar contraseña' });
  await expect(hide).toHaveAttribute('aria-pressed', 'true');

  await hide.click();
  await expect(password).toHaveAttribute('type', 'password');
  await expect(password).toHaveValue('Secreta123');
});

test('en el registro cada campo de contraseña tiene su propio ojo', async ({ page }) => {
  await openLogin(page);
  await page.getByRole('button', { name: 'Regístrate' }).click();

  const password = page.getByLabel('Contraseña', { exact: true });
  const confirmation = page.getByLabel('Confirmar contraseña', { exact: true });
  await expect(page.getByRole('button', { name: 'Mostrar contraseña' })).toHaveCount(2);

  await page.getByRole('button', { name: 'Mostrar contraseña' }).first().click();
  await expect(password).toHaveAttribute('type', 'text');
  await expect(confirmation).toHaveAttribute('type', 'password');
});

test('los campos que no son contraseña no tienen ojo', async ({ page }) => {
  await openLogin(page);
  await expect(page.getByRole('button', { name: /contraseña/i })).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Mostrar contraseña' })).toHaveCount(1);
});
