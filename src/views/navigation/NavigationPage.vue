<template>
  <ion-page>
    <ion-content :scroll-y="false">
      <!-- Wireframe RF-02/RF-04/RF-05 "Navegación activa". -->
      <template v-if="saved.ready">
        <template v-if="place">
          <CampusMap
            :user-position="location.position"
            :selected-place="marker"
            :route="routeLine"
            :fit-padding="{ top: 140, bottom: 160 }"
            aria-label="Mapa con la ruta al destino"
          />

          <header class="nav__banner" aria-live="polite">
            <template v-if="!marker">
              <AppIcon class="nav__icon" name="info" :size="40" />
              <div class="nav__text">
                <p class="nav__headline">Este lugar aún no tiene ubicación en el mapa</p>
                <p class="nav__detail">{{ destinationLabel }}</p>
              </div>
            </template>
            <template v-else-if="!instruction">
              <AppIcon class="nav__icon" name="locate-fixed" :size="40" />
              <div class="nav__text">
                <p class="nav__headline">Activa tu ubicación para guiarte</p>
                <button class="nav__link" type="button" @click="ionRouter.push('/ubicacion/activar')">
                  Activar ubicación
                </button>
              </div>
            </template>
            <template v-else>
              <AppIcon
                class="nav__icon"
                :name="instruction.icon"
                :size="40"
                :style="{ transform: `rotate(${instruction.rotate}deg)` }"
              />
              <div class="nav__text">
                <p class="nav__caption">A {{ distanceLabel }} en línea recta</p>
                <p class="nav__headline">{{ instruction.text }}</p>
                <p class="nav__detail">hacia {{ destinationLabel }}</p>
              </div>
            </template>
          </header>

          <section class="nav__sheet" :class="{ 'nav__sheet--open': sheetOpen }" aria-label="Resumen del viaje">
            <button
              class="nav__handle"
              type="button"
              :aria-expanded="sheetOpen"
              aria-label="Opciones del viaje"
              @click="sheetOpen = !sheetOpen"
            >
              <span aria-hidden="true"></span>
            </button>
            <p class="nav__time">{{ minutesLabel ?? 'Sin estimación' }}</p>
            <p class="nav__remaining">{{ remainingLabel }}</p>
            <!-- Las opciones crecen desde abajo y el panel sube con ellas, sin saltos. -->
            <Transition name="nav-actions">
              <div v-if="sheetOpen" class="nav__actions-wrap">
                <div class="nav__actions-clip">
                  <div class="nav__actions">
                    <AppButton variant="secondary" @click="cancel">Cancelar</AppButton>
                    <AppButton @click="sheetOpen = false">Regresar al viaje</AppButton>
                  </div>
                </div>
              </div>
            </Transition>
          </section>
        </template>

        <div v-else class="screen nav__missing">
          <h1 class="t-title">No hay un viaje activo</h1>
          <p class="t-body">Elige un destino desde la búsqueda o el mapa para empezar a navegar.</p>
          <AppButton @click="ionRouter.navigate('/tabs/mapa', 'root', 'replace')">Ir al mapa</AppButton>
        </div>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import CampusMap, { type PlaceMarker } from '@/components/map/CampusMap.vue';
import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import { bearing, formatMinutes, hasArrived, instructionFor } from '@/services/navigation.service';
import { describePlaceLocation, distanceTo, formatDistance, walkingMinutes } from '@/services/places.service';
import { useLocationStore } from '@/stores/location';
import { useSavedPlacesStore } from '@/stores/savedPlaces';
import { useTripStore } from '@/stores/trip';

const saved = useSavedPlacesStore();
const location = useLocationStore();
const trip = useTripStore();
const ionRouter = useIonRouter();
const route = useRoute();

// Destino: el del enlace (?destino=) o el del viaje guardado ("Continuar viaje").
const destinationId = ref(typeof route.query.destino === 'string' ? route.query.destino : null);
const sheetOpen = ref(false);
let arrived = false;

const place = computed(() => saved.places.find(({ id }) => id === destinationId.value));
const marker = computed<PlaceMarker | null>(() =>
  place.value?.geo ? { id: place.value.id, name: place.value.name, geo: place.value.geo } : null,
);
const destinationLabel = computed(() =>
  place.value ? `${place.value.name} · ${describePlaceLocation(place.value)}` : '',
);

const meters = computed(() => (place.value ? distanceTo(location.position, place.value) : null));
const routeLine = computed(() => (location.position && place.value?.geo ? [location.position, place.value.geo] : null));
const instruction = computed(() =>
  location.position && place.value?.geo
    ? instructionFor(location.heading, bearing(location.position, place.value.geo))
    : null,
);
const distanceLabel = computed(() => (meters.value === null ? '' : formatDistance(meters.value)));
const minutesLabel = computed(() => (meters.value === null ? null : formatMinutes(walkingMinutes(meters.value))));
const remainingLabel = computed(() =>
  meters.value === null ? 'Distancia no disponible' : `${formatDistance(meters.value)} restantes`,
);

watch(meters, (value) => {
  if (value === null || arrived || !hasArrived(value)) return;
  arrived = true;
  ionRouter.replace(`/llegada?destino=${destinationId.value}`);
});

async function cancel(): Promise<void> {
  await trip.end();
  if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.navigate('/tabs/mapa', 'root', 'replace');
  }
}

async function init(): Promise<void> {
  await Promise.all([saved.hydrate(), trip.hydrate()]);
  destinationId.value ??= trip.pending?.destinationId ?? null;
  if (place.value) await trip.start(place.value);
}

void init();
onIonViewWillEnter(() => location.refresh());
</script>

<style scoped>
.nav__banner {
  position: absolute;
  inset: 0 0 auto;
  z-index: 1;
  display: flex;
  gap: var(--space-16);
  align-items: center;
  padding: calc(var(--space-20) + var(--safe-top)) var(--screen-gutter) var(--space-20);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.nav__icon {
  color: var(--color-action-primary);
  transition: transform 0.3s ease;
}

.nav__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.nav__caption,
.nav__detail {
  margin: 0;
  font: var(--type-caption);
  color: var(--color-text-secondary);
}

.nav__headline {
  margin: 0;
  font: var(--type-h5);
  color: var(--color-text);
}

.nav__link {
  align-self: flex-start;
  min-height: 32px;
  padding: 0;
  font: var(--type-label);
  color: var(--color-text-link);
  text-decoration: underline;
  cursor: pointer;
  background: none;
  border: 0;
}

.nav__sheet {
  position: absolute;
  inset: auto 0 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  align-items: center;
  padding: 0 var(--screen-gutter) calc(var(--space-24) + var(--safe-bottom));
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  border-radius: var(--radius-panel) var(--radius-panel) 0 0;
}

.nav__handle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 32px;
  padding: 0;
  cursor: pointer;
  background: none;
  border: 0;
}

.nav__handle span {
  width: var(--size-sheet-handle-width);
  height: var(--size-sheet-handle-height);
  background: var(--color-border-strong);
  border-radius: var(--radius-pill);
}

.nav__time {
  margin: 0;
  font: var(--type-h5);
  color: var(--color-text);
}

.nav__remaining {
  margin: 0;
  font: var(--type-caption);
  color: var(--color-text-secondary);
}

.nav__actions-wrap {
  display: grid;
  grid-template-rows: 1fr;
  width: 100%;
  /* Compensa el espacio entre filas del panel para que todo crezca desde cero. */
  margin-top: calc(-1 * var(--space-4));
}

/* La fila de la cuadrícula es lo que se encoge; el relleno va dentro para que también se encoja. */
.nav__actions-clip {
  min-height: 0;
}

/* Solo se recorta mientras se anima, para no cortar el anillo de foco de los botones. */
.nav-actions-enter-active .nav__actions-clip,
.nav-actions-leave-active .nav__actions-clip {
  overflow: hidden;
}

.nav__actions {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: var(--space-10);
  padding-top: calc(var(--space-16) + var(--space-4));
}

.nav-actions-enter-active {
  transition:
    grid-template-rows 0.34s cubic-bezier(0.2, 0.8, 0.2, 1),
    transform 0.34s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.22s ease-out;
}

.nav-actions-leave-active {
  transition:
    grid-template-rows 0.2s ease-in,
    transform 0.2s ease-in,
    opacity 0.16s ease-in;
}

.nav-actions-enter-from,
.nav-actions-leave-to {
  grid-template-rows: 0fr;
  opacity: 0;
  transform: translateY(24px);
}

.nav__missing {
  gap: var(--space-16);
}

@media (prefers-reduced-motion: reduce) {
  .nav__icon {
    transition: none;
  }

  .nav-actions-enter-active,
  .nav-actions-leave-active {
    transition: opacity 0.15s linear;
  }

  .nav-actions-enter-from,
  .nav-actions-leave-to {
    grid-template-rows: 1fr;
    transform: none;
  }
}
</style>
