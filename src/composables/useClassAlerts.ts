import { toastController, useIonRouter } from '@ionic/vue';
import { onBeforeUnmount, onMounted } from 'vue';

import { classDueForAlert, occurrenceKey } from '@/services/class-alerts.service';
import { useAlertsStore } from '@/stores/alerts';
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
  const ionRouter = useIonRouter();
  let timer: ReturnType<typeof setInterval> | undefined;

  async function check(): Promise<void> {
    await Promise.all([alerts.hydrate(), saved.hydrate()]);
    if (!alerts.enabled) return;

    const now = new Date();
    const due = classDueForAlert(now, alerts.leadMinutes);
    if (!due) return;
    const key = occurrenceKey(due.session, now);
    if (notified.has(key)) return;
    notified.add(key);

    const place = saved.places.find(({ id }) => id === due.session.placeId);
    const minutes = due.minutesUntil === 1 ? '1 minuto' : `${due.minutesUntil} minutos`;
    const toast = await toastController.create({
      message: `Tu clase de ${due.session.course} empieza en ${minutes}${place ? ` · ${place.name}` : ''}.`,
      duration: 10_000,
      position: 'top',
      cssClass: 'class-alert-toast',
      buttons: [
        { text: 'Ver ruta', handler: () => ionRouter.push(`/navegacion?destino=${due.session.placeId}`) },
        { text: 'Cerrar', role: 'cancel' },
      ],
    });
    await toast.present();
  }

  onMounted(() => {
    void check();
    timer = setInterval(() => void check(), CHECK_EVERY_MS);
  });
  onBeforeUnmount(() => clearInterval(timer));
}
