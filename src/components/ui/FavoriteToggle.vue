<template>
  <button
    class="favorite-toggle"
    type="button"
    :aria-pressed="active"
    :aria-label="active ? `Quitar ${placeName} de destacados` : `Agregar ${placeName} a destacados`"
  >
    <span class="favorite-toggle__star" :class="{ 'favorite-toggle__star--active': active }" aria-hidden="true"></span>
  </button>
</template>

<script setup lang="ts">
defineProps<{ placeName: string; active: boolean }>();
</script>

<style scoped>
.favorite-toggle {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  cursor: pointer;
  background: none;
  border: 0;
}

.favorite-toggle__star {
  display: block;
  width: 24px;
  height: 24px;
  background: var(--color-favorite);
  -webkit-mask: url('@/assets/icons/star-outline.svg') center / contain no-repeat;
  mask: url('@/assets/icons/star-outline.svg') center / contain no-repeat;
}

.favorite-toggle__star--active {
  -webkit-mask-image: url('@/assets/icons/star.svg');
  mask-image: url('@/assets/icons/star.svg');
}
</style>
