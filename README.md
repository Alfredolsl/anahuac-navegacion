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

El mapa usa mosaicos de OpenStreetMap con Leaflet; `src/components/map/CampusMap.vue` es el único archivo que
usa Leaflet. El centro y los límites del campus salen del polígono de la universidad en OpenStreetMap
(`src/services/campus.ts`), y la posición del usuario es la del GPS real.

- **Coordenadas de edificios y lugares** (`src/data/`): son aproximadas. OpenStreetMap tiene los edificios del
  campus dibujados pero sin nombre, así que conservan la distribución del wireframe. Sustitúyelas por las
  coordenadas medidas (en Google Maps o OpenStreetMap: clic derecho sobre el edificio).
- **Mosaicos en producción**: el servidor público de OpenStreetMap solo es para desarrollo
  ([política de uso](https://operations.osmfoundation.org/policies/tiles/)). Para publicar, crea un `.env` con
  un proveedor como MapTiler, Stadia o CARTO:

  ```bash
  VITE_MAP_TILE_URL=https://proveedor.example/{z}/{x}/{y}.png?key=TU_CLAVE
  VITE_MAP_TILE_ATTRIBUTION=© Proveedor © OpenStreetMap
  ```

La atribución de OpenStreetMap debe quedar visible en el mapa.

## Datos

La autenticación, los lugares y los viajes son simulados. Las pantallas los consumen desde `src/services/`,
así que un backend real solo debe reemplazar esa capa.
