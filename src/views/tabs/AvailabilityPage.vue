<template>
  <ion-page>
    <ion-content>
      <!-- Wireframe RF-12 y alta fidelidad "08 · Disponibilidad, en contexto". -->
      <header class="availability__hero">
        <h1 class="t-title availability__title">Disponibilidad</h1>
        <p class="availability__subtitle">Encuentra un espacio en tu campus.</p>
      </header>

      <div class="availability">
        <div class="availability__filters">
          <AppSelect v-model="buildingId" label="Edificio" :options="buildingOptions" />
          <AppSelect v-model="category" label="Tipos de espacio" :options="CATEGORY_OPTIONS" />
        </div>

        <section class="availability__results" aria-labelledby="availability-results">
          <div class="availability__results-header">
            <h2 id="availability-results" class="availability__subtitle-heading">Espacios</h2>
            <p class="t-caption" aria-live="polite">{{ resultsLabel }}</p>
          </div>

          <template v-if="saved.ready">
            <p v-if="spaces.length === 0" class="t-body availability__empty">No hay espacios con esos filtros.</p>
            <SpaceCard
              v-for="space in spaces"
              :key="space.place.id"
              :name="space.place.name"
              :location="describePlaceLocation(space.place)"
              :availability="space.availability"
              @select="ionRouter.push(`/lugar/${space.place.id}`)"
              @book="showBookingNotice(space.place.name)"
            />
          </template>
        </section>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, onIonViewDidLeave, onIonViewWillEnter, toastController, useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';

import AppSelect from '@/components/ui/AppSelect.vue';
import SpaceCard from '@/components/ui/SpaceCard.vue';
import { BUILDINGS } from '@/data/buildings.mock';
import { isSchedulable, listSpaces } from '@/services/availability.service';
import { describePlaceLocation } from '@/services/places.service';
import { useSavedPlacesStore } from '@/stores/savedPlaces';
import type { PlaceCategory } from '@/types/domain';

const ALL = '';
const CATEGORY_OPTIONS = [
  { value: ALL, label: 'Todos' },
  { value: 'salon', label: 'Salones' },
  { value: 'laboratorio', label: 'Laboratorios' },
  { value: 'taller', label: 'Talleres' },
];

const saved = useSavedPlacesStore();
const ionRouter = useIonRouter();

const buildingId = ref(ALL);
const category = ref(ALL);
// Hora de referencia: se actualiza cada minuto mientras la pestaña está visible.
const now = ref(new Date());
let clock: ReturnType<typeof setInterval> | undefined;

/** Solo los edificios que tienen espacios con horario (la Cafetería no). */
const buildingOptions = computed(() => [
  { value: ALL, label: 'Todos' },
  ...BUILDINGS.filter(({ id }) => saved.places.some((p) => p.buildingId === id && isSchedulable(p))).map(
    ({ id, name }) => ({ value: id, label: name }),
  ),
]);

const spaces = computed(() =>
  listSpaces(
    saved.places,
    {
      buildingId: buildingId.value || undefined,
      category: (category.value || undefined) as PlaceCategory | undefined,
    },
    now.value,
  ),
);

const resultsLabel = computed(() => (spaces.value.length === 1 ? '1 resultado' : `${spaces.value.length} resultados`));

async function showBookingNotice(name: string): Promise<void> {
  const toast = await toastController.create({
    message: `La reserva de espacios aún no está disponible (${name}).`,
    duration: 2500,
    position: 'top',
  });
  await toast.present();
}

onIonViewWillEnter(() => {
  now.value = new Date();
  clock = setInterval(() => (now.value = new Date()), 60_000);
});
onIonViewDidLeave(() => clearInterval(clock));

void saved.hydrate();
</script>

<style scoped>
.availability__hero {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding: calc(var(--space-32) + var(--safe-top)) var(--screen-gutter) var(--space-24);
  color: var(--color-on-action-primary);
  background: var(--color-action-primary);
}

.availability__title {
  color: var(--color-on-action-primary);
}

.availability__subtitle {
  margin: 0;
  font: var(--type-body-small);
}

.availability {
  display: flex;
  flex-direction: column;
  gap: var(--space-24);
  padding: var(--space-24) var(--screen-gutter) calc(var(--space-24) + var(--safe-bottom));
}

.availability__filters {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-16);
}

.availability__results {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.availability__results-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: var(--space-8);
}

.availability__subtitle-heading {
  margin: 0;
  font: var(--type-h6);
  color: var(--color-text);
}

.availability__empty {
  padding: var(--space-24) 0;
  color: var(--color-text-secondary);
}
</style>
