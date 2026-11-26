import { toastController, useIonRouter } from '@ionic/vue';
import { onBeforeUnmount, onMounted } from 'vue';

import { classDueForAlert, occurrenceKey } from '@/services/class-alerts.service';
import { reservationDueForAlert } from '@/services/reservation.service';
import { useAlertsStore } from '@/stores/alerts';
import { useReservationsStore } from '@/stores/reservations';
import { useSavedPlacesStore } from '@/stores/savedPlaces';

const CHECK_EVERY_MS = 30_000;
/** Clases ya avisadas en esta sesión de la app: cada clase se avisa una sola vez. */
const notified = new Set<string>();

/**
 * Alerta de clase dentro de la app: mientras está abierta, avisa cuando falta la anticipación elegida.
 * Las notificaciones con la app cerrada requieren el plugin de notificaciones locales.
 */
export function useClassAlerts(): void {
  const alerts = useAlertsStore();
  const saved = useSavedPlacesStore();
  const reservations = useReservationsStore();
  const ionRouter = useIonRouter();
  let timer: ReturnType<typeof setInterval> | undefined;

  async function present(message: string, placeId: string): Promise<void> {
    const toast = await toastController.create({
      message,
      duration: 10_000,
      position: 'top',
      cssClass: 'class-alert-toast',
      buttons: [
        { text: 'Ver ruta', handler: () => ionRouter.push(`/navegacion?destino=${placeId}`) },
        { text: 'Cerrar', role: 'cancel' },
      ],
    });
    await toast.present();
  }

  const minutesText = (minutes: number) => (minutes === 1 ? '1 minuto' : `${minutes} minutos`);

  /** Reserva de espacio que empieza pronto ("Te avisaremos 15 minutos antes"). */
  async function checkReservation(now: Date): Promise<void> {
    await reservations.refresh();
    const due = reservationDueForAlert(reservations.mine, now, alerts.leadMinutes);
    if (!due) return;
    const key = `reserva|${due.reservation.folio}`;
    if (notified.has(key)) return;
    notified.add(key);
    const place = saved.places.find(({ id }) => id === due.reservation.placeId);
    await present(
      `Tu reserva${place ? ` en ${place.name}` : ''} empieza en ${minutesText(due.minutesUntil)}.`,
      due.reservation.placeId,
    );
  }

  async function check(): Promise<void> {
    await Promise.all([alerts.hydrate(), saved.hydrate()]);
    if (!alerts.enabled) return;

    const now = new Date();
    await checkReservation(now);
    const due = classDueForAlert(now, alerts.leadMinutes);
    if (!due) return;
    const key = occurrenceKey(due.session, now);
    if (notified.has(key)) return;
    notified.add(key);

    const place = saved.places.find(({ id }) => id === due.session.placeId);
    await present(
      `Tu clase de ${due.session.course} empieza en ${minutesText(due.minutesUntil)}${place ? ` · ${place.name}` : ''}.`,
      due.session.placeId,
    );
  }

  onMounted(() => {
    void check();
    timer = setInterval(() => void check(), CHECK_EVERY_MS);
  });
  onBeforeUnmount(() => clearInterval(timer));
}
