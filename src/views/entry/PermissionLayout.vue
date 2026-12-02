<template>
  <ion-page>
    <ion-content class="surface-muted">
      <div class="screen permission">
        <div class="permission__main">
          <div class="permission__art" aria-hidden="true"><AppIcon name="map-pin" :size="88" /></div>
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

import AppIcon from '@/components/ui/AppIcon.vue';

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
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-on-action-primary);
  background: var(--color-action-primary);
  border: 12px solid var(--palette-purple-100);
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
