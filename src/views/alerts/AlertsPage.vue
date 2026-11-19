<template>
  <ion-page>
    <ion-content>
      <!-- Wireframe RF-18 "Alertas de clases". -->
      <div class="screen alerts">
        <div class="alerts__header">
          <button class="alerts__back" type="button" aria-label="Regresar" @click="goBack">
            <AppIcon name="chevron-left" />
          </button>
          <h1 class="t-title">Alertas de clases</h1>
        </div>

        <div class="alerts__banner" role="status">
          <AppIcon name="bell" :size="20" />
          <div class="alerts__banner-text">
            <p class="alerts__banner-title">{{ banner.title }}</p>
            <p class="alerts__banner-detail">{{ banner.detail }}</p>
          </div>
        </div>

        <div class="alerts__days" role="group" aria-label="Día de la semana">
          <button
            v-for="entry in WEEK_DAYS"
            :key="entry.day"
            class="alerts__day"
            :class="{ 'alerts__day--selected': entry.day === selectedDay }"
            type="button"
            :aria-label="entry.name"
            :aria-pressed="entry.day === selectedDay"
            @click="selectedDay = entry.day"
          >
            {{ entry.short }}
            <span v-if="classesOn(entry.day).length" class="alerts__day-dot" aria-hidden="true"></span>
          </button>
        </div>

        <section class="alerts__section" aria-labelledby="alerts-day-title">
          <h2 id="alerts-day-title" class="alerts__subtitle">{{ dayTitle }}</h2>
          <p v-if="dayClasses.length === 0" class="t-body alerts__empty">No tienes clases este día.</p>
          <ClassCard
            v-for="session in dayClasses"
            :key="`${session.day}-${session.start}`"
            :range="formatRange(session)"
            :course="session.course"
            :place="placeLabel(session.placeId)"
            :now="isNow(session)"
            @go="ionRouter.push(`/navegacion?destino=${session.placeId}`)"
          />
        </section>

        <section class="alerts__settings" aria-label="Preferencias de alertas">
          <AppSelect
            :model-value="String(alerts.leadMinutes)"
            label="Anticipación de alerta"
            :options="leadOptions"
            @update:model-value="(value) => alerts.setLeadMinutes(Number(value))"
          />
          <p class="t-caption">Recibe un aviso antes de tu clase.</p>
          <AppSwitch
            :model-value="alerts.enabled"
            label="Alertas activas"
            description="Avisos de próximas clases mientras usas la app."
            @update:model-value="alerts.setEnabled"
          />
        </section>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, onIonViewDidLeave, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';

import AppIcon from '@/components/ui/AppIcon.vue';
import AppSelect from '@/components/ui/AppSelect.vue';
import AppSwitch from '@/components/ui/AppSwitch.vue';
import ClassCard from '@/components/ui/ClassCard.vue';
import { campusClock, toMinutes } from '@/services/availability.service';
import {
  ALERT_LEAD_OPTIONS,
  classesOn,
  dayName,
  describeNextClass,
  formatRange,
  nextClass,
  WEEK_DAYS,
} from '@/services/class-alerts.service';
import { describePlaceLocation } from '@/services/places.service';
import { useAlertsStore } from '@/stores/alerts';
import { useSavedPlacesStore } from '@/stores/savedPlaces';
import type { ClassSession, Weekday } from '@/types/domain';

const alerts = useAlertsStore();
const saved = useSavedPlacesStore();
const ionRouter = useIonRouter();

// Reloj de referencia: se actualiza cada 30 s mientras la pantalla está visible.
const now = ref(new Date());
const selectedDay = ref<Weekday>(campusClock(now.value).day);
let clock: ReturnType<typeof setInterval> | undefined;

const leadOptions = ALERT_LEAD_OPTIONS.map((minutes) => ({ value: String(minutes), label: `${minutes} min antes` }));

const dayClasses = computed(() => classesOn(selectedDay.value));
const isToday = computed(() => selectedDay.value === campusClock(now.value).day);
const dayTitle = computed(() => (isToday.value ? 'Clases de hoy' : `Clases del ${dayName(selectedDay.value)}`));

function placeName(placeId: string): string {
  return saved.places.find(({ id }) => id === placeId)?.name ?? '';
}

function placeLabel(placeId: string): string {
  const place = saved.places.find(({ id }) => id === placeId);
  return place ? `${place.name} · ${describePlaceLocation(place)}` : '';
}

function isNow(session: ClassSession): boolean {
  if (!isToday.value) return false;
  const { minutes } = campusClock(now.value);
  return toMinutes(session.start) <= minutes && minutes < toMinutes(session.end);
}

const banner = computed(() => {
  const next = nextClass(now.value);
  if (!next) return { title: 'No tienes clases esta semana', detail: 'Cuando tengas clases, aquí verás la próxima.' };
  return describeNextClass(next, placeName(next.session.placeId));
});

function goBack(): void {
  if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.replace('/tabs/mapa');
  }
}

onIonViewWillEnter(() => {
  now.value = new Date();
  clock = setInterval(() => (now.value = new Date()), 30_000);
});
onIonViewDidLeave(() => clearInterval(clock));

void saved.hydrate();
void alerts.hydrate();
</script>

<style scoped>
.alerts {
  gap: var(--space-24);
}

.alerts__header {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  margin-left: calc(-1 * var(--space-12));
}

.alerts__back {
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

.alerts__back:active {
  background: var(--color-surface-subtle);
}

/* Patrón "Mensajes · información". */
.alerts__banner {
  display: flex;
  gap: var(--space-12);
  align-items: flex-start;
  padding: var(--space-16);
  color: var(--color-status-info);
  background: var(--color-status-info-bg);
  border-radius: var(--radius-control);
}

.alerts__banner-text {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.alerts__banner-title {
  margin: 0;
  font: var(--type-label);
}

.alerts__banner-detail {
  margin: 0;
  font: var(--type-caption);
}

.alerts__days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: var(--space-4);
}

.alerts__day {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--size-control);
  padding: 0;
  font: var(--type-label);
  color: var(--color-text);
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: var(--radius-pill);
}

.alerts__day--selected {
  color: var(--color-on-chip-selected);
  background: var(--color-chip-selected);
}

.alerts__day-dot {
  position: absolute;
  bottom: 6px;
  width: 4px;
  height: 4px;
  background: currentcolor;
  border-radius: var(--radius-pill);
}

.alerts__section {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.alerts__subtitle {
  margin: 0;
  font: var(--type-h6);
  color: var(--color-text);
}

.alerts__empty {
  color: var(--color-text-secondary);
}

.alerts__settings {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding-top: var(--space-24);
  border-top: 1px solid var(--color-border);
}

.alerts__settings .switch-row {
  margin-top: var(--space-16);
}
</style>
