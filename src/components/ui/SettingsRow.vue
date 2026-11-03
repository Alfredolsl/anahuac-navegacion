<template>
  <button class="settings-row" type="button">
    <span class="settings-row__label"><slot /></span>
    <span class="settings-row__chevron" aria-hidden="true"></span>
  </button>
</template>

<style scoped>
.settings-row {
  display: flex;
  gap: var(--space-10);
  align-items: center;
  width: 100%;
  padding: var(--space-16) var(--space-12);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
  background: none;
  border: 0;
  border-bottom: 1px solid var(--color-border);
}

.settings-row:first-child {
  border-top: 1px solid var(--color-border);
}

.settings-row__label {
  flex: 1;
  font: var(--type-body-medium);
}

.settings-row__chevron {
  flex: none;
  width: 11px;
  height: 19px;
  /* El SVG ya aporta 50 % de opacidad; sobre texto principal da el gris del wireframe. */
  background: var(--color-text);
  -webkit-mask: url('@/assets/icons/chevron-right.svg') center / contain no-repeat;
  mask: url('@/assets/icons/chevron-right.svg') center / contain no-repeat;
}
</style>
