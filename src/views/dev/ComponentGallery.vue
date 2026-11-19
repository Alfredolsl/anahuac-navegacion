<template>
  <ion-page>
    <ion-content>
      <div class="screen gallery">
        <h1 class="t-title">Componentes</h1>

        <section>
          <h2 class="gallery__heading">Estados</h2>
          <div class="gallery__statuses">
            <span class="gallery__status gallery__status--available">Disponible</span>
            <span class="gallery__status gallery__status--occupied">Ocupado</span>
            <span class="gallery__status gallery__status--error">Error</span>
            <span class="gallery__status gallery__status--warning">Advertencia / Información</span>
          </div>
        </section>

        <section>
          <h2 class="gallery__heading">Botones</h2>
          <AppButton>Primario</AppButton>
          <AppButton variant="secondary">Secundario</AppButton>
          <AppButton variant="tertiary">Terciario</AppButton>
          <AppButton disabled>Deshabilitado</AppButton>
        </section>

        <section>
          <h2 class="gallery__heading">Campo de texto</h2>
          <AppTextField v-model="text" label="Con ayuda" placeholder="Escribe algo" helper="Texto de ayuda" />
          <AppTextField v-model="text" label="Con error" placeholder="Escribe algo" error="Mensaje de error" />
        </section>

        <section>
          <h2 class="gallery__heading">Tarjeta</h2>
          <AppCard eyebrow="Viaje pendiente" title="¿Aún vas a Salón 2703?" />
        </section>

        <section>
          <h2 class="gallery__heading">Filtros y filas de lugar</h2>
          <div class="gallery__chips">
            <FilterChip
              v-for="filter in FILTERS"
              :key="filter.label"
              :selected="activeFilter === filter.category"
              @click="selectFilter(filter.category)"
            >
              {{ filter.label }}
            </FilterChip>
          </div>
          <div>
            <PlaceRow
              v-for="place in places"
              :key="place.id"
              :name="place.name"
              :detail="describePlaceLocation(place)"
              :distance="distanceLabel(place)"
            />
          </div>
        </section>

        <section>
          <h2 class="gallery__heading">Filas de ajustes</h2>
          <div>
            <SettingsRow>Alertas de clases</SettingsRow>
            <SettingsRow>Ver onboarding</SettingsRow>
          </div>
        </section>

        <section>
          <h2 class="gallery__heading">Bottom sheet</h2>
          <AppButton variant="secondary" @click="sheetOpen = true">Abrir bottom sheet</AppButton>
          <BottomSheet :open="sheetOpen" title="Cerca de mí" @close="sheetOpen = false">
            <p class="t-body">Contenido de ejemplo.</p>
          </BottomSheet>
        </section>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';
import { ref } from 'vue';

import AppButton from '@/components/ui/AppButton.vue';
import AppCard from '@/components/ui/AppCard.vue';
import AppTextField from '@/components/ui/AppTextField.vue';
import BottomSheet from '@/components/ui/BottomSheet.vue';
import FilterChip from '@/components/ui/FilterChip.vue';
import PlaceRow from '@/components/ui/PlaceRow.vue';
import SettingsRow from '@/components/ui/SettingsRow.vue';
import { CAMPUS_CENTER } from '@/services/campus';
import { describePlaceLocation, distanceTo, formatDistance, listNearbyPlaces } from '@/services/places.service';
import type { Place, PlaceCategory } from '@/types/domain';

const FILTERS: { label: string; category?: PlaceCategory }[] = [
  { label: 'Todos' },
  { label: 'Oficinas', category: 'oficina' },
  { label: 'Comidas', category: 'comida' },
  { label: 'Baños', category: 'bano' },
];

const text = ref('');
const sheetOpen = ref(false);
const activeFilter = ref<PlaceCategory | undefined>();
const places = ref<Place[]>([]);

async function selectFilter(category?: PlaceCategory): Promise<void> {
  activeFilter.value = category;
  // En la galería se mide desde el centro del campus para que la demo no dependa del GPS.
  places.value = await listNearbyPlaces(CAMPUS_CENTER, category);
}

function distanceLabel(place: Place): string | undefined {
  const meters = distanceTo(CAMPUS_CENTER, place);
  return meters === null ? undefined : formatDistance(meters);
}

void selectFilter();
</script>

<style scoped>
.gallery {
  gap: var(--space-32);
}

.gallery section {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.gallery__heading {
  margin: 0;
  font: var(--type-heading);
}

.gallery__statuses {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-8);
}

.gallery__status {
  padding: var(--space-4) var(--space-8);
  font: var(--type-caption-medium);
}

.gallery__status--available {
  color: var(--color-on-status-available);
  background: var(--color-status-available);
}

.gallery__status--occupied {
  color: var(--color-on-status-occupied);
  background: var(--color-status-occupied);
}

.gallery__status--error {
  color: var(--color-on-status-error);
  background: var(--color-status-error);
}

.gallery__status--warning {
  color: var(--color-on-status-warning);
  background: var(--color-status-warning);
}

.gallery__chips {
  display: flex;
  gap: var(--space-10);
  overflow-x: auto;
}
</style>
