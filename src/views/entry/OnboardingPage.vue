<template>
  <ion-page>
    <ion-content class="surface-muted">
      <div class="screen onboarding">
        <div class="onboarding__skip">
          <button class="text-link" type="button" @click="finish">Omitir</button>
        </div>

        <div class="onboarding__main">
          <div class="onboarding__image" aria-hidden="true">
            <span class="onboarding__badge"><AppIcon :name="current.icon" :size="72" /></span>
          </div>
          <div class="onboarding__copy">
            <h1 class="t-title">{{ current.title }}</h1>
            <p class="t-body">{{ current.description }}</p>
          </div>
        </div>

        <div class="onboarding__footer">
          <div class="onboarding__progress">
            <div class="onboarding__steps" aria-hidden="true">
              <span
                v-for="(_, index) in ONBOARDING_STEPS"
                :key="index"
                class="onboarding__step"
                :class="{ 'onboarding__step--active': index === stepIndex }"
              />
            </div>
            <p class="t-caption">Paso {{ stepIndex + 1 }} de {{ ONBOARDING_STEPS.length }}</p>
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
import AppIcon from '@/components/ui/AppIcon.vue';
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
    ionRouter.replace('/tabs/mapa');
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
  background: var(--color-action-primary);
  border-radius: var(--radius-card);
}

.onboarding__badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 160px;
  height: 160px;
  color: var(--color-action-primary);
  background: var(--color-surface);
  border: 10px solid var(--color-accent);
  border-radius: var(--radius-pill);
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
  gap: var(--space-24);
  justify-content: flex-end;
}

/* Indicador de cuatro pasos: segmentos iguales, el actual en púrpura. */
.onboarding__progress {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.onboarding__steps {
  display: flex;
  gap: var(--space-8);
}

.onboarding__step {
  flex: 1;
  height: 4px;
  background: var(--color-border-strong);
  border-radius: var(--radius-pill);
  transition: background-color 0.2s ease;
}

.onboarding__step--active {
  background: var(--color-action-primary);
}

@media (prefers-reduced-motion: reduce) {
  .onboarding__step {
    transition: none;
  }
}
</style>
