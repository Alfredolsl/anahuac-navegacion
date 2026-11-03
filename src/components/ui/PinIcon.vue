<template>
  <span class="pin-icon" :class="`pin-icon--${size}`" aria-hidden="true"></span>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ size?: 'sm' | 'md' }>(), { size: 'md' });
</script>

<style scoped>
/* La máscara deja que el color venga del token en lugar de estar fijo en el SVG. */
.pin-icon {
  display: block;
  flex: none;
  background: var(--color-accent);
  -webkit-mask: url('@/assets/icons/pin.svg') center / contain no-repeat;
  mask: url('@/assets/icons/pin.svg') center / contain no-repeat;
}

.pin-icon--sm {
  width: 15px;
  height: 20px;
}

.pin-icon--md {
  width: 24px;
  height: 32px;
}
</style>
