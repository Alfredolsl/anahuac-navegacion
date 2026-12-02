<template>
  <svg
    class="brand-logo"
    :width="size"
    :height="size"
    viewBox="0 0 512 512"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <rect width="512" height="512" rx="112" class="brand-logo__tile" />
    <path
      class="brand-logo__pin"
      d="M256 88c-80 0-144 62-144 140 0 106 144 204 144 204s144-98 144-204c0-78-64-140-144-140z"
    />
    <path class="brand-logo__tile" d="M180 280v-70l76-50 76 50v70z" />
    <rect class="brand-logo__door" x="236" y="232" width="40" height="48" rx="4" />
  </svg>
</template>

<script setup lang="ts">
// Isotipo de Anáhuac Navegación: un pin con un edificio, en púrpura de marca con la puerta naranja.
// La misma geometría vive en public/logo.svg (favicon e íconos de la app instalable).
withDefaults(defineProps<{ size?: number; label?: string }>(), { size: 96, label: '' });
</script>

<style scoped>
.brand-logo {
  display: block;
  flex: none;
}

.brand-logo__tile {
  fill: var(--palette-primary);
}

.brand-logo__pin {
  fill: var(--neutral-0);
}

.brand-logo__door {
  fill: var(--palette-secondary);
}
</style>
