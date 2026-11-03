# Anáhuac Navegación

App móvil de navegación para el campus de la Universidad Anáhuac Cancún. Usa Vue 3, Ionic, Capacitor y Leaflet.

## Desarrollo

```bash
npm install
npm run dev          # http://localhost:5173
npm run lint
npm run test:unit
npm run test:e2e     # la primera vez: npx playwright install chromium
```

- Galería de componentes (solo en desarrollo): `/dev/componentes`
- Mapa con viaje pendiente simulado: `/tabs/mapa?viajePendiente=1`
- Para repetir el flujo de entrada, borra el almacenamiento local del sitio.

## Android

Requiere Android Studio y JDK.

```bash
npm run build
npx cap sync android
npx cap open android
```

## Mapa

La imagen vive en `public/map/`, y `src/components/map/CampusMap.vue` es el único archivo que usa Leaflet.
Para usar la ilustración final:

1. Reemplaza la imagen y actualiza `MAP_SIZE` en `src/services/map-calibration.ts`.
2. Actualiza las coordenadas de `src/data/`, que están en píxeles de la imagen.
3. Define `CAMPUS_CONTROL_POINTS` con tres puntos reales. Mientras sea `null`, la posición del usuario es simulada.

## Datos

La autenticación, los lugares y los viajes son simulados. Las pantallas los consumen desde `src/services/`,
así que un backend real solo debe reemplazar esa capa.
