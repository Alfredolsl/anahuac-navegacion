<template>
  <ion-page>
    <ion-content>
      <!-- Mockup "Reserva · Formulario" y sus estados (Figma, página Mockup). -->
      <form class="booking" novalidate @submit.prevent="submit">
        <div class="booking__header">
          <button class="booking__back" type="button" aria-label="Regresar" @click="goBack">
            <AppIcon name="chevron-left" />
          </button>
          <h1 class="t-title">Reservar espacio</h1>
        </div>

        <template v-if="saved.ready && place">
          <div v-if="banner" class="booking__banner" :class="`booking__banner--${banner.tone}`" role="alert">
            <AppIcon :name="banner.tone === 'error' ? 'info' : 'triangle-alert'" :size="20" />
            <div class="booking__banner-text">
              <p class="booking__banner-title">{{ banner.title }}</p>
              <p class="booking__banner-detail">{{ banner.detail }}</p>
              <button v-if="banner.action" class="booking__banner-action" type="button" @click="banner.action.run">
                {{ banner.action.label }}
              </button>
            </div>
          </div>

          <section class="booking__space" aria-label="Espacio">
            <p class="booking__space-name">{{ place.name }}</p>
            <p class="booking__space-detail">{{ describePlaceLocation(place) }}</p>
            <p class="booking__space-detail">Hasta {{ capacity }} personas</p>
          </section>

          <section class="booking__section" aria-labelledby="booking-day">
            <h2 id="booking-day" class="booking__label">Día · {{ selectedDay.long }}</h2>
            <div class="booking__days" role="group" aria-labelledby="booking-day">
              <button
                v-for="(day, index) in days"
                :key="day.date"
                class="booking__day"
                :class="{ 'booking__day--selected': day.date === selectedDate, 'booking__day--today': index === 0 }"
                type="button"
                :aria-pressed="day.date === selectedDate"
                :aria-label="index === 0 ? `Hoy, ${day.long}` : day.long"
                @click="selectDay(day.date)"
              >
                <span class="booking__day-name" aria-hidden="true">{{ weekdayName(day.label) }}</span>
                <span class="booking__day-number" aria-hidden="true">{{ Number(day.date.slice(8, 10)) }}</span>
                <span class="booking__day-dot" aria-hidden="true"></span>
              </button>
            </div>
            <p class="t-caption">Hoy + 6 días · {{ monthLabel }}</p>
          </section>

          <section class="booking__section" aria-labelledby="booking-time">
            <h2 id="booking-time" class="booking__label">Horario · Hora de Cancún</h2>
            <p class="t-caption">Elige 1 o 2 bloques seguidos · Máximo 3 horas</p>
            <div class="booking__blocks" role="group" aria-labelledby="booking-time">
              <button
                v-for="(block, index) in blocks"
                :key="block.start"
                class="booking__block"
                :class="[`booking__block--${block.status}`, { 'booking__block--selected': selection.includes(index) }]"
                type="button"
                :disabled="block.status !== 'free'"
                :aria-pressed="selection.includes(index)"
                :aria-label="blockLabel(block, index)"
                @click="selection = toggleBlock(selection, index, blocks)"
              >
                <span>{{ clock(block.start) }}–{{ clock(block.end) }}</span>
                <span v-if="block.status === 'occupied'" class="booking__block-tag">Ocupado</span>
                <span v-else-if="selection.includes(index)" class="booking__block-tag">Seleccionado</span>
              </button>
            </div>
            <p v-if="range" class="booking__selected">
              Seleccionado: {{ range.start }}–{{ range.end }} · {{ formatDuration(range.start, range.end) }}
            </p>
            <p v-else-if="suggestion" class="booking__selected">
              Siguiente libre: {{ suggestion.start }}–{{ suggestion.end }}
            </p>
            <p v-else class="t-caption">Los horarios que ya pasaron no se pueden elegir.</p>
          </section>

          <AppSelect
            v-model="reason"
            label="Motivo"
            placeholder="Selecciona un motivo"
            :options="RESERVATION_REASONS.map((value) => ({ value, label: value }))"
          />

          <AppTextField
            v-model="peopleText"
            label="Número de personas"
            inputmode="numeric"
            placeholder="Ej. 6"
            :helper="`Máximo ${capacity}`"
            :error="peopleError"
          />

          <AppTextField
            v-model="note"
            label="Nota opcional"
            placeholder="Ej. Preparación de proyecto final"
            :maxlength="140"
          />

          <p class="t-caption">La reserva se confirma al instante si el espacio sigue libre.</p>
        </template>

        <p v-else-if="saved.ready" class="t-body">Este espacio no se puede reservar.</p>

        <div v-if="saved.ready && place" class="booking__footer">
          <AppButton type="submit" :disabled="!canSubmit || sending">
            {{ sending ? 'Reservando…' : 'Reservar' }}
          </AppButton>
          <p class="t-caption booking__footer-hint">{{ footerHint }}</p>
        </div>
      </form>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, onIonViewDidLeave, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';

import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import AppSelect from '@/components/ui/AppSelect.vue';
import AppTextField from '@/components/ui/AppTextField.vue';
import { capacityOf } from '@/data/schedule.mock';
import { isSchedulable } from '@/services/availability.service';
import { describePlaceLocation } from '@/services/places.service';
import {
  blocksFor,
  bookingDays,
  formatDuration,
  MAX_ACTIVE_RESERVATIONS,
  nextFreeBlock,
  RESERVATION_REASONS,
  ReservationError,
  toggleBlock,
  isUpcoming,
  type ReservationReason,
  type TimeBlock,
} from '@/services/reservation.service';
import { useReservationsStore } from '@/stores/reservations';
import { useSavedPlacesStore } from '@/stores/savedPlaces';
import { useSessionStore } from '@/stores/session';

const saved = useSavedPlacesStore();
const reservations = useReservationsStore();
const session = useSessionStore();
const ionRouter = useIonRouter();
const placeId = String(useRoute().params.id);

// Reloj de referencia: los bloques que empiezan pasan a "pasados" sin recargar.
const now = ref(new Date());
let ticker: ReturnType<typeof setInterval> | undefined;

const days = computed(() => bookingDays(now.value));
/** "Hoy · Mié" → "MIÉ": en la tira de la semana, "hoy" se marca con un punto. */
function weekdayName(label: string): string {
  return label.replace('Hoy · ', '').toUpperCase();
}
const selectedDate = ref(days.value[0].date);
const selection = ref<number[]>([]);
const reason = ref('');
const peopleText = ref('');
const note = ref('');
const sending = ref(false);
/** Error devuelto al confirmar (espacio ocupado, sin conexión). */
const submitError = ref<ReservationError | null>(null);

const place = computed(() => saved.places.find((p) => p.id === placeId && isSchedulable(p)));
const capacity = computed(() => (place.value ? capacityOf(place.value) : 0));
const selectedDay = computed(() => days.value.find((d) => d.date === selectedDate.value) ?? days.value[0]);
const monthLabel = computed(() => {
  const month = selectedDay.value.long.split(' de ')[1] ?? '';
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${selectedDate.value.slice(0, 4)}`;
});
const blocks = computed(() => blocksFor(placeId, selectedDate.value, now.value, reservations.all));
const range = computed(() => {
  if (selection.value.length === 0) return null;
  return { start: blocks.value[selection.value[0]].start, end: blocks.value[selection.value.at(-1)!].end };
});
const suggestion = computed(() =>
  submitError.value?.code === 'occupied' ? (submitError.value.nextFree ?? nextFreeBlock(blocks.value)) : null,
);

const people = computed(() => Number(peopleText.value));
const peopleError = computed(() => {
  if (peopleText.value.trim() === '') return '';
  if (!Number.isInteger(people.value) || people.value < 1) return 'Escribe un número de personas válido.';
  if (people.value > capacity.value) return `El espacio admite hasta ${capacity.value} personas.`;
  return '';
});

const activeCount = computed(() => reservations.mine.filter((r) => isUpcoming(r, now.value)).length);
const limitReached = computed(() => activeCount.value >= MAX_ACTIVE_RESERVATIONS);

const canSubmit = computed(
  () =>
    !!range.value && reason.value !== '' && peopleText.value.trim() !== '' && !peopleError.value && !limitReached.value,
);

const banner = computed<{
  tone: 'error' | 'warning';
  title: string;
  detail: string;
  action?: { label: string; run: () => void };
} | null>(() => {
  if (limitReached.value) {
    return {
      tone: 'warning',
      title: `Ya tienes ${MAX_ACTIVE_RESERVATIONS} reservas activas`,
      detail: 'Cancela una para poder reservar otro espacio.',
      action: { label: 'Ver mis reservas', run: () => ionRouter.push('/reservas') },
    };
  }
  if (submitError.value?.code === 'occupied') {
    return {
      tone: 'error',
      title: 'El espacio ya se ocupó',
      detail: 'Ese horario ya no está libre. Elige otro bloque.',
    };
  }
  if (submitError.value?.code === 'offline') {
    return {
      tone: 'warning',
      title: 'Sin conexión',
      detail: 'No pudimos confirmar la reserva.',
      action: { label: 'Reintentar', run: () => void submit() },
    };
  }
  return null;
});

const footerHint = computed(() => {
  if (limitReached.value) return 'Libera una reserva activa para continuar';
  if (peopleError.value) return 'Corrige el número de personas para continuar';
  if (submitError.value?.code === 'occupied' && !range.value) return 'Elige otro bloque disponible para continuar';
  if (submitError.value?.code === 'offline') return 'Conéctate para confirmar la reserva';
  if (!canSubmit.value) return 'Elige el horario, el motivo y las personas para continuar';
  return 'Confirmación inmediata · Sin aprobación';
});

/** "07:00" → "7:00", como en el mockup. */
function clock(time: string): string {
  return time.replace(/^0/, '');
}

function blockLabel(block: TimeBlock, index: number): string {
  const time = `${block.start} a ${block.end}`;
  if (block.status === 'past') return `${time}, ya pasó`;
  if (block.status === 'occupied') return `${time}, ocupado`;
  return selection.value.includes(index) ? `${time}, seleccionado` : `${time}, libre`;
}

function selectDay(date: string): void {
  selectedDate.value = date;
  selection.value = [];
  submitError.value = null;
}

async function submit(): Promise<void> {
  if (!canSubmit.value || !range.value || !place.value || sending.value) return;
  sending.value = true;
  submitError.value = null;
  try {
    const reservation = await reservations.create({
      placeId,
      date: selectedDate.value,
      start: range.value.start,
      end: range.value.end,
      reason: reason.value as ReservationReason,
      people: people.value,
      note: note.value,
      userEmail: session.user?.email ?? '',
      capacity: capacity.value,
    });
    ionRouter.replace(`/reservar/confirmada?folio=${reservation.folio}`);
  } catch (error) {
    if (!(error instanceof ReservationError)) throw error;
    submitError.value = error;
    if (error.code === 'occupied') {
      await reservations.refresh();
      now.value = new Date();
      selection.value = [];
    }
  } finally {
    sending.value = false;
  }
}

function goBack(): void {
  if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.replace('/tabs/disponibilidad');
  }
}

onIonViewWillEnter(() => {
  now.value = new Date();
  void reservations.refresh();
  ticker = setInterval(() => (now.value = new Date()), 60_000);
});
onIonViewDidLeave(() => clearInterval(ticker));

void saved.hydrate();
void reservations.refresh();
</script>

<style scoped>
.booking {
  display: flex;
  flex-direction: column;
  gap: var(--space-24);
  min-height: 100%;
  padding: calc(var(--screen-gutter) + var(--safe-top)) var(--screen-gutter) 0;
}

.booking__header {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  margin-left: calc(-1 * var(--space-12));
}

.booking__back {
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

.booking__back:active {
  background: var(--color-surface-subtle);
}

.booking__banner {
  display: flex;
  gap: var(--space-12);
  align-items: flex-start;
  padding: var(--space-16);
  border-radius: var(--radius-card);
}

.booking__banner--error {
  color: var(--color-status-error);
  background: var(--color-status-error-bg);
}

.booking__banner--warning {
  color: var(--color-status-warning);
  background: var(--color-status-warning-bg);
}

.booking__banner-text {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.booking__banner-title {
  margin: 0;
  font: var(--type-label);
}

.booking__banner-detail {
  margin: 0;
  font: var(--type-caption);
}

.booking__banner-action {
  align-self: flex-start;
  min-height: 32px;
  padding: 0;
  font: var(--type-label);
  color: inherit;
  text-decoration: underline;
  cursor: pointer;
  background: none;
  border: 0;
}

.booking__space {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding: var(--space-16);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.booking__space-name {
  margin: 0;
  font: var(--type-label);
  color: var(--color-text);
}

.booking__space-detail {
  margin: 0;
  font: var(--type-caption);
  color: var(--color-text-secondary);
}

.booking__section {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.booking__label {
  margin: 0;
  font: var(--type-label);
  color: var(--color-text);
}

.booking__days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: var(--space-4);
}

/* Tira de semana: día abreviado arriba y el número en un círculo, que se rellena al elegirlo. */
.booking__day {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  align-items: center;
  min-width: 0;
  padding: var(--space-4) 0;
  color: var(--color-text);
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: var(--radius-control);
  -webkit-tap-highlight-color: transparent;
}

.booking__day:focus-visible {
  outline: 2px solid var(--color-action-primary);
  outline-offset: 2px;
}

.booking__day-name {
  font: var(--type-label-small);
  color: var(--color-text-secondary);
  letter-spacing: 0.04em;
}

.booking__day-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  font: var(--type-body-medium);
  border-radius: var(--radius-pill);
  transition:
    background-color 0.18s ease,
    color 0.18s ease,
    transform 0.18s ease;
}

.booking__day:active .booking__day-number {
  transform: scale(0.92);
}

.booking__day:not(.booking__day--selected):hover .booking__day-number {
  background: var(--color-surface-subtle);
}

.booking__day-dot {
  width: 5px;
  height: 5px;
  border-radius: var(--radius-pill);
}

.booking__day--today .booking__day-name,
.booking__day--today .booking__day-number {
  color: var(--color-action-primary);
  font-weight: var(--font-weight-semibold);
}

.booking__day--today .booking__day-dot {
  background: var(--color-accent);
}

.booking__day--selected .booking__day-name {
  color: var(--color-action-primary);
}

.booking__day--selected .booking__day-number {
  color: var(--color-on-action-primary);
  background: var(--color-action-primary);
}

@media (prefers-reduced-motion: reduce) {
  .booking__day-number {
    transition: none;
  }
}

.booking__blocks {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-8);
}

/* Patrón "Campus Reserva/Bloque horario": libre, seleccionado, ocupado y pasado. */
.booking__block {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: var(--size-control);
  padding: var(--space-4) 0;
  font: var(--type-caption-medium);
  font-variant-numeric: tabular-nums;
  color: var(--color-text);
  cursor: pointer;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-pill);
}

.booking__block:disabled {
  color: var(--color-text-secondary);
  cursor: not-allowed;
  background: var(--color-surface-placeholder);
  border-color: var(--color-border-strong);
}

.booking__block--selected {
  color: var(--color-on-chip-selected);
  background: var(--color-chip-selected);
  border-color: var(--color-chip-selected);
}

.booking__block-tag {
  font: var(--type-caption);
}

.booking__selected {
  margin: 0;
  font: var(--type-caption-medium);
  color: var(--color-text-link);
}

/* Botón fijo abajo, como en el mockup. */
.booking__footer {
  position: sticky;
  bottom: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding: var(--space-16) var(--screen-gutter) calc(var(--space-16) + var(--safe-bottom));
  margin: auto calc(-1 * var(--screen-gutter)) 0;
  background: var(--color-surface-muted);
  border-top: 1px solid var(--color-border);
}

.booking__footer-hint {
  margin: 0;
}
</style>
