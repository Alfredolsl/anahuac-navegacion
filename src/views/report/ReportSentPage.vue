<template>
  <ion-page>
    <ion-content>
      <!-- Wireframe RF-21 "Reporte enviado". -->
      <div class="screen sent">
        <div class="sent__main">
          <span class="sent__badge" aria-hidden="true">
            <AppIcon name="check" :size="64" />
          </span>
          <h1 class="t-title">Reporte enviado</h1>
          <p class="t-body sent__thanks">Gracias por ayudarnos a mejorar la navegación en el campus.</p>

          <div v-if="folio" class="sent__folio">
            <p class="sent__folio-label">Folio de seguimiento</p>
            <p class="sent__folio-value">#{{ folio }}</p>
          </div>
        </div>

        <AppButton @click="ionRouter.navigate('/tabs/mapa', 'root', 'replace')">Volver al mapa</AppButton>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';
import { useRoute } from 'vue-router';

import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';

const ionRouter = useIonRouter();
const rawFolio = useRoute().query.folio;
// Solo se muestra un folio con el formato esperado (UAC-0001).
const folio = typeof rawFolio === 'string' && /^UAC-\d{4,}$/.test(rawFolio) ? rawFolio : null;
</script>

<style scoped>
.sent {
  gap: var(--space-24);
}

.sent__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-12);
  align-items: center;
  justify-content: center;
  text-align: center;
}

.sent__badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 128px;
  height: 128px;
  margin-bottom: var(--space-12);
  color: var(--color-on-action-primary);
  background: var(--color-status-success);
  border-radius: var(--radius-pill);
}

.sent__thanks {
  max-width: 300px;
  color: var(--color-text-secondary);
}

.sent__folio {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  width: 100%;
  padding: var(--space-20) var(--space-16);
  margin-top: var(--space-16);
  background: var(--color-surface-subtle);
  border-radius: var(--radius-card);
}

.sent__folio-label {
  margin: 0;
  font: var(--type-body-small);
  color: var(--color-text);
}

/* Roboto con cifras tabulares: un folio se dicta o se copia, debe leerse sin ambigüedad. */
.sent__folio-value {
  margin: 0;
  font: var(--font-weight-medium) var(--font-size-h5) / 28px var(--font-family-body);
  font-variant-numeric: tabular-nums lining-nums;
  color: var(--color-text);
}
</style>
