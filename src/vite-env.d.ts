/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Plantilla de mosaicos del mapa, p. ej. https://tile.openstreetmap.org/{z}/{x}/{y}.png */
  readonly VITE_MAP_TILE_URL?: string;
  /** Atribución del proveedor de mosaicos (HTML). */
  readonly VITE_MAP_TILE_ATTRIBUTION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
