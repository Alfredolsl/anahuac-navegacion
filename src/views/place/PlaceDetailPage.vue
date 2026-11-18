<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/mapa" text="" aria-label="Regresar" />
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <template v-if="saved.ready">
        <div v-if="place" class="detail">
          <button class="detail__map" type="button" :aria-label="`Ver ${place.name} en el mapa`" @click="openOnMap">
            <CampusMap
              :user-position="null"
              :selected-place="place"
              :interactive="false"
              :aria-label="`Ubicación de ${place.name} en el mapa`"
            />
          </button>

          <div class="screen detail__body">
            <div class="detail__header">
              <div class="detail__title">
                <p class="t-caption">{{ CATEGORY_LABELS[place.category] }}</p>
                <h1 class="t-title">{{ place.name }}</h1>
              </div>
              <FavoriteToggle
                :place-name="place.name"
                :active="saved.isFeatured(place.id)"
                @click="saved.toggleFeatured(place.id)"
              />
            </div>

            <dl class="detail__facts">
              <div class="detail__fact">
                <dt>Edificio</dt>
                <dd>{{ building?.name }}</dd>
              </div>
              <div class="detail__fact">
                <dt>Piso</dt>
                <dd>{{ place.floor ?? 'Planta baja' }}</dd>
              </div>
              <div class="detail__fact">
                <dt>Distancia</dt>
                <dd>{{ place.distanceMeters }} m · {{ walkingMinutes(place.distanceMeters) }} min caminando</dd>
              </div>
            </dl>

            <div class="detail__actions">
              <AppButton @click="ionRouter.push(`/navegacion?destino=${place.id}`)">Cómo llegar</AppButton>
              <AppButton variant="secondary" @click="openOnMap">Ver en el mapa</AppButton>
            </div>

            <section v-if="neighbors.length" class="detail__neighbors">
              <h2 class="t-heading">Otros lugares en {{ building?.name }}</h2>
              <div>
                <PlaceRow
                  v-for="neighbor in neighbors"
                  :key="neighbor.id"
                  :name="neighbor.name"
                  :detail="describeFloor(neighbor)"
                  @select="ionRouter.push(`/lugar/${neighbor.id}`)"
                />
              </div>
            </section>
          </div>
        </div>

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
import { IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonToolbar, useIonRouter } from '@ionic/vue';
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import CampusMap from '@/components/map/CampusMap.vue';
import AppButton from '@/components/ui/AppButton.vue';
import FavoriteToggle from '@/components/ui/FavoriteToggle.vue';
import PlaceRow from '@/components/ui/PlaceRow.vue';
import {
  CATEGORY_LABELS,
  describeFloor,
  getBuilding,
  placesInBuilding,
  walkingMinutes,
} from '@/services/places.service';
import { useSavedPlacesStore } from '@/stores/savedPlaces';

const saved = useSavedPlacesStore();
const ionRouter = useIonRouter();
// Ionic conserva cada página en la pila, así que el id se lee una vez y no cambia.
const id = String(useRoute().params.id);

const place = computed(() => saved.places.find((candidate) => candidate.id === id));
const building = computed(() => (place.value ? getBuilding(place.value.buildingId) : undefined));
const neighbors = computed(() =>
  place.value ? placesInBuilding(saved.places, place.value.buildingId).filter(({ id: other }) => other !== id) : [],
);

function openOnMap(): void {
  ionRouter.navigate(`/tabs/mapa?lugar=${id}`, 'root', 'replace');
}

void saved.hydrate();
</script>

<style scoped>
.detail__map {
  position: relative;
  display: block;
  width: 100%;
  height: 200px;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  background: none;
  border: 0;
  border-bottom: 1px solid var(--color-border);
}

.detail__body {
  gap: var(--space-24);
  min-height: auto;
}

.detail__header {
  display: flex;
  gap: var(--space-12);
  align-items: flex-start;
  justify-content: space-between;
}

.detail__title {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.detail__facts {
  display: flex;
  flex-direction: column;
  margin: 0;
  border-top: 1px solid var(--color-border);
}

.detail__fact {
  display: flex;
  gap: var(--space-16);
  justify-content: space-between;
  padding: var(--space-12) 0;
  border-bottom: 1px solid var(--color-border);
}

.detail__fact dt {
  font: var(--type-body-small);
  color: var(--color-text-secondary);
}

.detail__fact dd {
  margin: 0;
  font: var(--type-body-small-medium);
  color: var(--color-text);
  text-align: right;
}

.detail__actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.detail__neighbors {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.detail__missing {
  gap: var(--space-16);
}
</style>
