<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />
      <ion-tab-bar slot="bottom">
        <ion-tab-button v-for="tab in TABS" :key="tab.id" :tab="tab.id" :href="`/tabs/${tab.id}`">
          <AppIcon :name="tab.icon" :size="26" />
          <span class="tab-indicator" aria-hidden="true"></span>
          <!-- Solo ícono en pantalla; el nombre sigue disponible para lectores de pantalla. -->
          <ion-label class="tab-label">{{ tab.label }}</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/vue';

import AppIcon, { type IconName } from '@/components/ui/AppIcon.vue';
import { useClassAlerts } from '@/composables/useClassAlerts';

const TABS: { id: string; label: string; icon: IconName }[] = [
  { id: 'mapa', label: 'Mapa', icon: 'map' },
  { id: 'disponibilidad', label: 'Disponibilidad', icon: 'calendar-check' },
  { id: 'destacados', label: 'Destacados', icon: 'star' },
  { id: 'ayuda', label: 'Ayuda', icon: 'circle-help' },
];

// Avisos de próximas clases mientras el usuario está en la app.
useClassAlerts();
</script>
