<template>
  <ion-page>
    <ion-content :scroll-y="false">
      <!-- Wireframe RF-13 "Cerca de mí": panel inferior sobre el mapa con filtros y lugares por cercanía. -->
      <!-- El mapa ocupa solo la franja visible sobre el panel, para que el campus quede centrado en ella. -->
      <div class="nearby__map">
        <CampusMap
          :user-position="location.position"
          :buildings="buildingMarkers"
          @select-building="(id) => ionRouter.push(`/edificios/${id}`)"
        />
      </div>

      <button class="nearby__back" type="button" aria-label="Regresar" @click="goBack">
        <AppIcon name="chevron-left" />
      </button>

      <section class="nearby__panel" aria-labelledby="nearby-title">
        <span class="nearby__handle" aria-hidden="true"></span>
        <h1 id="nearby-title" class="t-title">Cerca de mí</h1>

        <div class="nearby__filters" role="group" aria-label="Tipo de lugar">
          <FilterChip
            v-for="filter in NEARBY_FILTERS"
            :key="filter.label"
            :selected="filter.category === activeCategory"
            @click="activeCategory = filter.category"
          >
            {{ filter.label }}
          </FilterChip>
        </div>

        <div class="nearby__list">
          <div v-if="!location.position" class="nearby__notice" role="status">
            <AppIcon name="locate-fixed" :size="20" />
            <p>Activa tu ubicación para ordenar los lugares por cercanía.</p>
            <AppButton size="sm" variant="secondary" @click="ionRouter.push('/ubicacion/activar')">Activar</AppButton>
          </div>

          <template v-if="saved.ready">
            <p v-if="places.length === 0" class="t-body nearby__empty">No hay lugares de este tipo registrados.</p>
            <PlaceRow
              v-for="place in places"
              :key="place.id"
              :name="place.name"
              :detail="describePlaceLocation(place)"
              :distance="distanceLabel(place)"
              @select="ionRouter.push(`/lugar/${place.id}`)"
            />
          </template>
        </div>
      </section>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';

import CampusMap, { type BuildingMarker } from '@/components/map/CampusMap.vue';
import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import FilterChip from '@/components/ui/FilterChip.vue';
import PlaceRow from '@/components/ui/PlaceRow.vue';
import { BUILDINGS } from '@/data/buildings.mock';
import {
  describePlaceLocation,
  distanceTo,
  formatDistance,
  NEARBY_FILTERS,
  placesInBuilding,
  sortByDistance,
} from '@/services/places.service';
import { useLocationStore } from '@/stores/location';
import { useSavedPlacesStore } from '@/stores/savedPlaces';
import type { Place, PlaceCategory } from '@/types/domain';

const saved = useSavedPlacesStore();
const location = useLocationStore();
const ionRouter = useIonRouter();

const activeCategory = ref<PlaceCategory | undefined>(undefined);

// Se recalcula sola con cada nueva posición del GPS.
const places = computed(() =>
  sortByDistance(
    saved.places.filter((place) => !activeCategory.value || place.category === activeCategory.value),
    location.position,
  ),
);

const buildingMarkers = computed<BuildingMarker[]>(() =>
  saved.ready
    ? BUILDINGS.flatMap(({ id, name, geo }) =>
        geo ? [{ id, name, geo, placeCount: placesInBuilding(saved.places, id).length }] : [],
      )
    : [],
);

function distanceLabel(place: Place): string | undefined {
  const meters = distanceTo(location.position, place);
  return meters === null ? undefined : formatDistance(meters);
}

function goBack(): void {
  if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.replace('/tabs/mapa');
  }
}

void saved.hydrate();
onIonViewWillEnter(() => location.refresh());
</script>

<style scoped>
.nearby__map {
  position: absolute;
  inset: 0 0 auto;
  height: calc(28% + var(--radius-panel));
}

.nearby__back {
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

.nearby__back:active {
  background: var(--color-surface-subtle);
}

/* El panel deja ver el mapa arriba, como en el wireframe. */
.nearby__panel {
  position: absolute;
  inset: 28% 0 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  padding: var(--space-12) 0 0;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  border-radius: var(--radius-panel) var(--radius-panel) 0 0;
}

.nearby__handle {
  align-self: center;
  width: var(--size-sheet-handle-width);
  height: var(--size-sheet-handle-height);
  background: var(--color-border-strong);
  border-radius: var(--radius-pill);
}

.nearby__panel > .t-title {
  padding: 0 var(--screen-gutter);
}

.nearby__filters {
  display: flex;
  flex: none;
  gap: var(--space-8);
  padding: 0 var(--screen-gutter);
  overflow-x: auto;
  scrollbar-width: none;
}

.nearby__list {
  flex: 1;
  padding: 0 var(--screen-gutter) calc(var(--space-24) + var(--safe-bottom));
  overflow-y: auto;
}

.nearby__notice {
  display: flex;
  gap: var(--space-12);
  align-items: center;
  padding: var(--space-12) var(--space-16);
  margin-bottom: var(--space-8);
  color: var(--color-status-info);
  background: var(--color-status-info-bg);
  border-radius: var(--radius-control);
}

.nearby__notice p {
  flex: 1;
  margin: 0;
  font: var(--type-caption);
}

.nearby__notice .app-button {
  flex: none;
  width: auto;
}

.nearby__empty {
  padding: var(--space-24) 0;
  color: var(--color-text-secondary);
}
</style>
