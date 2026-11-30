import { combined, derived, grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import { expect, test, vi } from 'vitest';
import type { Cable, CaseStyle } from '@patchable/spec';
import '../../src/theme/theme.css';
import { RackCase } from '../../src/rack/rack-case.component.js';
import { createModules } from '../fixtures/modules.js';
import { stillRack } from '../fixtures/still-rack.js';

test('shows the case alone, with nothing printed that is not on it', async () => {
  const host = document.createElement('div');
  document.body.replaceChildren(host);
  const modules = grain(createModules());
  const powered = grain(false);
  mount(
    () =>
      RackCase({
        rack: stillRack({
          modules,
          cables: grain<readonly Cable[]>([
            { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } },
          ]),
          caseStyle: grain<CaseStyle>('minimal'),
          power: derived(combined([powered]), ([on]) => ({
            psu: { powered: on, tripped: false, load: 60, brownout: 0 },
          })),
          wired: grain({ psu: ['vco', 'out'] }),
          togglePower: () => powered.set(true),
        }),
      }),
    { to: host },
  );

  await vi.waitUntil(() => host.querySelectorAll('[data-slot]').length === modules().length);

  expect(
    host.querySelector('[data-part="reset-view"], .case-side, [data-part="settings"]'),
  ).toBeNull();
  expect(host.querySelector('[data-part="stage"]')!.textContent).not.toContain('>');
});
