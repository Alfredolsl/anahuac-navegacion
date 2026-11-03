<template>
  <ion-page>
    <ion-content class="surface-muted">
      <form class="screen auth" novalidate @submit.prevent="emit('submit')">
        <h1 class="t-title">{{ title }}</h1>
        <div class="auth__brand">
          <div class="auth__logo" aria-hidden="true"></div>
          <p v-if="subtitle" class="t-caption">{{ subtitle }}</p>
        </div>
        <div class="auth__fields">
          <slot />
        </div>
        <div class="auth__actions">
          <AppButton type="submit">{{ submitLabel }}</AppButton>
          <p class="t-caption auth__switch"><slot name="switch" /></p>
        </div>
      </form>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';

import AppButton from '@/components/ui/AppButton.vue';

defineProps<{ title: string; subtitle?: string; submitLabel: string }>();
const emit = defineEmits<{ submit: [] }>();
</script>

<style scoped>
.auth {
  gap: var(--space-36);
}

.auth__brand {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
  align-items: center;
}

.auth__logo {
  width: 96px;
  height: 96px;
  background: var(--color-surface-placeholder);
  border: 1px solid var(--color-border-strong);
}

.auth__fields {
  display: flex;
  flex-direction: column;
  gap: var(--space-24);
}

.auth__actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-10);
}

.auth__switch {
  text-align: center;
}
</style>
