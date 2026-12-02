<template>
  <ion-page>
    <ion-content class="surface-muted">
      <form class="screen auth" novalidate @submit.prevent="emit('submit')">
        <h1 class="t-title">{{ title }}</h1>
        <div class="auth__brand">
          <BrandLogo :size="96" />
          <p class="auth__name">Anáhuac Navegación</p>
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
import BrandLogo from '@/components/ui/BrandLogo.vue';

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

.auth__name {
  font: var(--type-h6);
  color: var(--color-action-primary);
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
