<template>
  <ion-page>
    <ion-content class="surface-muted">
      <!-- Mockup "Reserva · Confirmación". -->
      <div class="screen confirmed">
        <p class="confirmed__brand">Anáhuac Navegación</p>

        <template v-if="reservation && place">
          <section class="confirmed__card confirmed__hero">
            <AppIcon class="confirmed__check" name="check" :size="28" />
            <h1 class="t-title">Reserva confirmada</h1>
            <p class="t-body confirmed__lead">El espacio ya es tuyo en este horario.</p>
          </section>

          <section class="confirmed__card" aria-label="Detalle de la reserva">
            <h2 class="confirmed__place">{{ place.name }}</h2>
            <p class="confirmed__muted">{{ describePlaceLocation(place) }}</p>
            <p class="confirmed__line">
              {{ fullDate(reservation.date) }}<br />
              <span class="confirmed__time">{{ reservation.start }}–{{ reservation.end }}</span> · Hora de Cancún
            </p>
            <p class="confirmed__line">{{ reservation.reason }} · {{ peopleLabel }}</p>
            <p class="confirmed__folio">
              Folio <span class="confirmed__folio-code">#{{ reservation.folio }}</span>
            </p>
          </section>

          <div class="confirmed__notice" role="status">
            <AppIcon name="info" :size="20" />
            <div>
              <p class="confirmed__notice-title">Te avisaremos {{ alerts.leadMinutes }} minutos antes</p>
              <button class="confirmed__notice-link" type="button" @click="ionRouter.push('/alertas')">
                Gestiona el recordatorio en Alertas de clases.
              </button>
            </div>
          </div>

          <div class="confirmed__actions">
            <AppButton @click="ionRouter.push(`/navegacion?destino=${reservation.placeId}`)">Cómo llegar</AppButton>
            <AppButton variant="secondary" @click="ionRouter.replace('/reservas')">Ver mis reservas</AppButton>
          </div>
        </template>

        <div v-else-if="reservations.ready" class="confirmed__missing">
          <h1 class="t-title">No encontramos esta reserva</h1>
          <AppButton @click="ionRouter.replace('/reservas')">Ver mis reservas</AppButton>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import { describePlaceLocation } from '@/services/places.service';
import { fullDate } from '@/services/reservation.service';
import { useAlertsStore } from '@/stores/alerts';
import { useReservationsStore } from '@/stores/reservations';
import { useSavedPlacesStore } from '@/stores/savedPlaces';

const reservations = useReservationsStore();
const saved = useSavedPlacesStore();
const alerts = useAlertsStore();
const ionRouter = useIonRouter();
const folio = String(useRoute().query.folio ?? '');

const reservation = computed(() => reservations.mine.find((r) => r.folio === folio));
const place = computed(() => saved.places.find((p) => p.id === reservation.value?.placeId));
const peopleLabel = computed(() =>
  reservation.value?.people === 1 ? '1 persona' : `${reservation.value?.people} personas`,
);

void reservations.refresh();
void saved.hydrate();
void alerts.hydrate();
</script>

<style scoped>
.confirmed {
  gap: var(--space-16);
}

.confirmed__brand {
  margin: 0 0 var(--space-8);
  font: var(--type-label);
  color: var(--color-text-link);
}

.confirmed__card {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding: var(--space-24);
  background: var(--color-surface);
  border-radius: var(--radius-panel);
}

.confirmed__hero {
  gap: var(--space-16);
}

.confirmed__check {
  color: var(--color-action-primary);
}

.confirmed__lead {
  color: var(--color-text-secondary);
}

.confirmed__place {
  margin: 0;
  font: var(--type-h5);
  color: var(--color-text);
}

.confirmed__muted {
  margin: 0;
  font: var(--type-body-small);
  color: var(--color-text-secondary);
}

.confirmed__line {
  margin: 0;
  font: var(--type-body-small);
  color: var(--color-text);
}

.confirmed__time,
.confirmed__folio-code {
  font-variant-numeric: tabular-nums lining-nums;
}

.confirmed__folio {
  margin: var(--space-4) 0 0;
  font: var(--type-label);
  color: var(--color-text-link);
}

.confirmed__notice {
  display: flex;
  gap: var(--space-12);
  align-items: flex-start;
  padding: var(--space-16);
  color: var(--color-status-info);
  background: var(--color-status-info-bg);
  border-radius: var(--radius-card);
}

.confirmed__notice-title {
  margin: 0 0 var(--space-4);
  font: var(--type-label);
}

.confirmed__notice-link {
  padding: 0;
  font: var(--type-body-small);
  color: inherit;
  text-align: left;
  cursor: pointer;
  background: none;
  border: 0;
}

.confirmed__actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
  margin-top: auto;
}

.confirmed__missing {
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
}
</style>
