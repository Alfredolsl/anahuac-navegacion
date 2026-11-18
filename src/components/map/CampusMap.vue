<template>
  <div class="campus-map" :class="{ 'campus-map--static': !interactive }">
    <div
      ref="container"
      class="campus-map__canvas"
      :role="interactive ? 'application' : 'img'"
      :aria-label="interactive ? 'Mapa del campus' : ariaLabel"
    ></div>
  </div>
</template>

<script setup lang="ts">
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { MAP_SIZE } from '@/services/map-calibration';
import type { MapPoint } from '@/types/domain';

export interface BuildingMarker {
  id: string;
  name: string;
  map: MapPoint;
  placeCount: number;
}

export interface PlaceMarker {
  id: string;
  name: string;
  map: MapPoint;
}

const MAX_ZOOM_STEPS = 3;
/** Pasos de zoom sobre el mínimo al enfocar un lugar seleccionado. */
const FOCUS_ZOOM_STEPS = 1.5;

const props = withDefaults(
  defineProps<{
    userPosition: MapPoint | null;
    buildings?: BuildingMarker[];
    selectedPlace?: PlaceMarker | null;
    /** En false el mapa es una vista previa: no se arrastra, no hace zoom y no tiene marcadores de edificio. */
    interactive?: boolean;
    ariaLabel?: string;
  }>(),
  { buildings: () => [], selectedPlace: null, interactive: true, ariaLabel: 'Mapa del campus' },
);

const emit = defineEmits<{ selectBuilding: [id: string]; mapClick: [] }>();

const container = ref<HTMLElement>();
const bounds: L.LatLngBoundsLiteral = [
  [0, 0],
  [MAP_SIZE.height, MAP_SIZE.width],
];

let map: L.Map | null = null;
let userMarker: L.Marker | null = null;
let placeMarker: L.Marker | null = null;
let buildingLayer: L.LayerGroup | null = null;
let resizeObserver: ResizeObserver | null = null;
let hasInitialView = false;

/** Leaflet usa Y hacia arriba; las coordenadas del proyecto, Y hacia abajo. */
function toLatLng({ x, y }: MapPoint): L.LatLngTuple {
  return [MAP_SIZE.height - y, x];
}

function focusZoom(): number {
  return map!.getMinZoom() + FOCUS_ZOOM_STEPS;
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
    if (props.selectedPlace) {
      map.setView(toLatLng(props.selectedPlace.map), focusZoom());
    } else {
      map.setView(toLatLng(props.userPosition ?? { x: MAP_SIZE.width / 2, y: MAP_SIZE.height / 2 }), coverZoom);
    }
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

function renderBuildings(buildings: BuildingMarker[]): void {
  if (!map) return;
  buildingLayer?.remove();
  buildingLayer = null;
  if (!props.interactive) return;

  buildingLayer = L.layerGroup(
    buildings.map((building) => {
      const label = `${building.name}: ${building.placeCount} ${building.placeCount === 1 ? 'lugar' : 'lugares'}`;
      const marker = L.marker(toLatLng(building.map), {
        title: label,
        riseOnHover: true,
        icon: L.divIcon({
          className: 'campus-map__building',
          html: `<span aria-hidden="true">${building.placeCount}</span>`,
          iconSize: [32, 32],
          // Arriba del rótulo que trae la imagen del mapa.
          iconAnchor: [16, 44],
        }),
      });
      marker.on('add', () => {
        const element = marker.getElement();
        element?.setAttribute('role', 'button');
        element?.setAttribute('aria-label', label);
        element?.setAttribute('data-building', building.id);
      });
      marker.on('click', () => emit('selectBuilding', building.id));
      return marker;
    }),
  ).addTo(map);
}

function renderSelectedPlace(place: PlaceMarker | null): void {
  if (!map) return;
  placeMarker?.remove();
  placeMarker = null;
  if (!place) return;

  placeMarker = L.marker(toLatLng(place.map), {
    interactive: false,
    keyboard: false,
    zIndexOffset: 1000,
    icon: L.divIcon({ className: 'campus-map__pin', iconSize: [28, 37], iconAnchor: [14, 37] }),
  });
  // Leaflet difiere el alta hasta que el mapa tiene vista, así que el atributo se pone al agregarse.
  placeMarker.on('add', (event) => (event.target as L.Marker).getElement()?.setAttribute('data-place', place.id));
  placeMarker.addTo(map);

  if (hasInitialView) {
    map.setView(toLatLng(place.map), Math.max(map.getZoom(), focusZoom()), { animate: props.interactive });
  }
}

onMounted(() => {
  map = L.map(container.value!, {
    crs: L.CRS.Simple,
    zoomControl: false,
    attributionControl: false,
    zoomSnap: 0,
    maxBounds: bounds,
    maxBoundsViscosity: 1,
    dragging: props.interactive,
    touchZoom: props.interactive,
    doubleClickZoom: props.interactive,
    scrollWheelZoom: props.interactive,
    boxZoom: props.interactive,
    keyboard: props.interactive,
  });
  L.imageOverlay(`${import.meta.env.BASE_URL}map/campus-placeholder.svg`, bounds).addTo(map);
  map.on('click', () => emit('mapClick'));

  resizeObserver = new ResizeObserver(syncToContainerSize);
  resizeObserver.observe(container.value!);
  syncToContainerSize();
  renderUserMarker(props.userPosition);
  renderBuildings(props.buildings);
  renderSelectedPlace(props.selectedPlace);
});

watch(() => props.userPosition, renderUserMarker);
watch(() => props.buildings, renderBuildings);
watch(
  () => props.selectedPlace?.id,
  () => renderSelectedPlace(props.selectedPlace),
);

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

.campus-map--static .campus-map__canvas {
  cursor: pointer;
}

.campus-map__user {
  box-sizing: border-box;
  background: var(--color-accent);
  border: 4px solid var(--color-surface);
  border-radius: var(--radius-pill);
  box-shadow: 0 0 0 1px var(--color-border-strong);
}

.campus-map__building {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  font: var(--type-caption-medium);
  color: var(--color-on-action-primary);
  background: var(--color-action-primary);
  border: 2px solid var(--color-surface);
  border-radius: var(--radius-pill);
  box-shadow: 0 0 0 1px var(--color-border-strong);
}

.campus-map__building:active {
  background: var(--color-action-primary-pressed);
}

.campus-map__building:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

/* La máscara toma el color del token, como PinIcon. */
.campus-map__pin {
  background: var(--color-accent);
  -webkit-mask: url('@/assets/icons/pin.svg') center / contain no-repeat;
  mask: url('@/assets/icons/pin.svg') center / contain no-repeat;
}
</style>
