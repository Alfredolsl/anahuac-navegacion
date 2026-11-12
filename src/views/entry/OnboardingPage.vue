<template>
  <ion-page>
    <ion-content class="surface-muted">
      <div class="screen onboarding">
        <div class="onboarding__skip">
          <button class="text-link" type="button" @click="finish">Omitir</button>
        </div>

        <div class="onboarding__main">
          <div class="onboarding__image">Mapa del campus</div>
          <div class="onboarding__copy">
            <h1 class="t-title">{{ current.title }}</h1>
            <p class="t-body">{{ current.description }}</p>
          </div>
        </div>

        <div class="onboarding__footer">
          <div class="onboarding__dots" role="img" :aria-label="`Paso ${stepIndex + 1} de ${ONBOARDING_STEPS.length}`">
            <span
              v-for="(_, index) in ONBOARDING_STEPS"
              :key="index"
              class="onboarding__dot"
              :class="{ 'onboarding__dot--active': index === stepIndex }"
            />
          </div>
          <AppButton @click="next">Siguiente</AppButton>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';

import AppButton from '@/components/ui/AppButton.vue';
import { ONBOARDING_STEPS } from '@/data/onboarding';
import { useSessionStore } from '@/stores/session';

const session = useSessionStore();
const ionRouter = useIonRouter();
const isReview = useRoute().meta.step !== 'onboarding';
const stepIndex = ref(0);
const current = computed(() => ONBOARDING_STEPS[stepIndex.value]);

async function finish(): Promise<void> {
  if (!isReview) {
    await session.completeOnboarding();
    ionRouter.replace('/login');
  } else if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.replace('/tabs/perfil');
  }
}

function next(): void {
  if (stepIndex.value < ONBOARDING_STEPS.length - 1) {
    stepIndex.value += 1;
  } else {
    void finish();
  }
}
</script>

<style scoped>
.onboarding {
  gap: var(--space-48);
}

.onboarding__skip {
  display: flex;
  justify-content: flex-end;
  font: var(--type-body-small);
}

.onboarding__main {
  display: flex;
  flex-direction: column;
  gap: var(--space-36);
}

.onboarding__image {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-height: 40dvh;
  aspect-ratio: 354 / 350;
  font: var(--type-title);
  color: var(--color-on-brand-large);
  background: var(--color-brand);
}

.onboarding__copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.onboarding__footer {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-16);
  align-items: center;
  justify-content: flex-end;
}

.onboarding__dots {
  display: flex;
  gap: var(--space-12);
  align-items: center;
}

.onboarding__dot {
  width: 8px;
  height: 8px;
  background: var(--color-border);
  border-radius: var(--radius-pill);
  transition: width 0.2s ease;
}

.onboarding__dot--active {
  width: 28px;
  background: var(--color-surface-selected);
}
</style>
