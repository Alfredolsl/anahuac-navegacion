<template>
  <ion-page>
    <ion-content>
      <div class="help-page">
        <TabHeader title="Ayuda y soporte" subtitle="Resolvemos tus dudas sobre la app." />

        <div class="help">
          <section class="help__faq">
            <h2 class="help__subtitle">Preguntas frecuentes</h2>
            <div class="help__faq-list">
              <FaqItem
                v-for="entry in FAQ_ENTRIES"
                :key="entry.question"
                :question="entry.question"
                :answer="entry.answer"
              />
            </div>
          </section>

          <AppButton variant="secondary" @click="ionRouter.push('/repaso-onboarding')">Ver tutorial de nuevo</AppButton>

          <section class="help__contact">
            <div class="help__contact-copy">
              <h2 class="help__subtitle">¿Necesitas más ayuda?</h2>
              <p class="t-caption">Habla con nuestro equipo de soporte</p>
            </div>
            <div class="help__channels">
              <AppButton
                v-for="channel in SUPPORT_CHANNELS"
                :key="channel.label"
                variant="secondary"
                size="sm"
                @click="contact(channel)"
              >
                {{ channel.label }}
              </AppButton>
            </div>
          </section>

          <SearchTrigger class="help__search" with-icon @click="ionRouter.push('/buscar')" />
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, toastController, useIonRouter } from '@ionic/vue';

import AppButton from '@/components/ui/AppButton.vue';
import FaqItem from '@/components/ui/FaqItem.vue';
import SearchTrigger from '@/components/ui/SearchTrigger.vue';
import TabHeader from '@/components/ui/TabHeader.vue';
import { FAQ_ENTRIES, SUPPORT_CHANNELS, type SupportChannel } from '@/data/support';

const ionRouter = useIonRouter();

async function contact(channel: SupportChannel): Promise<void> {
  if (channel.href) {
    window.location.href = channel.href;
    return;
  }
  const toast = await toastController.create({
    message: `${channel.label}: este canal aún no está disponible.`,
    duration: 2500,
    position: 'top',
  });
  await toast.present();
}
</script>

<style scoped>
.help-page {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

.help {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-32);
  padding: var(--space-24) var(--screen-gutter) calc(var(--space-24) + var(--safe-bottom));
}

.help__faq {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.help__faq-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.help__subtitle {
  margin: 0;
  font: var(--type-h6);
  color: var(--color-text);
}

.help__contact {
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
}

.help__contact-copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.help__channels {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-10);
}

.help__search {
  margin-top: auto;
}
</style>
