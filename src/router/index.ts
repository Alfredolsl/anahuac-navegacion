import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import { entryGuard } from '@/router/guards';
import TabsLayout from '@/views/tabs/TabsLayout.vue';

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
      { path: 'disponibilidad', component: () => import('@/views/tabs/AvailabilityPage.vue') },
      { path: 'destacados', component: () => import('@/views/tabs/FeaturedPage.vue') },
      { path: 'ayuda', component: () => import('@/views/tabs/HelpPage.vue') },
      // El perfil ahora es un menú lateral (botón de hamburguesa del mapa); la ruta vieja lleva al mapa.
      { path: 'perfil', redirect: '/tabs/mapa' },
    ],
  },

  // Abiertas desde Perfil: reutilizan pantallas del flujo de entrada sin alterar el progreso
  { path: '/repaso-onboarding', component: () => import('@/views/entry/OnboardingPage.vue') },
  { path: '/ubicacion/activar', component: () => import('@/views/entry/LocationPermissionPage.vue') },
  { path: '/ubicacion/denegado', component: () => import('@/views/entry/LocationDeniedPage.vue') },

  { path: '/buscar', component: () => import('@/views/search/SearchPage.vue') },

  { path: '/lugar/:id', component: () => import('@/views/place/PlaceDetailPage.vue') },

  // Pantalla completa, sin tab bar
  { path: '/cerca', component: () => import('@/views/place/NearbyPage.vue') },
  { path: '/navegacion', component: () => import('@/views/navigation/NavigationPage.vue') },
  { path: '/llegada', component: () => import('@/views/navigation/ArrivalPage.vue') },
  { path: '/alertas', component: () => import('@/views/alerts/AlertsPage.vue') },
  { path: '/edificios', component: () => import('@/views/place/BuildingsPage.vue') },
  { path: '/edificios/:id', component: () => import('@/views/place/BuildingPage.vue') },
  { path: '/reservar/confirmada', component: () => import('@/views/reservation/BookingConfirmedPage.vue') },
  { path: '/reservar/:id', component: () => import('@/views/reservation/BookingPage.vue') },
  { path: '/reservas', component: () => import('@/views/reservation/MyReservationsPage.vue') },
  { path: '/reportar', component: () => import('@/views/report/ReportPage.vue') },
  { path: '/reportar/enviado', component: () => import('@/views/report/ReportSentPage.vue') },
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
