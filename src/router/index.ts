import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import { entryGuard } from '@/router/guards';
import TabsLayout from '@/views/tabs/TabsLayout.vue';

const PendingScreen = () => import('@/views/stubs/PendingScreen.vue');

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/tabs/mapa' },

  // Flujo de entrada
  { path: '/onboarding', component: () => import('@/views/entry/OnboardingPage.vue'), meta: { step: 'onboarding' } },
  { path: '/login', component: () => import('@/views/entry/LoginPage.vue'), meta: { step: 'auth' } },
  { path: '/registro', component: () => import('@/views/entry/RegisterPage.vue'), meta: { step: 'auth' } },
  {
    path: '/permiso-ubicacion',
    component: () => import('@/views/entry/LocationPermissionPage.vue'),
    meta: { step: 'permission' },
  },
  {
    path: '/permiso-denegado',
    component: () => import('@/views/entry/LocationDeniedPage.vue'),
    meta: { step: 'permission' },
  },

  // Pestañas
  {
    path: '/tabs/',
    component: TabsLayout,
    children: [
      { path: '', redirect: '/tabs/mapa' },
      { path: 'mapa', component: () => import('@/views/tabs/MapPage.vue') },
      { path: 'disponibilidad', component: PendingScreen, meta: { title: 'Disponibilidad' } },
      { path: 'destacados', component: () => import('@/views/tabs/FeaturedPage.vue') },
      { path: 'ayuda', component: () => import('@/views/tabs/HelpPage.vue') },
      { path: 'perfil', component: () => import('@/views/tabs/ProfilePage.vue') },
    ],
  },

  // Abiertas desde Perfil: reutilizan pantallas del flujo de entrada sin alterar el progreso
  { path: '/repaso-onboarding', component: () => import('@/views/entry/OnboardingPage.vue') },
  { path: '/ubicacion/activar', component: () => import('@/views/entry/LocationPermissionPage.vue') },
  { path: '/ubicacion/denegado', component: () => import('@/views/entry/LocationDeniedPage.vue') },

  { path: '/buscar', component: () => import('@/views/search/SearchPage.vue') },

  // Pantalla completa, sin tab bar: se construyen en fases siguientes
  { path: '/lugar/:id', component: PendingScreen, meta: { title: 'Detalle de lugar' } },
  { path: '/cerca', component: PendingScreen, meta: { title: 'Cerca de mí' } },
  { path: '/navegacion', component: PendingScreen, meta: { title: 'Navegación activa' } },
  { path: '/alertas', component: PendingScreen, meta: { title: 'Alertas de clases' } },
  { path: '/edificios', component: PendingScreen, meta: { title: 'Edificios y pisos' } },
  { path: '/reportar', component: PendingScreen, meta: { title: 'Reportar un error' } },
];

if (import.meta.env.DEV) {
  routes.push({
    path: '/dev/componentes',
    component: () => import('@/views/dev/ComponentGallery.vue'),
    meta: { public: true },
  });
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(entryGuard);

export default router;
