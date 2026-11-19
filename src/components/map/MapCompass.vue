<template>
  <button class="compass" type="button" aria-label="Brújula: el norte está arriba. Volver a la vista del campus">
    <svg class="compass__needle" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <polygon class="compass__north" points="12,2 6.5,12 17.5,12" />
      <polygon class="compass__south" points="12,22 6.5,12 17.5,12" />
    </svg>
  </button>
</template>

<script setup lang="ts">
// Brújula del mapa: el mapa siempre tiene el norte arriba; tocarla regresa a la vista del campus.
</script>

<style scoped>
.compass {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--size-control);
  height: var(--size-control);
  padding: 0;
  cursor: pointer;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-pill);
}

.compass:active {
  background: var(--color-surface-subtle);
}

.compass__needle {
  width: 32px;
  height: 32px;
}

.compass__north {
  fill: var(--color-compass-north);
}

.compass__south {
  fill: var(--color-compass-south);
}
</style>
