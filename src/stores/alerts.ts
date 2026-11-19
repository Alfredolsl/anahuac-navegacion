import { Preferences } from '@capacitor/preferences';
import { defineStore } from 'pinia';
import { ref } from 'vue';

import { ALERT_LEAD_OPTIONS } from '@/services/class-alerts.service';

const STORAGE_KEY = 'anahuac.alerts';
const DEFAULT_LEAD = 15;

/** Preferencias de "Alertas de clases": si están activas y con cuántos minutos de anticipación. */
export const useAlertsStore = defineStore('alerts', () => {
  const enabled = ref(true);
  const leadMinutes = ref<number>(DEFAULT_LEAD);
  let hydration: Promise<void> | null = null;

  async function read(): Promise<void> {
    const { value } = await Preferences.get({ key: STORAGE_KEY });
    if (!value) return;
    try {
      const saved = JSON.parse(value);
      if (typeof saved.enabled === 'boolean') enabled.value = saved.enabled;
      if ((ALERT_LEAD_OPTIONS as readonly number[]).includes(saved.leadMinutes)) leadMinutes.value = saved.leadMinutes;
    } catch {
      await Preferences.remove({ key: STORAGE_KEY });
    }
  }

  function hydrate(): Promise<void> {
    hydration ??= read();
    return hydration;
  }

  function persist(): Promise<void> {
    return Preferences.set({
      key: STORAGE_KEY,
      value: JSON.stringify({ enabled: enabled.value, leadMinutes: leadMinutes.value }),
    });
  }

  async function setEnabled(next: boolean): Promise<void> {
    await hydrate();
    enabled.value = next;
    await persist();
  }

  async function setLeadMinutes(next: number): Promise<void> {
    await hydrate();
    leadMinutes.value = next;
    await persist();
  }

  return { enabled, leadMinutes, hydrate, setEnabled, setLeadMinutes };
});
