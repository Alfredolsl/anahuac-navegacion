<p align="center">
  <img src="public/logo.svg" width="70" height="96" alt="Logotipo de Anáhuac Navegación" />
</p>

<h1 align="center">Anáhuac Navegación</h1>

<p align="center">
  App móvil para orientarse en el campus de la Universidad Anáhuac Cancún: encontrar salones, oficinas y
  servicios, saber si un espacio está libre y llegar caminando paso a paso.
</p>

<p align="center">
  <strong>Demo pública:</strong> <a href="https://alfredolsl.github.io/anahuac-navegacion/">alfredolsl.github.io/anahuac-navegacion</a>
  · Ábrela desde el celular o en modo móvil del navegador.
</p>

---

## Resumen para una IA

> Lee esta sección primero; el resto del documento la detalla.

- **Qué es:** prototipo de alta fidelidad de una app de navegación del campus. Es una SPA móvil hecha con
  **Vue 3 + Ionic 9 + Capacitor 8**, con mapa **Leaflet + OpenStreetMap**. Corre en el navegador y en
  Android.
- **Datos:** no hay backend. Lugares, horarios y autenticación son **simulados** (`src/data/*.mock.ts`). Lo
  que crea el usuario (sesión, destacados, reservas, reportes, foto, alertas) se guarda en el dispositivo
  con Capacitor Preferences, que en web es `localStorage` con el prefijo `CapacitorStorage.`.
- **Arquitectura:** `views/` (pantallas) → `stores/` (estado Pinia) → `services/` (lógica pura y acceso a
  datos) → `data/` (datos simulados). Para conectar un backend basta con reemplazar `services/`.
- **Idioma:** la interfaz, los comentarios y los tests están en **español de México**. Mantén ese idioma.
- **Diseño:** sistema visual "Campus" (Figma). Colores, tipografía, espacios y radios son **tokens CSS** en
  `src/theme/tokens.css`. Los componentes solo usan los tokens semánticos (`--color-*`, `--type-*`,
  `--space-*`, `--radius-*`); nunca valores hex sueltos.
- **Verificar un cambio:** corre `npm run lint`, `npm run test:unit` y `npm run test:e2e`. Los e2e usan
  Playwright con un Pixel 7 emulado.
- **Ubicación real:** las coordenadas del campus, los edificios y los lugares son reales (WGS 84). La
  distancia al usuario sale del GPS.

## Identidad visual

| Rol | Token primitivo | Valor | Uso |
| --- | --- | --- | --- |
| Primario | `--palette-primary` | `#432F64` (púrpura) | Acciones, orientación, selección |
| Secundario | `--palette-secondary` | `#F95704` (naranja, el mismo del logo) | Énfasis: pines, ruta, ubicación. Nunca para estados |
| Acento | `--palette-accent` | `#6B3F23` (marrón) | Detalles de marca |
| Púrpuras claros | `--palette-purple-100/200/300` | `#CDB9EF` `#B99EE8` `#9267DC` | Superficies de marca suaves |
| Neutros | `--neutral-0 … 900` | `#FFFFFF` → `#1D1725` | Grises con tinte púrpura |
| Estados | `--state-success/error/warning/info` | verde, rojo, ámbar, azul | Siempre con texto, no solo color |

- **Tipografía:** **Zilla Slab** para títulos y **Roboto** para el texto, ambas locales vía `@fontsource`.
  Las clases de texto son `.t-title`, `.t-body` y `.t-caption`, y los atajos `--type-h1…h6`, `--type-body`…
- **Logotipo:** pin de ubicación naranja (`#F95704`) con la "A" de Anáhuac en café oscuro (`#34251F`) sobre
  blanco. Sus colores son propios y no cambian con el tema. Está en `public/logo.svg` (favicon), en
  `public/icon-source.svg` (versión cuadrada con fondo blanco de la que salen `icon-192.png`, `icon-512.png`
  y `apple-touch-icon.png`) y como componente en `src/components/ui/BrandLogo.vue` (`size` = alto en px).
- **Íconos:** de contorno, 24 × 24 con trazo de 2 px y geometrías de Lucide (ISC), definidos en
  `src/components/ui/AppIcon.vue`. No hay dependencia de íconos; agrega el SVG ahí.
- **Tema:** solo claro por ahora (`color-scheme: light`).

## Funciones

| Pantalla | Ruta | Qué hace |
| --- | --- | --- |
| Onboarding | `/onboarding` | 4 pasos; "Omitir" lleva al login |
| Login / Registro | `/login`, `/registro` | Correo `@anahuac.mx` obligatorio y medidor de seguridad de la contraseña. La autenticación es simulada |
| Permiso de ubicación | `/permiso-ubicacion`, `/permiso-denegado` | Pide el GPS y explica cómo activarlo |
| Mapa | `/tabs/mapa` | Mapa OSM del campus con insignias de edificio, brújula, tu posición y búsqueda. Ofrece el "viaje pendiente" si saliste de una navegación |
| Menú de perfil | botón ☰ del mapa | Panel lateral con foto de perfil, accesos y cerrar sesión |
| Búsqueda | `/buscar` | Recientes y búsqueda sin acentos ni mayúsculas |
| Detalle de lugar | `/lugar/:id` | Distancia real, destacar, "Ir", reservar y ver el edificio |
| Cerca de mí | `/cerca` | Lugares ordenados por distancia GPS, con filtros por tipo |
| Navegación activa / Llegada | `/navegacion`, `/llegada` | Guía en línea recta con rumbo y distancia; llegas a 15 m del destino |
| Edificios y pisos | `/edificios`, `/edificios/:id?piso=2&lugar=salon-132` | Pisos, lista de espacios y **plano interactivo por piso** con **ruta interior** e indicaciones paso a paso al espacio seleccionado (por ahora Edificio 1) |
| Disponibilidad | `/tabs/disponibilidad` | Libre u ocupado en este momento, según el horario simulado (hora de Cancún) |
| Reservas | `/reservar/:id`, `/reservar/confirmada`, `/reservas` | Bloques de 90 min, hasta 2 seguidos, 7 días adelante y máximo 2 reservas activas |
| Destacados | `/tabs/destacados` | Lugares marcados con estrella |
| Alertas de clases | `/alertas` | Aviso N minutos antes de tus clases y reservas |
| Reportar un error | `/reportar` | Formulario con foto opcional (JPG/PNG < 5 MB) y folio |
| Ayuda | `/tabs/ayuda` | Preguntas frecuentes |

**URLs útiles para probar:**
- `/tabs/mapa?viajePendiente=1` simula un viaje pendiente.
- Para repetir el flujo de entrada, borra los datos del sitio.
- En desarrollo, `/dev/componentes` muestra la galería de componentes.

## Estructura del código

```
src/
├── main.ts                 Arranque: Ionic, Pinia, router y fuentes
├── App.vue                 <ion-app> + menú de perfil + alertas de clases
├── router/
│   ├── index.ts            Todas las rutas (historial web con BASE_URL)
│   └── guards.ts           Flujo de entrada: onboarding → login → permiso → app
├── views/                  Una carpeta por área; cada *Page.vue es una pantalla
│   ├── entry/              Onboarding, login, registro y permisos (AuthLayout y PermissionLayout comparten diseño)
│   ├── tabs/               TabsLayout (barra inferior de íconos) y las 4 pestañas
│   ├── place/              Detalle, Cerca de mí, Edificios y Edificio (con plano)
│   ├── navigation/         Navegación activa y Llegada
│   ├── reservation/        Reservar, Confirmada y Mis reservas
│   ├── alerts/  report/  search/
│   └── dev/                Galería de componentes (solo en dev)
├── components/
│   ├── ui/                 Sistema de diseño: AppButton, AppTextField, AppIcon, BrandLogo, PlaceRow, BottomSheet…
│   ├── map/                CampusMap (el único archivo que usa Leaflet) y MapCompass
│   ├── place/FloorPlan.vue Plano SVG de un piso: espacios tocables, resaltado y trazo de la ruta interior
│   └── profile/            Menú lateral y foto de perfil
├── stores/                 Pinia: session, location, savedPlaces, trip, reservations, alerts, avatar
├── services/               Lógica sin UI (testeable): places, availability, navigation, reservation…
├── composables/            useClassAlerts (toasts de aviso)
├── data/                   Datos simulados y fijos (ver abajo)
├── types/domain.ts         Tipos del dominio: Building, Place, GeoPoint, ClassSession, Availability, Trip, User
├── utils/validators.ts     Validación de formularios y seguridad de contraseña
└── theme/                  tokens.css (diseño), global.css (clases base), ionic-overrides.css
tests/
├── unit/                   Vitest (jsdom): services, stores y componentes
└── e2e/                    Playwright: un archivo por flujo; storage-state.json desactiva las alertas
public/                     logo.svg, icon-source.svg, favicon, íconos PWA y manifest.webmanifest
android/                    Proyecto nativo de Capacitor
.github/workflows/deploy.yml  Lint + tests + build y publicación en GitHub Pages
```

### Datos (`src/data/`)

| Archivo | Contenido |
| --- | --- |
| `buildings.mock.ts` | Edificios con sus pisos (`'PB'`, `'1'`, `'2'`…) y coordenadas; `geo: null` si falta confirmarlas |
| `places.mock.ts` | Lugares: `id`, `name`, `category` (`salon`, `oficina`, `comida`, `bano`, `taller`, `laboratorio`, `servicio`), `buildingId`, `floor` (`null` = planta baja) y `geo`. Incluye el directorio real del Edificio 1 |
| `floor-plans.ts` | Planos por edificio y piso, redibujados de los croquis. Cada cuarto es un rectángulo; `placeId` lo enlaza a un lugar. `walk` es la red de pasillos (nodos y tramos) que usa la ruta interior |
| `schedule.mock.ts` | Horario semanal de clases por espacio; de aquí sale la disponibilidad |
| `student-schedule.mock.ts` | Horario del estudiante para las alertas |
| `onboarding.ts`, `support.ts` | Textos del onboarding y de Ayuda |

### Claves guardadas en el dispositivo

Las claves son `anahuac.session`, `anahuac.savedPlaces`, `anahuac.trip`, `anahuac.reservations`,
`anahuac.reports`, `anahuac.alerts` y `anahuac.avatar.<correo>`. En el navegador cada una lleva el prefijo
`CapacitorStorage.`.

## Convenciones

- **Componentes:** `<script setup lang="ts">` con Composition API. Cada componente tiene **un solo nodo
  raíz**; no pongas comentarios antes del elemento raíz del template, porque crean un fragmento y rompen las
  clases heredadas. Los comentarios van en el `<script>`.
- **CSS:** con `scoped` y nombres BEM (`bloque__elemento--modificador`). Usa solo tokens semánticos.
- **Hora:** toda la lógica de horarios usa la hora de Cancún (`campusClock` en `availability.service.ts`),
  sin importar la zona del teléfono.
- **Accesibilidad:** los controles tienen nombre accesible, los estados no dependen solo del color y los
  tests buscan por rol y nombre (`getByRole`).
- **Íconos:** van en `AppIcon.vue`; no se instalan paquetes de íconos.
- **Commits:** en español, con prefijos convencionales (`feat:`, `fix:`, `chore:`).

## Cómo extender

- **Agregar un lugar:** añádelo en `places.mock.ts` con un `id` único. Si se puede reservar o tiene horario,
  agrega sus clases en `schedule.mock.ts`; un test verifica que todo espacio con horario tenga clases.
- **Agregar el plano de otro edificio:** en `floor-plans.ts`, crea un `FloorPlan` por piso (`viewBox` y
  cuartos con `x, y, w, h`, `kind` y `placeId`) y regístralo en `FLOOR_PLANS['<buildingId>']`. La pantalla
  del edificio lo muestra sola. Para tener ruta interior agrega `walk`: nodos sobre el eje de los pasillos,
  sus tramos (horizontales o verticales) y `start` (el acceso en PB, la escalera en pisos altos). Las
  puertas no se capturan: `indoor-route.service.ts` las pone donde un cuarto toca un cuarto `kind: 'hall'`;
  un espacio que no toca ningún pasillo muestra "ruta por confirmar". El norte está arriba del plano.
- **Conectar un backend:** reemplaza las funciones de `src/services/*.ts`; las pantallas y stores no cambian.
  Los puntos marcados son `auth.service.ts` (iniciar sesión con Microsoft Entra ID), `submitReport` y las
  reservas.
- **Rutas por andadores:** `navigation.service.ts` guía en línea recta porque los andadores del campus no
  están en OpenStreetMap. Cuando lo estén, ahí entra el cálculo de ruta.

## Desarrollo

Requisitos: Node 24 y npm.

```bash
npm install
npm run dev          # http://localhost:5173
npm run lint         # ESLint + tipos de los e2e + Prettier
npm run test:unit    # Vitest
npm run test:e2e     # Playwright; la primera vez: npx playwright install chromium
npm run build        # vue-tsc + vite build → dist/
```

### Publicación (GitHub Pages)

Cada push a `main` corre `.github/workflows/deploy.yml`: lint, tests unitarios, build con
`BASE_PATH=/<repo>/` y publicación. La copia `404.html` permite abrir cualquier ruta directamente. Para
activarlo una sola vez: **Settings → Pages → Source: GitHub Actions**.

En local, `vite.config.ts` usa `base: '/'`, salvo que definas `BASE_PATH`.

### Android

Requiere Android Studio y JDK.

```bash
npm run build
npx cap sync android
npx cap open android
```

## Mapa

- Leaflet con mosaicos de OpenStreetMap. El centro y los límites salen del polígono de la universidad en
  OSM (`src/services/campus.ts`, way 896165658).
- El servidor público de mosaicos de OSM es para uso ligero
  ([política](https://operations.osmfoundation.org/policies/tiles/)). Para tráfico real, define un proveedor
  en `.env`:

  ```bash
  VITE_MAP_TILE_URL=https://proveedor.example/{z}/{x}/{y}.png?key=TU_CLAVE
  VITE_MAP_TILE_ATTRIBUTION=© Proveedor © OpenStreetMap
  ```

  La atribución de OpenStreetMap debe quedar visible.

## Limitaciones conocidas

- La autenticación es simulada: acepta cualquier contraseña válida con un correo `@anahuac.mx`.
- Horarios, disponibilidad y reservas usan datos de ejemplo y viven en cada dispositivo.
- Edificio 4 y Talleres aún no tienen coordenadas confirmadas. Solo el Edificio 1 tiene planos.
- Algunos cuartos de los croquis rotulados solo como "Salón" u "Oficinas" no están enlazados a un lugar.
- La navegación es en línea recta, no por andadores.
