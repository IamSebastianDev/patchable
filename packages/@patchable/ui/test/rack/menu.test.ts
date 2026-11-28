import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import type { View } from '@patchable/spec';
import { expect, test, vi } from 'vitest';
import { Display } from '../../src/display/display.component.js';
import '../../src/theme/theme.css';

const menu = (value: string): View => ({
  kind: 'menu',
  items: [
    {
      id: 'device',
      label: 'In',
      value,
      options: [
        { value: 'all', label: 'All' },
        { value: 'Keystep', label: 'Keystep' },
      ],
    },
  ],
});

test('draws a menu to pick from, and says what is picked', async () => {
  const host = document.createElement('div');
  document.body.replaceChildren(host);
  const view = grain<View | undefined>(menu('all'));
  const onChoose = vi.fn<(item: string, value: string) => void>();
  mount(
    () =>
      Display({
        view,
        onChoose,
        style: grain(''),
        size: grain(100),
        height: grain(40),
        look: grain(undefined),
      }),
    { to: host },
  );
  const select = () => host.querySelector<HTMLSelectElement>('[data-menu="device"]');
  await expect.poll(() => select()?.value).toBe('all');

  select()!.value = 'Keystep';
  select()!.dispatchEvent(new Event('change'));
  expect(onChoose).toHaveBeenCalledWith('device', 'Keystep');

  const before = select();
  view.set(menu('Keystep'));
  await expect.poll(() => select()?.value).toBe('Keystep');
  // The same list, not a new one, so that an open one stays open.
  expect(select()).toBe(before);
});
