<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />
      <ion-tab-bar slot="bottom">
        <ion-tab-button v-for="tab in TABS" :key="tab.id" :tab="tab.id" :href="`/tabs/${tab.id}`">
          <ion-label>{{ tab.label }}</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/vue';

const TABS = [
  { id: 'mapa', label: 'Mapa' },
  { id: 'disponibilidad', label: 'Disponibilidad' },
  { id: 'destacados', label: 'Destacados' },
  { id: 'ayuda', label: 'Ayuda' },
  { id: 'perfil', label: 'Perfil' },
];
</script>
