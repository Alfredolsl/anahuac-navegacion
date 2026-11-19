<template>
  <ion-app>
    <ProfileMenu />
    <ion-router-outlet id="main-content" />
  </ion-app>
</template>

<script setup lang="ts">
import { IonApp, IonRouterOutlet } from '@ionic/vue';

import ProfileMenu from '@/components/profile/ProfileMenu.vue';
</script>
