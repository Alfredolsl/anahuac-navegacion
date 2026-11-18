<template>
  <ion-page>
    <ion-content>
      <div class="screen featured">
        <h1 class="t-title">Destacados</h1>

        <template v-if="saved.ready">
          <p v-if="saved.featured.length === 0" class="t-body">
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
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';

import AppButton from '@/components/ui/AppButton.vue';
import FavoriteToggle from '@/components/ui/FavoriteToggle.vue';
import PlaceRow from '@/components/ui/PlaceRow.vue';
import { describePlaceLocation } from '@/services/places.service';
import { useSavedPlacesStore } from '@/stores/savedPlaces';

const saved = useSavedPlacesStore();
const ionRouter = useIonRouter();

function goTo(id: string): void {
  ionRouter.push(`/navegacion?destino=${id}`);
}

void saved.hydrate();
</script>

<style scoped>
.featured {
  gap: var(--space-12);
}

.featured__go {
  flex: none;
  width: 58px;
}
</style>
