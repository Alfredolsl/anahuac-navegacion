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

import { CAMPUS_BOUNDS, CAMPUS_CENTER, CAMPUS_PAN_MARGIN, MAP_TILES } from '@/services/campus';
import type { GeoPoint } from '@/types/domain';

export interface BuildingMarker {
  id: string;
  name: string;
  geo: GeoPoint;
  placeCount: number;
}

export interface PlaceMarker {
  id: string;
  name: string;
  geo: GeoPoint;
}

/** Zoom mínimo: el campus completo cabe en un teléfono. */
const MIN_ZOOM = 16;
/** Zoom inicial: los edificios se distinguen sin perder el contexto del campus. */
const CAMPUS_ZOOM = 17;
/** Zoom al enfocar un lugar seleccionado. */
const FOCUS_ZOOM = 18;

const props = withDefaults(
  defineProps<{
    userPosition: GeoPoint | null;
    buildings?: BuildingMarker[];
    selectedPlace?: PlaceMarker | null;
    /** En false el mapa es una vista previa: no se arrastra, no hace zoom y no tiene marcadores de edificio. */
    interactive?: boolean;
    ariaLabel?: string;
    /** Línea de la ruta (navegación). Si existe, la vista se ajusta para mostrarla completa. */
    route?: GeoPoint[] | null;
    /** Espacio en px que tapan los paneles superpuestos, para encuadrar la ruta entre ellos. */
    fitPadding?: { top: number; bottom: number };
  }>(),
  {
    buildings: () => [],
    selectedPlace: null,
    interactive: true,
    ariaLabel: 'Mapa del campus',
    route: null,
    fitPadding: () => ({ top: 0, bottom: 0 }),
  },
);

const emit = defineEmits<{ selectBuilding: [id: string]; mapClick: [] }>();

const container = ref<HTMLElement>();
const campusBounds = L.latLngBounds(
  [CAMPUS_BOUNDS.south, CAMPUS_BOUNDS.west],
  [CAMPUS_BOUNDS.north, CAMPUS_BOUNDS.east],
);

let map: L.Map | null = null;
let userMarker: L.Marker | null = null;
let placeMarker: L.Marker | null = null;
let buildingLayer: L.LayerGroup | null = null;
let routeLine: L.Polyline | null = null;
let resizeObserver: ResizeObserver | null = null;
let hasInitialView = false;

function toLatLng({ lat, lng }: GeoPoint): L.LatLngTuple {
  return [lat, lng];
}

/** Las pestañas ocultas miden 0, así que la vista inicial espera a que el mapa tenga tamaño. */
function syncToContainerSize(): void {
  if (!map || !container.value?.clientWidth) return;
  map.invalidateSize();

  if (!hasInitialView) {
    if (props.route && props.route.length > 1) {
      fitRoute(props.route);
    } else if (props.selectedPlace) {
      map.setView(toLatLng(props.selectedPlace.geo), FOCUS_ZOOM);
    } else {
      map.setView(toLatLng(CAMPUS_CENTER), CAMPUS_ZOOM);
    }
    hasInitialView = true;
  }
}

function fitRoute(route: GeoPoint[]): void {
  map!.fitBounds(L.latLngBounds(route.map(toLatLng)), {
    paddingTopLeft: [40, props.fitPadding.top + 40],
    paddingBottomRight: [40, props.fitPadding.bottom + 40],
    maxZoom: MAP_TILES.maxZoom,
    animate: hasInitialView,
  });
}

function renderRoute(route: GeoPoint[] | null): void {
  if (!map) return;
  if (!route || route.length < 2) {
    routeLine?.remove();
    routeLine = null;
    return;
  }
  const latLngs = route.map(toLatLng);
  if (routeLine) {
    routeLine.setLatLngs(latLngs);
  } else {
    routeLine = L.polyline(latLngs, {
      className: 'campus-map__route',
      weight: 5,
      dashArray: '1 10',
      lineCap: 'round',
      interactive: false,
    }).addTo(map);
  }
  if (hasInitialView) fitRoute(route);
}

function renderUserMarker(position: GeoPoint | null): void {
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
      const marker = L.marker(toLatLng(building.geo), {
        title: label,
        riseOnHover: true,
        icon: L.divIcon({
          className: 'campus-map__building',
          html: `<span aria-hidden="true">${building.placeCount}</span>`,
          iconSize: [32, 32],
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

  placeMarker = L.marker(toLatLng(place.geo), {
    interactive: false,
    keyboard: false,
    zIndexOffset: 1000,
    icon: L.divIcon({ className: 'campus-map__pin', iconSize: [28, 37], iconAnchor: [14, 37] }),
  });
  // Leaflet difiere el alta hasta que el mapa tiene vista, así que el atributo se pone al agregarse.
  placeMarker.on('add', (event) => (event.target as L.Marker).getElement()?.setAttribute('data-place', place.id));
  placeMarker.addTo(map);

  if (hasInitialView) {
    map.setView(toLatLng(place.geo), Math.max(map.getZoom(), FOCUS_ZOOM), { animate: props.interactive });
  }
}

onMounted(() => {
  map = L.map(container.value!, {
    zoomControl: false,
    attributionControl: false,
    minZoom: MIN_ZOOM,
    maxZoom: MAP_TILES.maxZoom,
    maxBounds: campusBounds.pad(CAMPUS_PAN_MARGIN / (CAMPUS_BOUNDS.north - CAMPUS_BOUNDS.south)),
    maxBoundsViscosity: 1,
    dragging: props.interactive,
    touchZoom: props.interactive,
    doubleClickZoom: props.interactive,
    scrollWheelZoom: props.interactive,
    boxZoom: props.interactive,
    keyboard: props.interactive,
  });
  // La atribución de OpenStreetMap es obligatoria; va arriba para no quedar bajo las tarjetas.
  L.control.attribution({ position: 'topright', prefix: false }).addTo(map);
  L.tileLayer(MAP_TILES.url, {
    attribution: MAP_TILES.attribution,
    maxZoom: MAP_TILES.maxZoom,
    crossOrigin: true,
  }).addTo(map);
  map.on('click', () => emit('mapClick'));

  resizeObserver = new ResizeObserver(syncToContainerSize);
  resizeObserver.observe(container.value!);
  syncToContainerSize();
  renderUserMarker(props.userPosition);
  renderBuildings(props.buildings);
  renderSelectedPlace(props.selectedPlace);
  renderRoute(props.route);
});

watch(() => props.userPosition, renderUserMarker);
watch(() => props.buildings, renderBuildings);
watch(() => props.route, renderRoute);
watch(
  () => props.selectedPlace?.id,
  () => renderSelectedPlace(props.selectedPlace),
);

/** Vista inicial: el campus centrado, con el norte arriba (lo que hace la brújula). */
function resetView(): void {
  map?.setView(toLatLng(CAMPUS_CENTER), CAMPUS_ZOOM, { animate: true });
}

defineExpose({ resetView });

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

.campus-map .leaflet-control-attribution {
  font: var(--type-caption);
  font-size: 10px;
  color: var(--color-text-secondary);
  background: rgb(255 255 255 / 85%);
}

.campus-map .leaflet-control-attribution a {
  color: var(--color-text-link);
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

/* Ruta: punteada en el color de acento (pines, ruta y ubicación). */
.campus-map__route {
  stroke: var(--color-accent);
}

/* La máscara toma el color del token, como PinIcon. */
.campus-map__pin {
  background: var(--color-accent);
  -webkit-mask: url('@/assets/icons/pin.svg') center / contain no-repeat;
  mask: url('@/assets/icons/pin.svg') center / contain no-repeat;
}
</style>
