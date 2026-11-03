import { useIonRouter } from '@ionic/vue';
import { useRoute } from 'vue-router';

import { useSessionStore } from '@/stores/session';

/**
 * Las pantallas de permiso se usan en el flujo de entrada y desde Perfil.
 * Esto decide a dónde ir al terminar en cada caso.
 */
export function useLocationFlow(): { finish: () => Promise<void>; showDenied: () => void } {
  const session = useSessionStore();
  const ionRouter = useIonRouter();
  const isEntryFlow = useRoute().meta.step === 'permission';
  let finished = false;

  async function finish(): Promise<void> {
    // Al volver de ajustes pueden dispararse varios eventos; solo se navega una vez.
    if (finished) return;
    finished = true;

    if (isEntryFlow) {
      await session.completeLocationStep();
      ionRouter.replace('/tabs/mapa');
    } else if (ionRouter.canGoBack()) {
      ionRouter.back();
    } else {
      ionRouter.replace('/tabs/perfil');
    }
  }

  function showDenied(): void {
    ionRouter.replace(isEntryFlow ? '/permiso-denegado' : '/ubicacion/denegado');
  }

  return { finish, showDenied };
}
