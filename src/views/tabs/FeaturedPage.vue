<template>
  <ion-page>
    <ion-content>
      <TabHeader title="Destacados" subtitle="Tus lugares favoritos, a un toque." />

      <section class="featured" aria-labelledby="featured-list">
        <div class="featured__header">
          <h2 id="featured-list" class="featured__heading">Lugares</h2>
          <p v-if="saved.ready" class="t-caption">{{ countLabel }}</p>
        </div>

        <template v-if="saved.ready">
          <p v-if="saved.featured.length === 0" class="t-body featured__empty">
            Aún no tienes destacados. Pulsa la estrella de un lugar en la búsqueda para agregarlo aquí.
          </p>

          <div v-else>
            <PlaceRow
              v-for="place in saved.featured"
              :key="place.id"
              :name="place.name"
              :detail="describePlaceLocation(place)"
              :show-icon="false"
              @select="ionRouter.push(`/lugar/${place.id}`)"
            >
              <template #actions>
                <FavoriteToggle :place-name="place.name" active @click="saved.toggleFeatured(place.id)" />
                <div class="featured__go">
                  <AppButton :aria-label="`Ir a ${place.name}`" @click="goTo(place.id)">Ir</AppButton>
                </div>
              </template>
            </PlaceRow>
          </div>
        </template>
      </section>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';
import { computed } from 'vue';

import AppButton from '@/components/ui/AppButton.vue';
import FavoriteToggle from '@/components/ui/FavoriteToggle.vue';
import PlaceRow from '@/components/ui/PlaceRow.vue';
import TabHeader from '@/components/ui/TabHeader.vue';
import { describePlaceLocation } from '@/services/places.service';
import { useSavedPlacesStore } from '@/stores/savedPlaces';

const saved = useSavedPlacesStore();
const ionRouter = useIonRouter();
const countLabel = computed(() => {
  const n = saved.featured.length;
  return n === 1 ? '1 guardado' : `${n} guardados`;
});

function goTo(id: string): void {
  ionRouter.push(`/navegacion?destino=${id}`);
}

void saved.hydrate();
</script>

<style scoped>
.featured {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding: var(--space-24) var(--screen-gutter) calc(var(--space-24) + var(--safe-bottom));
}

.featured__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.featured__heading {
  margin: 0;
  font: var(--type-h6);
  color: var(--color-text);
}

.featured__empty {
  padding: var(--space-24) 0;
  color: var(--color-text-secondary);
}

.featured__go {
  flex: none;
  width: 58px;
}
</style>
