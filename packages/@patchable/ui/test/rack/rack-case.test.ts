import { combined, derived, grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import { expect, test, vi } from 'vitest';
import type { Cable, CaseSize, CaseStyle, Color, ProbeReading, ScrewHead } from '@patchable/spec';
import '../../src/theme/theme.css';
import { RackCase } from '../../src/rack/rack-case.component.js';
import { createModules } from '../fixtures/modules.js';

test('shows the case alone, with nothing printed that is not on it', async () => {
  const host = document.createElement('div');
  document.body.replaceChildren(host);
  const modules = grain(createModules());
  const powered = grain(false);
  mount(
    () =>
      RackCase({
        modules,
        cables: grain<readonly Cable[]>([
          { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } },
        ]),
        size: grain<CaseSize>({ hp: 30, rows: 1 }),
        screws: grain<ScrewHead>('slit'),
        caseStyle: grain<CaseStyle>('minimal'),
        cableColor: grain<Color>('rust'),
        cableOpacity: grain(1),
        power: derived(combined([powered]), ([on]) => ({
          psu: { powered: on, tripped: false, load: 60, brownout: 0 },
        })),
        wired: grain({ psu: ['vco', 'out'] }),
        reading: grain<ProbeReading | undefined>(undefined),
        onPlug: () => {},
        onUnplug: () => {},
        onProbe: () => {},
        onPower: () => powered.set(true),
      }),
    { to: host },
  );

  await vi.waitUntil(() => host.querySelectorAll('[data-slot]').length === modules().length);

  expect(
    host.querySelector('[data-part="reset-view"], .case-side, [data-part="settings"]'),
  ).toBeNull();
  expect(host.querySelector('[data-part="stage"]')!.textContent).not.toContain('>');
});
