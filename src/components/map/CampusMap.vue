<template>
  <div class="campus-map">
    <div ref="container" class="campus-map__canvas" role="application" aria-label="Mapa del campus"></div>
  </div>
</template>

<script setup lang="ts">
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { MAP_SIZE } from '@/services/map-calibration';
import type { MapPoint } from '@/types/domain';

const MAX_ZOOM_STEPS = 3;

const props = defineProps<{ userPosition: MapPoint | null }>();

const container = ref<HTMLElement>();
const bounds: L.LatLngBoundsLiteral = [
  [0, 0],
  [MAP_SIZE.height, MAP_SIZE.width],
];

let map: L.Map | null = null;
let userMarker: L.Marker | null = null;
let resizeObserver: ResizeObserver | null = null;
let hasInitialView = false;

/** Leaflet usa Y hacia arriba; las coordenadas del proyecto, Y hacia abajo. */
function toLatLng({ x, y }: MapPoint): L.LatLngTuple {
  return [MAP_SIZE.height - y, x];
}

/** Las pestañas ocultas miden 0, así que la vista inicial espera a que el mapa tenga tamaño. */
function syncToContainerSize(): void {
  if (!map || !container.value?.clientWidth) return;
  map.invalidateSize();

  // En CRS.Simple, escala = 2^zoom. getBoundsZoom no sirve: limita el resultado a un mínimo de 0.
  const { clientWidth, clientHeight } = container.value;
  const coverZoom = Math.log2(Math.max(clientWidth / MAP_SIZE.width, clientHeight / MAP_SIZE.height));
  map.setMinZoom(coverZoom);
  map.setMaxZoom(coverZoom + MAX_ZOOM_STEPS);

  if (!hasInitialView) {
    map.setView(toLatLng(props.userPosition ?? { x: MAP_SIZE.width / 2, y: MAP_SIZE.height / 2 }), coverZoom);
    hasInitialView = true;
  }
}

function renderUserMarker(position: MapPoint | null): void {
  if (!map) return;
  if (!position) {
    userMarker?.remove();
    userMarker = null;
    return;
  }
  if (userMarker) {
    userMarker.setLatLng(toLatLng(position));
    return;
  }
  userMarker = L.marker(toLatLng(position), {
    interactive: false,
    keyboard: false,
    icon: L.divIcon({ className: 'campus-map__user', iconSize: [20, 20] }),
  }).addTo(map);
}

onMounted(() => {
  map = L.map(container.value!, {
    crs: L.CRS.Simple,
    zoomControl: false,
    attributionControl: false,
    zoomSnap: 0,
    maxBounds: bounds,
    maxBoundsViscosity: 1,
  });
  L.imageOverlay(`${import.meta.env.BASE_URL}map/campus-placeholder.svg`, bounds).addTo(map);

  resizeObserver = new ResizeObserver(syncToContainerSize);
  resizeObserver.observe(container.value!);
  syncToContainerSize();
  renderUserMarker(props.userPosition);
});

watch(() => props.userPosition, renderUserMarker);

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  map?.remove();
  map = null;
});
</script>

<style>
.campus-map {
  position: absolute;
  inset: 0;
  z-index: 0;
}

/* Leaflet puede forzar position: relative aquí, por eso lo absoluto va en el contenedor padre. */
.campus-map__canvas {
  width: 100%;
  height: 100%;
  background: var(--color-surface-map);
}

.campus-map__user {
  box-sizing: border-box;
  background: var(--color-accent);
  border: 4px solid var(--color-surface);
  border-radius: var(--radius-pill);
  box-shadow: 0 0 0 1px var(--color-border-strong);
}
</style>
