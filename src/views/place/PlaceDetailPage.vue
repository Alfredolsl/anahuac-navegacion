<template>
  <ion-page>
    <ion-content :scroll-y="false">
      <template v-if="saved.ready">
        <!-- Wireframe RF-01/RF-11/RF-17 y patrón "Paneles inferiores · detalle de lugar": panel sobre el mapa. -->
        <template v-if="place">
          <CampusMap :user-position="location.position" :selected-place="marker" />

          <button class="detail__back" type="button" aria-label="Regresar" @click="goBack">
            <AppIcon name="chevron-left" />
          </button>

          <section class="detail__panel" :aria-labelledby="titleId">
            <span class="detail__handle" aria-hidden="true"></span>

            <div class="detail__header">
              <div class="detail__title">
                <h1 :id="titleId" class="detail__name">{{ place.name }}</h1>
                <p class="detail__location">{{ describePlaceLocation(place) }}</p>
              </div>
              <span v-if="distance" class="detail__distance" aria-label="Distancia desde tu ubicación">{{
                distance
              }}</span>
              <FavoriteToggle
                :place-name="place.name"
                :active="saved.isFeatured(place.id)"
                @click="saved.toggleFeatured(place.id)"
              />
            </div>

            <p v-if="!marker" class="detail__pending">
              <AppIcon name="info" :size="16" />
              Ubicación en el mapa por confirmar
            </p>

            <button class="detail__link" type="button" @click="openBuilding">
              Ver edificio y pisos
              <AppIcon name="chevron-right" :size="16" />
            </button>

            <AppButton @click="ionRouter.push(`/navegacion?destino=${place.id}`)">Iniciar viaje</AppButton>
          </section>
        </template>

        <div v-else class="screen detail__missing">
          <h1 class="t-title">No encontramos este lugar</h1>
          <p class="t-body">Puede que el enlace sea incorrecto o que el lugar ya no exista.</p>
          <AppButton @click="ionRouter.replace('/buscar')">Buscar un lugar</AppButton>
        </div>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import { computed, useId } from 'vue';
import { useRoute } from 'vue-router';

import CampusMap, { type PlaceMarker } from '@/components/map/CampusMap.vue';
import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import FavoriteToggle from '@/components/ui/FavoriteToggle.vue';
import { describePlaceLocation, distanceTo, formatDistance } from '@/services/places.service';
import { useLocationStore } from '@/stores/location';
import { useSavedPlacesStore } from '@/stores/savedPlaces';

const saved = useSavedPlacesStore();
const location = useLocationStore();
const ionRouter = useIonRouter();
const titleId = useId();
// Ionic conserva cada página en la pila, así que el id se lee una vez y no cambia.
const id = String(useRoute().params.id);

const place = computed(() => saved.places.find((candidate) => candidate.id === id));
/** Distancia real desde el GPS; se actualiza mientras el usuario camina. */
const distance = computed(() => {
  const meters = place.value ? distanceTo(location.position, place.value) : null;
  return meters === null ? null : formatDistance(meters);
});
const marker = computed<PlaceMarker | null>(() =>
  place.value?.geo ? { id: place.value.id, name: place.value.name, geo: place.value.geo } : null,
);

function goBack(): void {
  if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.replace('/tabs/mapa');
  }
}

function openBuilding(): void {
  if (!place.value) return;
  ionRouter.push(`/edificios/${place.value.buildingId}?piso=${place.value.floor ?? 'PB'}&lugar=${place.value.id}`);
}

void saved.hydrate();
onIonViewWillEnter(() => location.refresh());
</script>

<style scoped>
/* Botón de ícono circular del sistema (06 · Controles). */
.detail__back {
  position: absolute;
  top: calc(var(--space-16) + var(--safe-top));
  left: var(--screen-gutter);
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--size-control);
  height: var(--size-control);
  padding: 0;
  color: var(--color-text);
  cursor: pointer;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-pill);
}

.detail__back:active {
  background: var(--color-surface-subtle);
}

.detail__panel {
  position: absolute;
  inset: auto 0 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  padding: var(--space-12) var(--screen-gutter) calc(var(--space-24) + var(--safe-bottom));
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  border-radius: var(--radius-panel) var(--radius-panel) 0 0;
}

.detail__handle {
  align-self: center;
  width: var(--size-sheet-handle-width);
  height: var(--size-sheet-handle-height);
  background: var(--color-border-strong);
  border-radius: var(--radius-pill);
}

.detail__header {
  display: flex;
  gap: var(--space-8);
  align-items: center;
}

.detail__title {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.detail__name {
  margin: 0;
  font: var(--type-h4);
  color: var(--color-text);
}

.detail__location,
.detail__distance {
  margin: 0;
  font: var(--type-caption);
  color: var(--color-text-secondary);
}

.detail__distance {
  flex: none;
}

.detail__pending {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  margin: 0;
  font: var(--type-caption);
  color: var(--color-status-info);
}

.detail__link {
  display: flex;
  gap: var(--space-4);
  align-items: center;
  align-self: flex-start;
  min-height: 32px;
  padding: 0;
  font: var(--type-label);
  color: var(--color-text-link);
  cursor: pointer;
  background: none;
  border: 0;
}

.detail__missing {
  gap: var(--space-16);
}
</style>
