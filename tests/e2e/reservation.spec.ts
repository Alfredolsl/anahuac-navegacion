import { expect, test, type Page } from '@playwright/test';

/** Lunes 16 de noviembre de 2026, 3:00 pm en Cancún: el momento de los mockups de Figma. */
const MONDAY_3PM = new Date(Date.UTC(2026, 10, 16, 20, 0));
const USER = 'nlimon@anahuac.mx';

const reservation = (overrides: Record<string, unknown> = {}) => ({
  folio: 'RES-0001',
  placeId: 'salon-conferencias',
  date: '2026-11-16',
  start: '16:00',
  end: '17:30',
  reason: 'Trabajo en equipo',
  people: 6,
  note: '',
  userEmail: USER,
  status: 'confirmed',
  createdAt: '2026-11-16T19:00:00.000Z',
  ...overrides,
});

async function enterApp(page: Page, path: string, reservations: object[] = [], at = MONDAY_3PM): Promise<void> {
  await page.clock.setFixedTime(at);
  await page.addInitScript(
    ({ seeded, email }) => {
      localStorage.setItem(
        'CapacitorStorage.anahuac.session',
        JSON.stringify({ onboardingDone: true, locationAsked: true, user: { name: 'Natalia Limón', email } }),
      );
      if (!sessionStorage.getItem('reservas-sembradas')) {
        localStorage.setItem('CapacitorStorage.anahuac.reservations', JSON.stringify(seeded));
        sessionStorage.setItem('reservas-sembradas', '1');
      }
    },
    { seeded: reservations, email: USER },
  );
  await page.goto(path);
}

const form = (page: Page) => page.locator('.ion-page:not(.ion-page-hidden) form.booking');
const block = (page: Page, time: string) => form(page).getByRole('button', { name: new RegExp(`^${time}`) });

async function fillForm(page: Page, people = '6'): Promise<void> {
  await block(page, '16:00').click();
  await form(page).getByLabel('Motivo').selectOption('Trabajo en equipo');
  await form(page).getByLabel('Número de personas').fill(people);
}

test('reserva un espacio libre y muestra la confirmación con folio', async ({ page }) => {
  await enterApp(page, '/reservar/salon-conferencias');
  const submit = form(page).getByRole('button', { name: 'Reservar' });

  await expect(form(page)).toContainText('Salón de conferencias');
  await expect(form(page)).toContainText('Hasta 80 personas');
  await expect(form(page).getByRole('heading', { name: 'Día · lunes 16 de noviembre' })).toBeVisible();
  await expect(block(page, '14:30')).toBeDisabled();
  await expect(block(page, '17:30')).toBeDisabled();
  await expect(block(page, '17:30')).toContainText('Ocupado');
  await expect(submit).toBeDisabled();

  await fillForm(page);
  await form(page).getByLabel('Nota opcional').fill('Preparación de proyecto final');
  await expect(form(page)).toContainText('Seleccionado: 16:00–17:30 · 90 minutos');
  await expect(form(page)).toContainText('Confirmación inmediata · Sin aprobación');
  await submit.click();

  await expect(page).toHaveURL(/\/reservar\/confirmada\?folio=RES-0001$/);
  const confirmed = page.locator('.confirmed');
  await expect(confirmed.getByRole('heading', { name: 'Reserva confirmada' })).toBeVisible();
  await expect(confirmed).toContainText('Lunes 16 de noviembre de 2026');
  await expect(confirmed).toContainText('16:00–17:30 · Hora de Cancún');
  await expect(confirmed).toContainText('Trabajo en equipo · 6 personas');
  await expect(confirmed).toContainText('#RES-0001');
  await expect(confirmed).toContainText('Te avisaremos 15 minutos antes');

  await confirmed.getByRole('button', { name: 'Ver mis reservas' }).click();
  await expect(page).toHaveURL(/\/reservas$/);
  await expect(page.getByRole('heading', { name: 'Próximas · 1 activa' })).toBeVisible();
  await expect(page.locator('.mine__card').first()).toContainText('Lun 16 nov · 16:00–17:30');
});

test('dos bloques seguidos de otro día suman 3 horas', async ({ page }) => {
  await enterApp(page, '/reservar/salon-conferencias');
  await form(page).getByRole('button', { name: 'martes 17 de noviembre' }).click();
  await block(page, '16:00').click();
  await block(page, '17:30').click();
  await expect(form(page)).toContainText('Seleccionado: 16:00–19:00 · 3 horas');
});

test('marca el cupo excedido en el campo y no deja reservar', async ({ page }) => {
  await enterApp(page, '/reservar/salon-conferencias');
  await fillForm(page, '120');
  await expect(form(page).getByText('El espacio admite hasta 80 personas.')).toBeVisible();
  await expect(form(page).getByRole('button', { name: 'Reservar' })).toBeDisabled();
  await expect(form(page)).toContainText('Corrige el número de personas para continuar');
});

test('con 2 reservas activas avisa el límite', async ({ page }) => {
  await enterApp(page, '/reservar/salon-conferencias', [
    reservation({ folio: 'RES-0001', placeId: 'salon-132', start: '19:00', end: '20:30' }),
    reservation({ folio: 'RES-0002', placeId: 'salon-122', date: '2026-11-17' }),
  ]);
  await expect(form(page).getByRole('alert')).toContainText('Ya tienes 2 reservas activas');
  await fillForm(page);
  await expect(form(page).getByRole('button', { name: 'Reservar' })).toBeDisabled();
  await form(page).getByRole('button', { name: 'Ver mis reservas' }).click();
  await expect(page).toHaveURL(/\/reservas$/);
});

test('si el espacio se ocupa mientras llenas el formulario, sugiere el siguiente libre', async ({ page }) => {
  await enterApp(page, '/reservar/salon-conferencias');
  await fillForm(page);
  // Alguien más reserva ese bloque antes de que confirmes.
  await page.evaluate(
    (other) => {
      localStorage.setItem('CapacitorStorage.anahuac.reservations', JSON.stringify([other]));
    },
    reservation({ userEmail: 'otra@anahuac.mx' }),
  );

  await form(page).getByRole('button', { name: 'Reservar' }).click();
  await expect(form(page).getByRole('alert')).toContainText('El espacio ya se ocupó');
  await expect(block(page, '16:00')).toContainText('Ocupado');
  await expect(form(page)).toContainText('Siguiente libre: 19:00–20:30');
  await expect(form(page)).toContainText('Elige otro bloque disponible para continuar');
});

test('sin conexión ofrece reintentar', async ({ page, context }) => {
  await enterApp(page, '/reservar/salon-conferencias');
  await fillForm(page);
  await context.setOffline(true);
  await form(page).getByRole('button', { name: 'Reservar' }).click();
  await expect(form(page).getByRole('alert')).toContainText('Sin conexión');

  await context.setOffline(false);
  await form(page).getByRole('button', { name: 'Reintentar' }).click();
  await expect(page).toHaveURL(/\/reservar\/confirmada\?folio=RES-0001$/);
});

test('Mis reservas permite cancelar desde un panel inferior', async ({ page }) => {
  await enterApp(page, '/reservas', [
    reservation(),
    reservation({ folio: 'RES-0002', date: '2026-11-13', start: '11:30', end: '13:00', reason: 'Estudio' }),
  ]);
  await expect(page.getByRole('heading', { name: 'Próximas · 1 activa' })).toBeVisible();
  await expect(page.locator('.mine__card--past')).toContainText('Vie 13 nov · 11:30–13:00');
  await expect(page.locator('.mine__card--past')).toContainText('Estudio · Finalizada');

  await page.getByRole('button', { name: 'Cancelar reserva de Salón de conferencias' }).click();
  const sheet = page.locator('ion-modal');
  await expect(sheet.getByRole('heading', { name: '¿Cancelar reserva?' })).toBeVisible();
  await expect(sheet).toContainText('#RES-0001');
  await sheet.getByRole('button', { name: 'Cancelar reserva', exact: true }).click();

  await expect(page.getByRole('status')).toContainText('Reserva cancelada');
  await expect(page.getByRole('heading', { name: 'Próximas · 0 activas' })).toBeVisible();
});

test('sin reservas muestra el estado vacío y lleva a Disponibilidad', async ({ page }) => {
  await enterApp(page, '/reservas');
  await expect(page.getByRole('heading', { name: 'No tienes reservas' })).toBeVisible();
  await page.getByRole('button', { name: 'Ver disponibilidad' }).click();
  await expect(page).toHaveURL(/\/tabs\/disponibilidad$/);
});

test('avisa 15 minutos antes de una reserva', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('CapacitorStorage.anahuac.alerts', JSON.stringify({ enabled: true, leadMinutes: 15 }));
  });
  // 3:45 pm: la reserva de las 4:00 pm está a 15 minutos.
  await enterApp(page, '/tabs/mapa', [reservation()], new Date(Date.UTC(2026, 10, 16, 20, 45)));
  await expect(page.locator('ion-toast.class-alert-toast')).toContainText(
    'Tu reserva en Salón de conferencias empieza en 15 minutos.',
  );
});
