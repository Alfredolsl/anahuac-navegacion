<template>
  <ion-page>
    <ion-content class="surface-muted">
      <div class="screen permission">
        <div class="permission__main">
          <div class="permission__art" aria-hidden="true"></div>
          <div class="permission__copy">
            <h1 class="t-title">{{ title }}</h1>
            <p class="t-body"><slot name="description" /></p>
          </div>
        </div>
        <div class="permission__actions">
          <slot />
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';

defineProps<{ title: string }>();
</script>

<style scoped>
.permission__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-36);
  align-items: center;
  justify-content: center;
}

.permission__art {
  flex: none;
  width: 200px;
  height: 200px;
  background: var(--color-surface-placeholder);
  border-radius: var(--radius-pill);
}

.permission__copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
  text-align: center;
}

.permission__actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-10);
}
</style>
