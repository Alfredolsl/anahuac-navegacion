<template>
  <ion-page>
    <ion-content class="surface-muted">
      <div class="screen search">
        <div class="search__box">
          <button class="search__back" type="button" aria-label="Regresar" @click="goBack">
            <AppIcon name="chevron-left" />
          </button>
          <input
            v-model="query"
            class="search__input"
            type="search"
            enterkeyhint="search"
            placeholder="¿A dónde quieres ir?"
            aria-label="¿A dónde quieres ir?"
          />
        </div>

        <section v-if="saved.ready">
          <h1 class="t-caption">{{ isSearching ? 'Resultados' : 'Búsquedas recientes' }}</h1>

          <p v-if="visiblePlaces.length === 0" class="t-body search__empty">
            {{ isSearching ? 'No encontramos lugares con ese nombre.' : 'Aún no tienes búsquedas recientes.' }}
          </p>

          <PlaceRow
            v-for="place in visiblePlaces"
            :key="place.id"
            :name="place.name"
            :detail="isSearching ? describePlaceLocation(place) : describePlaceBuilding(place)"
            @select="openPlace(place.id)"
          >
            <template v-if="!isSearching" #icon>
              <AppIcon class="search__recent-icon" name="clock" />
            </template>
            <template #actions>
              <FavoriteToggle
                :place-name="place.name"
                :active="saved.isFeatured(place.id)"
                @click="saved.toggleFeatured(place.id)"
              />
            </template>
          </PlaceRow>
        </section>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';

import AppIcon from '@/components/ui/AppIcon.vue';
import FavoriteToggle from '@/components/ui/FavoriteToggle.vue';
import PlaceRow from '@/components/ui/PlaceRow.vue';
import { describePlaceBuilding, describePlaceLocation, filterPlaces } from '@/services/places.service';
import { useSavedPlacesStore } from '@/stores/savedPlaces';

const saved = useSavedPlacesStore();
const ionRouter = useIonRouter();
const query = ref('');

const isSearching = computed(() => query.value.trim().length > 0);
const visiblePlaces = computed(() => (isSearching.value ? filterPlaces(saved.places, query.value) : saved.recents));

void saved.hydrate();

function goBack(): void {
  if (ionRouter.canGoBack()) {
    ionRouter.back();
  } else {
    ionRouter.replace('/tabs/mapa');
  }
}

function openPlace(id: string): void {
  void saved.addRecent(id);
  ionRouter.push(`/lugar/${id}`);
}
</script>

<style scoped>
.search {
  gap: var(--space-24);
}

.search__box {
  display: flex;
  align-items: center;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-control);
}

.search__box:has(.search__input:focus-visible) {
  border-color: var(--color-focus);
  outline: 1px solid var(--color-focus);
}

.search__back {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  padding: 0;
  color: var(--color-text);
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: var(--radius-control);
}

.search__input {
  flex: 1;
  min-width: 0;
  padding: var(--space-16) var(--space-12) var(--space-16) 0;
  font: var(--type-body-small);
  color: var(--color-text);
  background: none;
  border: 0;
  outline: none;
}

.search__input::placeholder {
  color: var(--color-text-placeholder);
  opacity: 1;
}

.search__empty {
  padding: var(--space-24) var(--space-8);
}

.search__recent-icon {
  color: var(--color-text-secondary);
}
</style>
