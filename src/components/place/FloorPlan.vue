<template>
  <div ref="scroller" class="floor-plan" role="group" :aria-label="label">
    <svg
      class="floor-plan__svg"
      :viewBox="plan.viewBox.join(' ')"
      :style="{ width: `${svgWidth}px`, height: `${HEIGHT}px` }"
      preserveAspectRatio="xMidYMid meet"
    >
      <rect
        class="floor-plan__outline"
        :x="plan.viewBox[0] + 10"
        :y="plan.viewBox[1] + 10"
        :width="plan.viewBox[2] - 20"
        :height="plan.viewBox[3] - 20"
        rx="8"
      />

      <g
        v-for="room in plan.rooms"
        :key="room.id"
        :class="roomClasses(room)"
        :data-room="room.id"
        :data-place="room.placeId"
        v-bind="interactiveAttrs(room)"
        @click="room.placeId && emit('select', room.placeId)"
        @keydown.enter.prevent="room.placeId && emit('select', room.placeId)"
        @keydown.space.prevent="room.placeId && emit('select', room.placeId)"
      >
        <rect class="floor-plan__room" :x="room.x" :y="room.y" :width="room.w" :height="room.h" />

        <!-- Escalones -->
        <template v-if="room.kind === 'stairs'">
          <line
            v-for="step in steps(room)"
            :key="step"
            class="floor-plan__step"
            :x1="room.x + 8"
            :x2="room.x + room.w - 8"
            :y1="step"
            :y2="step"
          />
        </template>

        <text
          v-if="labelOf(room)"
          class="floor-plan__label"
          :x="room.x + room.w / 2"
          :y="room.y + room.h / 2"
          :font-size="fontSize(room)"
          :transform="room.vertical ? `rotate(-90 ${room.x + room.w / 2} ${room.y + room.h / 2})` : undefined"
          text-anchor="middle"
          dominant-baseline="central"
          aria-hidden="true"
        >
          {{ labelOf(room) }}
        </text>
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
// Plano de un piso: los espacios que corresponden a un lugar se pueden tocar y quedan resaltados.
import { computed, nextTick, onMounted, ref, watch } from 'vue';

import type { FloorPlan, PlanRoom } from '@/data/floor-plans';
import type { Place } from '@/types/domain';

const props = defineProps<{
  plan: FloorPlan;
  places: Place[];
  selectedPlaceId: string | null;
  label: string;
}>();
const emit = defineEmits<{ select: [placeId: string] }>();

/** Alto del plano en pantalla; el ancho sale de la proporción y se desplaza de lado. */
const HEIGHT = 300;
const scroller = ref<HTMLElement>();

const svgWidth = computed(() => Math.round((props.plan.viewBox[2] / props.plan.viewBox[3]) * HEIGHT));

function placeName(room: PlanRoom): string {
  return props.places.find((p) => p.id === room.placeId)?.name ?? '';
}

function labelOf(room: PlanRoom): string {
  if (room.kind === 'restroom') return 'WC';
  return room.label ?? placeName(room);
}

/** Tamaño de letra que cabe en el cuarto (en unidades del plano). */
function fontSize(room: PlanRoom): number {
  const label = labelOf(room);
  const room_ = room.vertical ? room.h : room.w;
  const fits = (room_ - 12) / Math.max(1, label.length * 0.5);
  return Math.max(18, Math.min(26, Math.floor(fits)));
}

function steps(room: PlanRoom): number[] {
  const count = Math.max(3, Math.floor(room.h / 26));
  return Array.from({ length: count - 1 }, (_, i) => room.y + ((i + 1) * room.h) / count);
}

function roomClasses(room: PlanRoom): Record<string, boolean> {
  return {
    'floor-plan__group': true,
    [`floor-plan__group--${room.kind}`]: true,
    'floor-plan__group--linked': !!room.placeId,
    'floor-plan__group--selected': !!room.placeId && room.placeId === props.selectedPlaceId,
  };
}

function interactiveAttrs(room: PlanRoom): Record<string, string | boolean> {
  if (!room.placeId) return {};
  return {
    role: 'button',
    tabindex: '0',
    'aria-label': placeName(room) || labelOf(room),
    'aria-pressed': room.placeId === props.selectedPlaceId,
  };
}

/** Centra el espacio seleccionado en la franja visible. */
function scrollToSelected(): void {
  const room = props.plan.rooms.find((r) => r.placeId && r.placeId === props.selectedPlaceId);
  if (!room || !scroller.value) return;
  const scale = HEIGHT / props.plan.viewBox[3];
  const center = (room.x + room.w / 2 - props.plan.viewBox[0]) * scale;
  scroller.value.scrollLeft = Math.max(0, center - scroller.value.clientWidth / 2);
}

onMounted(() => void nextTick(scrollToSelected));
watch(
  () => [props.selectedPlaceId, props.plan],
  () => void nextTick(scrollToSelected),
);
</script>

<style scoped>
.floor-plan {
  overflow-x: auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  scrollbar-width: thin;
}

.floor-plan__svg {
  display: block;
  max-width: none;
}

.floor-plan__outline {
  fill: var(--color-surface-muted);
  stroke: none;
}

.floor-plan__room {
  fill: var(--color-surface-placeholder);
  stroke: var(--color-border-strong);
  stroke-width: 4;
}

.floor-plan__group--hall .floor-plan__room {
  fill: var(--color-surface);
}

.floor-plan__group--stairs .floor-plan__room,
.floor-plan__group--restroom .floor-plan__room {
  fill: var(--color-surface-subtle);
}

.floor-plan__group--space .floor-plan__room {
  fill: var(--color-surface-muted);
}

.floor-plan__group--linked {
  cursor: pointer;
  outline: none;
}

.floor-plan__group--linked .floor-plan__room {
  fill: var(--color-surface);
  stroke: var(--color-action-primary);
}

.floor-plan__group--linked:focus-visible .floor-plan__room {
  stroke-width: 8;
}

.floor-plan__group--selected .floor-plan__room {
  fill: var(--color-action-primary);
}

.floor-plan__step {
  stroke: var(--color-border-strong);
  stroke-width: 2;
}

.floor-plan__label {
  font-family: var(--font-family-body);
  font-weight: var(--font-weight-medium);
  fill: var(--color-text-secondary);
  pointer-events: none;
}

.floor-plan__group--linked .floor-plan__label {
  fill: var(--color-text);
}

.floor-plan__group--selected .floor-plan__label {
  fill: var(--color-on-action-primary);
}
</style>
