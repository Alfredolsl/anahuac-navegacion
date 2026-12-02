<template>
  <ion-page>
    <ion-content class="surface-muted">
      <!-- Mockups "Reserva · Mis reservas", "Sin reservas", "Cancelar reserva" y "Reserva cancelada". -->
      <div class="screen mine">
        <div class="mine__header">
          <button class="mine__back" type="button" aria-label="Regresar" @click="goBack">
            <AppIcon name="chevron-left" />
          </button>
          <h1 class="t-title">Mis reservas</h1>
        </div>

        <div v-if="cancelledNotice" class="mine__notice" role="status">
          <AppIcon name="circle-check" :size="20" />
          <p>Reserva cancelada. El horario quedó libre.</p>
        </div>

        <template v-if="reservations.ready">
          <div v-if="upcoming.length === 0 && past.length === 0" class="mine__empty">
            <AppIcon name="calendar-check" :size="40" />
            <h2 class="mine__subtitle">No tienes reservas</h2>
            <p class="t-body mine__muted">Reserva un espacio libre desde Disponibilidad.</p>
            <AppButton @click="ionRouter.navigate('/tabs/disponibilidad', 'root', 'replace')"
              >Ver disponibilidad</AppButton
            >
          </div>

          <template v-else>
            <section class="mine__section" aria-labelledby="mine-upcoming">
              <h2 id="mine-upcoming" class="mine__subtitle">Próximas · {{ activeLabel }}</h2>
              <p v-if="upcoming.length === 0" class="t-body mine__muted">No tienes reservas próximas.</p>
              <article v-for="item in upcoming" :key="item.folio" class="mine__card">
                <p class="mine__when">{{ shortDate(item.date) }} · {{ item.start }}–{{ item.end }}</p>
                <h3 class="mine__place">{{ placeOf(item)?.name }}</h3>
                <p class="mine__muted">{{ locationOf(item) }}</p>
                <p class="mine__muted">{{ item.reason }} · {{ peopleLabel(item.people) }}</p>
                <p class="mine__status">Confirmada</p>
                <button
                  class="mine__cancel"
                  type="button"
                  :aria-label="`Cancelar reserva de ${placeOf(item)?.name}`"
                  @click="toCancel = item"
                >
                  <AppIcon name="x" :size="20" />
                </button>
                <div class="mine__actions">
                  <AppButton
                    variant="secondary"
                    size="sm"
                    @click="ionRouter.push(`/navegacion?destino=${item.placeId}`)"
                  >
                    Cómo llegar
                  </AppButton>
                </div>
              </article>
            </section>

            <section v-if="past.length" class="mine__section" aria-labelledby="mine-past">
              <h2 id="mine-past" class="mine__subtitle mine__subtitle--muted">Pasadas</h2>
              <article v-for="item in past" :key="item.folio" class="mine__card mine__card--past">
                <p class="mine__when">{{ shortDate(item.date) }} · {{ item.start }}–{{ item.end }}</p>
                <p class="mine__past-place">{{ placeOf(item)?.name }}</p>
                <p class="t-caption">{{ item.reason }} · Finalizada</p>
              </article>
            </section>

            <p class="t-caption">Horarios en hora de Cancún</p>
          </template>
        </template>
      </div>

      <BottomSheet :open="toCancel !== null" title="¿Cancelar reserva?" fit @close="toCancel = null">
        <template v-if="toCancel">
          <p class="t-body mine__muted">Liberarás este horario para alguien más.</p>
          <div class="mine__summary">
            <p class="mine__place">{{ placeOf(toCancel)?.name }}</p>
            <p class="t-body">{{ locationOf(toCancel) }}</p>
            <p class="t-body">{{ fullDate(toCancel.date) }}</p>
            <p class="t-body">{{ toCancel.start }}–{{ toCancel.end }} · Hora de Cancún</p>
            <p class="t-body">{{ toCancel.reason }} · {{ peopleLabel(toCancel.people) }}</p>
            <p class="t-body">#{{ toCancel.folio }}</p>
          </div>
          <AppButton variant="danger" @click="confirmCancel">Cancelar reserva</AppButton>
          <AppButton variant="secondary" @click="toCancel = null">Conservar</AppButton>
        </template>
      </BottomSheet>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';

import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import BottomSheet from '@/components/ui/BottomSheet.vue';
import { describePlaceLocation } from '@/services/places.service';
import { fullDate, isUpcoming, shortDate, type Reservation } from '@/services/reservation.service';
import { useReservationsStore } from '@/stores/reservations';
import { useSavedPlacesStore } from '@/stores/savedPlaces';

const reservations = useReservationsStore();
const saved = useSavedPlacesStore();
const ionRouter = useIonRouter();

const now = ref(new Date());
const toCancel = ref<Reservation | null>(null);
const cancelledNotice = ref(false);

const byStart = (a: Reservation, b: Reservation) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`);
const upcoming = computed(() => reservations.mine.filter((r) => isUpcoming(r, now.value)).sort(byStart));
const past = computed(() =>
  reservations.mine
    .filter((r) => !isUpcoming(r, now.value))
    .sort(byStart)
    .reverse(),
);
const activeLabel = computed(() => (upcoming.value.length === 1 ? '1 activa' : `${upcoming.value.length} activas`));

function placeOf(item: Reservation) {
  return saved.places.find((p) => p.id === item.placeId);
}

function locationOf(item: Reservation): string {
  const place = placeOf(item);
  return place ? describePlaceLocation(place) : '';
}

function peopleLabel(count: number): string {
  return count === 1 ? '1 persona' : `${count} personas`;
}

async function confirmCancel(): Promise<void> {
  if (!toCancel.value) return;
  await reservations.cancel(toCancel.value.folio);
  toCancel.value = null;
  cancelledNotice.value = true;
}

function goBack(): void {
  if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.replace('/tabs/mapa');
  }
}

onIonViewWillEnter(() => {
  now.value = new Date();
  cancelledNotice.value = false;
  void reservations.refresh();
});

void saved.hydrate();
void reservations.refresh();
</script>

<style scoped>
.mine {
  gap: var(--space-24);
}

.mine__header {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  margin-left: calc(-1 * var(--space-12));
}

.mine__back {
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

.mine__back:active {
  background: var(--color-surface-subtle);
}

.mine__notice {
  display: flex;
  gap: var(--space-12);
  align-items: center;
  padding: var(--space-16);
  color: var(--color-status-success);
  background: var(--color-status-success-bg);
  border-radius: var(--radius-card);
}

.mine__notice p {
  margin: 0;
  font: var(--type-label);
}

.mine__section {
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
}

.mine__subtitle {
  margin: 0;
  font: var(--type-h6);
  color: var(--color-text);
}

.mine__subtitle--muted {
  color: var(--color-text-secondary);
}

.mine__card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding: var(--space-16);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.mine__card--past {
  background: var(--color-surface-subtle);
  border-color: transparent;
}

.mine__when {
  margin: 0;
  padding-right: var(--space-40);
  font: var(--type-label);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-link);
}

.mine__card--past .mine__when {
  color: var(--color-text-secondary);
}

.mine__place {
  margin: 0;
  font: var(--type-h5);
  color: var(--color-text);
}

.mine__past-place {
  margin: 0;
  font: var(--type-body-small);
  color: var(--color-text-secondary);
}

.mine__muted {
  margin: 0;
  font: var(--type-body-small);
  color: var(--color-text-secondary);
}

.mine__status {
  margin: 0;
  font: var(--type-label);
  color: var(--color-status-success);
}

.mine__actions {
  display: grid;
  margin-top: var(--space-4);
}

/* Cancelar: cruz arriba a la derecha; abre la confirmación antes de borrar nada. */
.mine__cancel {
  position: absolute;
  top: var(--space-4);
  right: var(--space-4);
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--size-control);
  height: var(--size-control);
  padding: 0;
  color: var(--color-text-secondary);
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: var(--radius-pill);
}

.mine__cancel:active {
  color: var(--color-text);
  background: var(--color-surface-subtle);
}

.mine__cancel:focus-visible {
  outline: 2px solid var(--color-action-primary);
  outline-offset: -2px;
}

.mine__empty {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
  align-items: center;
  padding: var(--space-48) 0;
  color: var(--color-text-secondary);
  text-align: center;
}

.mine__summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin-bottom: var(--space-8);
}
</style>
