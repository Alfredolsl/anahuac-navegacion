<template>
  <ion-page>
    <ion-content>
      <!-- Wireframe RF-09/RF-16 "Edificios y pisos". -->
      <div v-if="saved.ready" class="screen building">
        <div class="building__header">
          <button class="building__back" type="button" aria-label="Regresar" @click="goBack">
            <AppIcon name="chevron-left" />
          </button>
          <h1 class="t-title">{{ building?.name ?? 'Edificio no encontrado' }}</h1>
        </div>

        <template v-if="building">
          <div v-if="buildingMarker" class="building__map">
            <CampusMap
              :user-position="null"
              :selected-place="buildingMarker"
              :interactive="false"
              :aria-label="`Ubicación de ${building.name} en el mapa`"
            />
          </div>
          <div v-else class="building__map building__map--pending">
            <AppIcon name="building" />
            <p class="t-body">Ubicación en el mapa por confirmar</p>
          </div>

          <section class="building__section">
            <h2 class="building__subtitle">Pisos</h2>
            <div class="building__floors" role="group" aria-label="Pisos">
              <FilterChip
                v-for="floor in building.floors"
                :key="floor"
                :selected="floor === selectedFloor"
                @click="selectFloor(floor)"
              >
                {{ floor }}
              </FilterChip>
            </div>
          </section>

          <!-- Plano del piso (por ahora, Edificio 1). -->
          <section v-if="plan" class="building__section" aria-labelledby="building-plan">
            <h2 id="building-plan" class="building__subtitle">Plano de {{ floorLabel }}</h2>
            <p class="t-caption">Desliza para ver todo el piso · Toca un espacio para ubicarlo</p>
            <FloorPlan
              :plan="plan"
              :places="saved.places"
              :selected-place-id="selectedPlaceId"
              :label="`Plano de ${floorLabel} de ${building.name}`"
              :route="indoor"
              @select="(id) => (selectedPlaceId = selectedPlaceId === id ? null : id)"
            />
            <div v-if="selectedPlace" class="building__selection" role="status">
              <div class="building__selection-head">
                <div class="building__selection-text">
                  <p class="building__selection-name">{{ selectedPlace.name }}</p>
                  <p class="t-caption">{{ CATEGORY_LABELS[selectedPlace.category] }}</p>
                </div>
                <AppButton size="sm" variant="secondary" @click="ionRouter.push(`/lugar/${selectedPlace.id}`)">
                  Ver detalle
                </AppButton>
              </div>
              <div class="building__route">
                <p class="building__route-title">Cómo llegar dentro del edificio</p>
                <ol v-if="indoor" class="building__steps">
                  <li v-for="step in indoor.steps" :key="step">{{ step }}</li>
                </ol>
                <p v-else class="t-caption">La ruta interior a este espacio está por confirmar.</p>
                <p v-if="indoor" class="t-caption">El norte está arriba del plano.</p>
              </div>
            </div>
          </section>

          <section class="building__section">
            <h2 class="building__subtitle">Espacios en {{ floorLabel }}</h2>
            <p v-if="spaces.length === 0" class="t-body building__empty">No hay espacios registrados en este piso.</p>
            <div v-else>
              <PlaceRow
                v-for="space in spaces"
                :key="space.id"
                :name="space.name"
                :detail="CATEGORY_LABELS[space.category]"
                :distance="distanceLabel(space)"
                @select="ionRouter.push(`/lugar/${space.id}`)"
              />
            </div>
          </section>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';

import CampusMap, { type PlaceMarker } from '@/components/map/CampusMap.vue';
import FloorPlan from '@/components/place/FloorPlan.vue';
import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import FilterChip from '@/components/ui/FilterChip.vue';
import PlaceRow from '@/components/ui/PlaceRow.vue';
import { floorPlanFor } from '@/data/floor-plans';
import { indoorRoute } from '@/services/indoor-route.service';
import {
  CATEGORY_LABELS,
  distanceTo,
  formatDistance,
  getBuilding,
  placesOnFloor,
  sortByDistance,
} from '@/services/places.service';
import { useLocationStore } from '@/stores/location';
import { useSavedPlacesStore } from '@/stores/savedPlaces';
import type { Place } from '@/types/domain';

const saved = useSavedPlacesStore();
const location = useLocationStore();
const ionRouter = useIonRouter();
const route = useRoute();
const building = getBuilding(String(route.params.id));

/** Piso inicial: el que pide el enlace (?piso=3) o el primero con espacios. */
function initialFloor(): string {
  const requested = typeof route.query.piso === 'string' ? route.query.piso : undefined;
  if (building && requested && building.floors.includes(requested)) return requested;
  return building?.floors[0] ?? 'PB';
}

const selectedFloor = ref(initialFloor());
/** Espacio resaltado en el plano: el que pide el enlace (?lugar=) o el que se toca. */
const selectedPlaceId = ref<string | null>(typeof route.query.lugar === 'string' ? route.query.lugar : null);
const plan = computed(() => (building ? floorPlanFor(building.id, selectedFloor.value) : null));
const selectedPlace = computed(() =>
  saved.places.find((p) => p.id === selectedPlaceId.value && (p.floor ?? 'PB') === selectedFloor.value),
);
/** Ruta del acceso (o la escalera) a la puerta del espacio seleccionado. */
const indoor = computed(() =>
  plan.value && selectedPlace.value
    ? indoorRoute(plan.value, selectedFloor.value, selectedPlace.value.id, selectedPlace.value.name)
    : null,
);

function selectFloor(floor: string): void {
  selectedFloor.value = floor;
  selectedPlaceId.value = null;
}
const floorLabel = computed(() => (selectedFloor.value === 'PB' ? 'planta baja' : `piso ${selectedFloor.value}`));
// Con GPS, los espacios más cercanos primero; sin GPS, por nombre.
const spaces = computed(() =>
  building ? sortByDistance(placesOnFloor(saved.places, building.id, selectedFloor.value), location.position) : [],
);

function distanceLabel(place: Place): string | undefined {
  const meters = distanceTo(location.position, place);
  return meters === null ? undefined : formatDistance(meters);
}
const buildingMarker = computed<PlaceMarker | null>(() =>
  building?.geo ? { id: building.id, name: building.name, geo: building.geo } : null,
);

function goBack(): void {
  if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.replace('/edificios');
  }
}

void saved.hydrate();
onIonViewWillEnter(() => location.refresh());
</script>

<style scoped>
.building {
  gap: var(--space-24);
}

.building__header {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  margin-left: calc(-1 * var(--space-12));
}

.building__back {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--size-control);
  height: var(--size-control);
  padding: 0;
  color: var(--color-text);
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: var(--radius-pill);
}

.building__back:active {
  background: var(--color-surface-subtle);
}

.building__map {
  position: relative;
  height: 220px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.building__map--pending {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  align-items: center;
  justify-content: center;
  height: 140px;
  color: var(--color-text-secondary);
  background: var(--color-surface-subtle);
}

.building__map--pending .t-body {
  color: var(--color-text-secondary);
}

.building__section {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.building__subtitle {
  margin: 0;
  font: var(--type-h6);
  color: var(--color-text);
}

.building__selection {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
  padding: var(--space-12) var(--space-16);
  background: var(--color-surface-subtle);
  border-radius: var(--radius-card);
}

.building__selection-head {
  display: flex;
  gap: var(--space-12);
  align-items: center;
}

.building__route {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding-top: var(--space-12);
  border-top: 1px solid var(--color-border);
}

.building__route-title {
  margin: 0;
  font: var(--type-label);
  color: var(--color-text);
}

.building__steps {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding-left: var(--space-24);
  margin: 0;
  font: var(--type-body);
  color: var(--color-text);
}

.building__steps li::marker {
  font-weight: var(--font-weight-medium);
  color: var(--color-accent);
}

.building__selection-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.building__selection-name {
  margin: 0;
  font: var(--type-label);
  color: var(--color-text);
}

.building__selection .app-button {
  flex: none;
  width: auto;
}

.building__floors {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-8);
}

.building__empty {
  color: var(--color-text-secondary);
}
</style>
