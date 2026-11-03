<template>
  <button class="search-trigger" type="button">
    <span v-if="withIcon" class="search-trigger__icon" aria-hidden="true"></span>
    ¿A dónde quieres ir?
  </button>
</template>

<script setup lang="ts">
defineProps<{ withIcon?: boolean }>();
</script>

<style scoped>
.search-trigger {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  width: 100%;
  padding: var(--space-16) var(--space-12);
  font: var(--type-body-small);
  color: var(--color-text-muted);
  text-align: left;
  cursor: pointer;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
}

.search-trigger__icon {
  flex: none;
  width: 16px;
  height: 16px;
  background: var(--color-text-secondary);
  -webkit-mask: url('@/assets/icons/search.svg') center / contain no-repeat;
  mask: url('@/assets/icons/search.svg') center / contain no-repeat;
}
</style>
