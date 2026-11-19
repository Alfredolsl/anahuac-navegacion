<template>
  <ion-page>
    <ion-content>
      <!-- Wireframe RF-21 "Reportar un error". -->
      <form class="screen report" novalidate @submit.prevent="submit">
        <div class="report__header">
          <button class="report__back" type="button" aria-label="Regresar" @click="goBack">
            <AppIcon name="chevron-left" />
          </button>
          <h1 class="t-title">Reportar un error</h1>
        </div>

        <p class="t-body">Cuéntanos qué ocurrió para poder corregirlo.</p>

        <p v-if="place" class="report__context">
          <AppIcon name="map-pin" :size="16" />
          Sobre: {{ place.name }} · {{ describePlaceLocation(place) }}
        </p>

        <AppSelect
          v-model="type"
          label="Tipo de error"
          placeholder="Selecciona una opción"
          :options="REPORT_TYPES.map((value) => ({ value, label: value }))"
        />

        <AppTextField
          v-model="description"
          label="Descripción"
          multiline
          :maxlength="1000"
          placeholder="Describe el problema con el mayor detalle posible…"
          helper="Incluye la ubicación y qué ocurrió."
        />

        <div class="report__attachment">
          <label class="report__drop" :class="{ 'report__drop--filled': attachment }">
            <AppIcon name="paperclip" />
            <span class="report__drop-text">
              <span class="report__drop-title">{{ attachment ? attachment.name : 'Adjuntar evidencia' }}</span>
              <span class="report__drop-hint">{{
                attachment ? formatSize(attachment.size) : 'Opcional (JPG o PNG)'
              }}</span>
            </span>
            <input ref="fileInput" class="report__file" type="file" accept="image/jpeg,image/png" @change="pickFile" />
          </label>
          <button v-if="attachment" class="text-link report__remove" type="button" @click="removeFile">
            Quitar adjunto
          </button>
          <p v-if="attachmentError" class="report__error" role="alert">{{ attachmentError }}</p>
        </div>

        <div class="report__actions">
          <AppButton type="submit" :disabled="!canSubmit || sending">
            {{ sending ? 'Enviando…' : 'Enviar reporte' }}
          </AppButton>
          <p v-if="!canSubmit" class="t-caption report__hint">
            Completa el tipo de error y la descripción para continuar
          </p>
        </div>
      </form>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';

import AppButton from '@/components/ui/AppButton.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import AppSelect from '@/components/ui/AppSelect.vue';
import AppTextField from '@/components/ui/AppTextField.vue';
import { describePlaceLocation } from '@/services/places.service';
import {
  REPORT_TYPES,
  submitReport,
  validateAttachment,
  type ReportAttachment,
  type ReportType,
} from '@/services/report.service';
import { useSavedPlacesStore } from '@/stores/savedPlaces';

const saved = useSavedPlacesStore();
const ionRouter = useIonRouter();
const route = useRoute();

// Contexto opcional: /reportar?lugar=salon-132&tipo=Ruta o indicaciones incorrectas (desde "Llegada").
const placeId = typeof route.query.lugar === 'string' ? route.query.lugar : null;
const requestedType = typeof route.query.tipo === 'string' ? route.query.tipo : '';

const type = ref<string>((REPORT_TYPES as readonly string[]).includes(requestedType) ? requestedType : '');
const description = ref('');
const attachment = ref<ReportAttachment | null>(null);
const attachmentError = ref('');
const sending = ref(false);
const fileInput = ref<HTMLInputElement>();

const place = computed(() => (placeId ? saved.places.find(({ id }) => id === placeId) : undefined));
const canSubmit = computed(() => type.value !== '' && description.value.trim().length > 0);

function formatSize(bytes: number): string {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function pickFile(event: Event): void {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  attachmentError.value = validateAttachment(file);
  attachment.value = attachmentError.value ? null : { name: file.name, type: file.type, size: file.size };
  if (attachmentError.value && fileInput.value) fileInput.value.value = '';
}

function removeFile(): void {
  attachment.value = null;
  attachmentError.value = '';
  if (fileInput.value) fileInput.value.value = '';
}

async function submit(): Promise<void> {
  if (!canSubmit.value || sending.value) return;
  sending.value = true;
  try {
    const report = await submitReport({
      type: type.value as ReportType,
      description: description.value,
      placeId: place.value?.id ?? null,
      attachment: attachment.value,
    });
    ionRouter.replace(`/reportar/enviado?folio=${report.folio}`);
  } finally {
    sending.value = false;
  }
}

function goBack(): void {
  if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.replace('/tabs/mapa');
  }
}

void saved.hydrate();
</script>

<style scoped>
.report {
  gap: var(--space-24);
}

.report__header {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  margin-left: calc(-1 * var(--space-12));
}

.report__back {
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

.report__back:active {
  background: var(--color-surface-subtle);
}

.report__context {
  display: flex;
  gap: var(--space-8);
  align-items: center;
  padding: var(--space-8) var(--space-12);
  margin: calc(-1 * var(--space-8)) 0 0;
  font: var(--type-caption-medium);
  color: var(--color-text);
  background: var(--color-surface-subtle);
  border-radius: var(--radius-control);
}

.report__context .app-icon {
  color: var(--color-accent);
}

.report__attachment {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

/* Patrón "Adjuntos / evidencia": caja punteada. */
.report__drop {
  position: relative;
  display: flex;
  gap: var(--space-12);
  align-items: center;
  min-height: 64px;
  padding: var(--space-12) var(--space-16);
  color: var(--color-text-secondary);
  cursor: pointer;
  background: var(--color-surface);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-control);
}

.report__drop:has(.report__file:focus-visible) {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.report__drop--filled {
  border-style: solid;
}

.report__drop-text {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.report__drop-title {
  overflow: hidden;
  font: var(--type-label);
  color: var(--color-text);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.report__drop-hint {
  font: var(--type-caption);
}

.report__file {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.report__remove {
  align-self: flex-start;
  font: var(--type-caption-medium);
}

.report__error {
  margin: 0;
  font: var(--type-caption);
  color: var(--color-status-error);
}

.report__actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.report__hint {
  text-align: center;
}
</style>
