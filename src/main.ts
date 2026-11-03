import { IonicVue } from '@ionic/vue';
import { createPinia } from 'pinia';
import { createApp } from 'vue';

import App from './App.vue';
import router from './router';

/* CSS requerido por Ionic */
import '@ionic/vue/css/core.css';
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';

/* Fuentes de Google Fonts empaquetadas localmente, para que funcionen sin conexión */
import '@fontsource/zilla-slab/600.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';

/* Tema de la app */
import './theme/tokens.css';
import './theme/ionic-overrides.css';
import './theme/global.css';

/* El modo "md" evita que el diseño cambie entre iOS y Android. */
const app = createApp(App).use(IonicVue, { mode: 'md' }).use(createPinia()).use(router);

router.isReady().then(() => {
  app.mount('#app');
});
