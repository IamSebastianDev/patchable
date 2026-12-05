import { mount } from '@grainular/nord';
import { createRack, openLiveAudio } from '@patchable/rack';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { createCaseFront } from '../../src/rack/create-case-front.js';
import '../../src/theme/theme.css';

test('changes a rack switch with a click and the native keyboard action', async () => {
  const spec: ModuleSpec = {
    id: 'Test:Slide',
    name: 'Slide',
    creator: 'Test',
    hp: 4,
    controls: [
      {
        kind: 'switch',
        id: 'mode',
        name: 'Mode',
        appearance: 'slide',
        x: 30,
        y: 80,
        options: ['attenuator', 'attenuverter'],
      },
    ],
    nodes: [],
    wires: [],
  };
  const rack = createRack({
    patch: { modules: [{ id: 'slide', spec }], cables: [] },
    openAudio: openLiveAudio,
  });
  const { front } = createCaseFront({ rack });
  const host = document.createElement('div');
  document.body.append(host);
  const dispose = mount(front, { to: host });
  try {
    const button = host.querySelector<HTMLButtonElement>('[data-part="slide"]')!;
    const value = rack.modules()[0]!.values['mode']!;
    expect(value()).toBe(0);
    await userEvent.click(button);
    expect(value()).toBe(1);
    await userEvent.keyboard(' ');
    expect(value()).toBe(0);
  } finally {
    dispose();
    host.remove();
  }
});
