<template>
  <ion-page>
    <ion-content :scroll-y="false">
      <CampusMap :user-position="location.position" />

      <div class="map-overlay">
        <button class="map-overlay__nearby" type="button" @click="ionRouter.push('/cerca')">
          <PinIcon size="sm" />
          Cerca de mí
        </button>

        <AppCard v-if="trip.pending" eyebrow="Viaje pendiente" :title="`¿Aún vas a ${trip.pending.destinationName}?`">
          <div class="map-overlay__trip-actions">
            <AppButton variant="tertiary" @click="trip.dismissPending">No</AppButton>
            <AppButton @click="ionRouter.push('/navegacion')">Continuar viaje</AppButton>
          </div>
        </AppCard>

        <SearchTrigger @click="ionRouter.push('/buscar')" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import { useRoute } from 'vue-router';

import CampusMap from '@/components/map/CampusMap.vue';
import AppButton from '@/components/ui/AppButton.vue';
import AppCard from '@/components/ui/AppCard.vue';
import PinIcon from '@/components/ui/PinIcon.vue';
import SearchTrigger from '@/components/ui/SearchTrigger.vue';
import { useLocationStore } from '@/stores/location';
import { useTripStore } from '@/stores/trip';

const location = useLocationStore();
const trip = useTripStore();
const route = useRoute();
const ionRouter = useIonRouter();

void trip.loadPending(route.query.viajePendiente === '1');
onIonViewWillEnter(() => location.refresh());
</script>

<style scoped>
.map-overlay {
  position: absolute;
  inset: auto 0 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
  align-items: flex-end;
  padding: 0 var(--screen-gutter) var(--space-12);
  pointer-events: none;
}

.map-overlay > * {
  pointer-events: auto;
}

.map-overlay__nearby {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  padding: var(--space-16) var(--space-12);
  font: var(--type-caption-medium);
  color: var(--color-text);
  cursor: pointer;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
}

.map-overlay__trip-actions {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: var(--space-10);
}
</style>
