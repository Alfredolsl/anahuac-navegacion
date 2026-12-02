<template>
  <ion-page>
    <ion-content :scroll-y="false">
      <CampusMap
        ref="campusMap"
        :user-position="location.position"
        :buildings="buildingMarkers"
        @select-building="selectBuilding"
        @map-click="clearSelection"
      />

      <!-- Controles superiores, como en Waze: menú de perfil y, debajo, la brújula. -->
      <div class="map-controls">
        <button class="map-controls__menu" type="button" aria-label="Abrir menú de perfil" @click="openProfileMenu">
          <AppIcon name="menu" />
        </button>
        <MapCompass @click="campusMap?.resetView()" />
      </div>

      <div class="map-overlay">
        <button class="map-overlay__nearby" type="button" @click="ionRouter.push('/cerca')">
          <PinIcon size="sm" />
          Cerca de mí
        </button>

        <!-- El panel sube desde abajo y empuja con suavidad a "Cerca de mí". -->
        <Transition name="map-sheet" mode="out-in">
          <div v-if="selectedBuilding" :key="selectedBuilding.id" class="map-sheet">
            <AppCard class="map-overlay__selection" eyebrow="Edificio" :title="selectedBuilding.name">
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
              <button
                class="map-overlay__link"
                type="button"
                @click="ionRouter.push(`/edificios/${selectedBuilding.id}`)"
              >
                Ver edificio y pisos
                <AppIcon name="chevron-right" :size="16" />
              </button>
            </AppCard>
          </div>

          <div v-else-if="trip.pending" key="trip" class="map-sheet">
            <AppCard :eyebrow="tripEyebrow" :title="`¿Aún vas a ${trip.pending.destinationName}?`">
              <div class="map-overlay__trip-actions">
                <AppButton variant="secondary" @click="trip.dismissPending">No</AppButton>
                <AppButton @click="ionRouter.push(`/navegacion?destino=${trip.pending.destinationId}`)">
                  Continuar viaje
                </AppButton>
              </div>
            </AppCard>
          </div>
        </Transition>

        <SearchTrigger @click="ionRouter.push('/buscar')" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import { computed, ref, useTemplateRef } from 'vue';
import { useRoute } from 'vue-router';

import CampusMap, { type BuildingMarker } from '@/components/map/CampusMap.vue';
import MapCompass from '@/components/map/MapCompass.vue';
import { openProfileMenu } from '@/components/profile/profileMenu';
import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import AppCard from '@/components/ui/AppCard.vue';
import PinIcon from '@/components/ui/PinIcon.vue';
import PlaceRow from '@/components/ui/PlaceRow.vue';
import SearchTrigger from '@/components/ui/SearchTrigger.vue';
import { BUILDINGS } from '@/data/buildings.mock';
import { describeFloor, distanceTo, formatDistance, getBuilding, placesInBuilding } from '@/services/places.service';
import { useLocationStore } from '@/stores/location';
import { useSavedPlacesStore } from '@/stores/savedPlaces';
import { useTripStore } from '@/stores/trip';

const location = useLocationStore();
const saved = useSavedPlacesStore();
const trip = useTripStore();
const route = useRoute();
const ionRouter = useIonRouter();

const campusMap = useTemplateRef<InstanceType<typeof CampusMap>>('campusMap');
const selectedBuildingId = ref<string | null>(null);

const buildingMarkers = computed<BuildingMarker[]>(() =>
  saved.ready
    ? BUILDINGS.flatMap(({ id, name, geo }) =>
        // Los edificios con ubicación por confirmar no se dibujan en el mapa.
        geo ? [{ id, name, geo, placeCount: placesInBuilding(saved.places, id).length }] : [],
      )
    : [],
);
const selectedBuilding = computed(() => (selectedBuildingId.value ? getBuilding(selectedBuildingId.value) : undefined));
const buildingPlaces = computed(() =>
  selectedBuildingId.value ? placesInBuilding(saved.places, selectedBuildingId.value) : [],
);

function selectBuilding(id: string): void {
  selectedBuildingId.value = id;
}

function clearSelection(): void {
  selectedBuildingId.value = null;
}

void saved.hydrate();
/** "Viaje pendiente · a 80 m": la distancia ayuda a decidir si sigue o no. */
const tripEyebrow = computed(() => {
  const destination = saved.places.find(({ id }) => id === trip.pending?.destinationId);
  const meters = destination ? distanceTo(location.position, destination) : null;
  return meters === null ? 'Viaje pendiente' : `Viaje pendiente · a ${formatDistance(meters)}`;
});

void trip.loadPending(route.query.viajePendiente === '1');
onIonViewWillEnter(() => {
  void location.refresh();
  // La pestaña queda montada: al volver se revisa si el viaje ya venció.
  void trip.loadPending(false);
});
</script>

<style scoped>
/* Arriba a la izquierda, sobre el mapa (la atribución de OpenStreetMap queda a la derecha). */
.map-controls {
  position: absolute;
  top: calc(var(--space-16) + var(--safe-top));
  left: var(--screen-gutter);
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.map-controls__menu {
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
  border-radius: var(--radius-card);
}

.map-controls__menu:active {
  background: var(--color-surface-subtle);
}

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
  align-self: flex-start;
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

.map-sheet {
  display: grid;
  grid-template-rows: 1fr;
  width: 100%;
}

/* Lo que se encoge es la fila de la cuadrícula; el panel completo (con su relleno) cabe en ella. */
.map-sheet > * {
  min-height: 0;
  overflow: hidden;
}

.map-sheet-enter-active {
  transition:
    grid-template-rows 0.34s cubic-bezier(0.2, 0.8, 0.2, 1),
    transform 0.34s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.22s ease-out;
}

.map-sheet-leave-active {
  transition:
    grid-template-rows 0.2s ease-in,
    transform 0.2s ease-in,
    opacity 0.16s ease-in;
}

.map-sheet-enter-from,
.map-sheet-leave-to {
  grid-template-rows: 0fr;
  opacity: 0;
  transform: translateY(32px);
}

@media (prefers-reduced-motion: reduce) {
  .map-sheet-enter-active,
  .map-sheet-leave-active {
    transition: opacity 0.15s linear;
  }

  .map-sheet-enter-from,
  .map-sheet-leave-to {
    grid-template-rows: 1fr;
    transform: none;
  }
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

.map-overlay__list {
  max-height: 40vh;
  margin: calc(-1 * var(--space-8)) calc(-1 * var(--space-12)) calc(-1 * var(--space-16));
  overflow-y: auto;
}

.map-overlay__link {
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

.map-overlay__trip-actions {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: var(--space-10);
}
</style>
