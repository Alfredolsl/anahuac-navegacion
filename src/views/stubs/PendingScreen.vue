<template>
  <ion-page>
    <ion-header v-if="!isTab">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/mapa" text="" />
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="screen pending">
        <h1 class="t-title">{{ title }}</h1>
        <p class="t-caption">Esta pantalla está pendiente de construir.</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonToolbar } from '@ionic/vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const title = route.meta.title;
const isTab = route.path.startsWith('/tabs/');
</script>

<style scoped>
.pending {
  gap: var(--space-12);
}
</style>
