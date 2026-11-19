<template>
  <ion-page>
    <ion-content>
      <!-- Wireframe RF-04/RF-05 "Llegada". -->
      <div class="screen arrival">
        <div class="arrival__main">
          <span class="arrival__badge" aria-hidden="true">
            <AppIcon name="map-pin" :size="56" />
          </span>
          <h1 class="t-title">¡Llegaste a tu destino!</h1>
          <p v-if="place" class="t-body arrival__place">{{ place.name }} · {{ describePlaceLocation(place) }}</p>
        </div>

        <div class="arrival__actions">
          <AppButton @click="finish">Finalizar viaje</AppButton>
          <button class="text-link arrival__report" type="button" @click="reportProblem">Reportar un problema</button>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import { describePlaceLocation } from '@/services/places.service';
import { useSavedPlacesStore } from '@/stores/savedPlaces';
import { useTripStore } from '@/stores/trip';

const saved = useSavedPlacesStore();
const trip = useTripStore();
const ionRouter = useIonRouter();
const destinationId = String(useRoute().query.destino ?? '');

const place = computed(() => saved.places.find(({ id }) => id === destinationId));

/** El reporte ya sabe de qué lugar se trata y que es un problema de la ruta. */
function reportProblem(): void {
  const tipo = encodeURIComponent('Ruta o indicaciones incorrectas');
  ionRouter.push(`/reportar?lugar=${destinationId}&tipo=${tipo}`);
}

function finish(): void {
  ionRouter.navigate('/tabs/mapa', 'root', 'replace');
}

void saved.hydrate();
// Al llegar, el viaje termina: el mapa ya no debe preguntar "¿Aún vas a…?".
void trip.end();
</script>

<style scoped>
.arrival {
  gap: var(--space-24);
}

.arrival__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-12);
  align-items: center;
  justify-content: center;
  text-align: center;
}

.arrival__badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 128px;
  height: 128px;
  margin-bottom: var(--space-12);
  color: var(--color-on-action-primary);
  background: var(--color-action-primary);
  border-radius: var(--radius-pill);
}

.arrival__place {
  color: var(--color-text-secondary);
}

.arrival__actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  align-items: center;
}

.arrival__report {
  min-height: 32px;
  font: var(--type-label);
}
</style>
