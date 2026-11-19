import { menuController } from '@ionic/vue';

/** Identificador del menú lateral de perfil (ion-menu). */
export const PROFILE_MENU_ID = 'perfil';

export function openProfileMenu(): Promise<boolean> {
  return menuController.open(PROFILE_MENU_ID);
}
