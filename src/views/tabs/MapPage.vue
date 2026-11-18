<template>
  <ion-page>
    <ion-content :scroll-y="false">
      <CampusMap
        :user-position="location.position"
        :buildings="buildingMarkers"
        :selected-place="selectedPlace"
        @select-building="selectBuilding"
        @map-click="clearSelection"
      />

      <div class="map-overlay">
        <button class="map-overlay__nearby" type="button" @click="ionRouter.push('/cerca')">
          <PinIcon size="sm" />
          Cerca de mí
        </button>

        <AppCard
          v-if="selectedPlace"
          class="map-overlay__selection"
          :eyebrow="describePlaceLocation(selectedPlace)"
          :title="selectedPlace.name"
        >
          <button class="map-overlay__close" type="button" aria-label="Cerrar" @click="clearSelection">
            <AppIcon name="x" :size="20" />
          </button>
          <div class="map-overlay__actions">
            <AppButton variant="secondary" @click="ionRouter.push(`/lugar/${selectedPlace.id}`)">Ver detalle</AppButton>
            <AppButton @click="ionRouter.push(`/navegacion?destino=${selectedPlace.id}`)">Cómo llegar</AppButton>
          </div>
        </AppCard>

        <AppCard
          v-else-if="selectedBuilding"
          class="map-overlay__selection"
          eyebrow="Edificio"
          :title="selectedBuilding.name"
        >
          <button class="map-overlay__close" type="button" aria-label="Cerrar" @click="clearSelection">
            <AppIcon name="x" :size="20" />
          </button>
          <div class="map-overlay__list">
            <PlaceRow
              v-for="place in buildingPlaces"
              :key="place.id"
              :name="place.name"
              :detail="describeFloor(place)"
              @select="ionRouter.push(`/lugar/${place.id}`)"
            />
          </div>
        </AppCard>

        <AppCard
          v-else-if="trip.pending"
          eyebrow="Viaje pendiente"
          :title="`¿Aún vas a ${trip.pending.destinationName}?`"
        >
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
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import CampusMap, { type BuildingMarker } from '@/components/map/CampusMap.vue';
import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import AppCard from '@/components/ui/AppCard.vue';
import PinIcon from '@/components/ui/PinIcon.vue';
import PlaceRow from '@/components/ui/PlaceRow.vue';
import SearchTrigger from '@/components/ui/SearchTrigger.vue';
import { BUILDINGS } from '@/data/buildings.mock';
import { describeFloor, describePlaceLocation, getBuilding, placesInBuilding } from '@/services/places.service';
import { useLocationStore } from '@/stores/location';
import { useSavedPlacesStore } from '@/stores/savedPlaces';
import { useTripStore } from '@/stores/trip';

const location = useLocationStore();
const saved = useSavedPlacesStore();
const trip = useTripStore();
const route = useRoute();
const ionRouter = useIonRouter();

const selectedPlaceId = ref<string | null>(null);
const selectedBuildingId = ref<string | null>(null);

const buildingMarkers = computed<BuildingMarker[]>(() =>
  saved.ready
    ? BUILDINGS.map(({ id, name, map }) => ({ id, name, map, placeCount: placesInBuilding(saved.places, id).length }))
    : [],
);
const selectedPlace = computed(() => saved.places.find((place) => place.id === selectedPlaceId.value) ?? null);
const selectedBuilding = computed(() => (selectedBuildingId.value ? getBuilding(selectedBuildingId.value) : undefined));
const buildingPlaces = computed(() =>
  selectedBuildingId.value ? placesInBuilding(saved.places, selectedBuildingId.value) : [],
);

function selectBuilding(id: string): void {
  selectedPlaceId.value = null;
  selectedBuildingId.value = id;
}

function clearSelection(): void {
  selectedPlaceId.value = null;
  selectedBuildingId.value = null;
}

// "Ver en el mapa" abre /tabs/mapa?lugar=<id>; la pestaña sigue montada, así que se observa el query.
watch(
  () => route.query.lugar,
  (lugar) => {
    if (typeof lugar !== 'string') return;
    selectedBuildingId.value = null;
    selectedPlaceId.value = lugar;
  },
  { immediate: true },
);

void saved.hydrate();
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
  min-height: var(--size-control);
  font: var(--type-label);
  color: var(--color-text);
  cursor: pointer;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-pill);
}

.map-overlay__nearby:active {
  background: var(--color-surface-subtle);
}

.map-overlay__selection {
  position: relative;
}

.map-overlay__close {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  padding: 0;
  color: var(--color-text-secondary);
  cursor: pointer;
  background: none;
  border: 0;
}

.map-overlay__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-10);
}

.map-overlay__list {
  max-height: 40vh;
  margin: calc(-1 * var(--space-8)) calc(-1 * var(--space-12)) calc(-1 * var(--space-16));
  overflow-y: auto;
}

.map-overlay__trip-actions {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: var(--space-10);
}
</style>
