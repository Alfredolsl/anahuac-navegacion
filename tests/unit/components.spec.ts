import { mount } from '@vue/test-utils';
import { describe, expect, test } from 'vitest';

import AppButton from '@/components/ui/AppButton.vue';
import AppTextField from '@/components/ui/AppTextField.vue';
import FilterChip from '@/components/ui/FilterChip.vue';
import PlaceRow from '@/components/ui/PlaceRow.vue';

describe('componentes', () => {
  test('AppButton no envía formularios por defecto y aplica la variante', () => {
    const button = mount(AppButton, { props: { variant: 'secondary' } });
    expect(button.attributes('type')).toBe('button');
    expect(button.classes()).toContain('app-button--secondary');
  });

  test('AppTextField asocia la etiqueta y expone el error sobre la ayuda', async () => {
    const field = mount(AppTextField, { props: { label: 'Correo', helper: 'Ayuda', error: 'Inválido' } });
    const input = field.get('input');
    expect(field.get('label').attributes('for')).toBe(input.attributes('id'));
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(field.text()).toContain('Inválido');
    expect(field.text()).not.toContain('Ayuda');
  });

  test('FilterChip comunica su estado', () => {
    expect(mount(FilterChip, { props: { selected: true } }).attributes('aria-pressed')).toBe('true');
  });

  test('PlaceRow muestra la distancia solo si existe', () => {
    expect(mount(PlaceRow, { props: { name: 'A', detail: 'B', distanceMeters: 80 } }).text()).toContain('80 m');
    expect(mount(PlaceRow, { props: { name: 'A', detail: 'B' } }).text()).not.toContain(' m');
  });
});
