<template>
  <ion-page>
    <ion-content>
      <div class="screen buildings">
        <div class="buildings__header">
          <button class="buildings__back" type="button" aria-label="Regresar" @click="goBack">
            <AppIcon name="chevron-left" />
          </button>
          <h1 class="t-title">Edificios y pisos</h1>
        </div>

        <nav class="buildings__menu" aria-label="Edificios">
          <SettingsRow
            v-for="building in BUILDINGS"
            :key="building.id"
            icon="building"
            @click="ionRouter.push(`/edificios/${building.id}`)"
          >
            {{ building.name }}
          </SettingsRow>
        </nav>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';

import AppIcon from '@/components/ui/AppIcon.vue';
import SettingsRow from '@/components/ui/SettingsRow.vue';
import { BUILDINGS } from '@/data/buildings.mock';

const ionRouter = useIonRouter();

function goBack(): void {
  if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.replace('/tabs/mapa');
  }
}
</script>

<style scoped>
.buildings {
  gap: var(--space-24);
}

.buildings__header {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  margin-left: calc(-1 * var(--space-12));
}

.buildings__back {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--size-control);
  height: var(--size-control);
  padding: 0;
  color: var(--color-text);
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: var(--radius-pill);
}

.buildings__back:active {
  background: var(--color-surface-subtle);
}

.buildings__menu {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}
</style>
