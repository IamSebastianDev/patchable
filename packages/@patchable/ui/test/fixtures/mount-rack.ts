import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import type { Cable, ScrewHead } from '@patchable/spec';
import '../../src/theme/theme.css';
import { Rack } from '../../src/rack/rack.component.js';
import { createModules } from './modules.js';

/** Mounts a rack into the page and gives tests handles on what they look at. */
export const mountRack = () => {
  const modules = createModules();
  const powered = grain(false);
  const screws = grain<ScrewHead>('slit');
  const cables = grain<readonly Cable[]>([
    { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } },
  ]);
  const presses: true[] = [];

  const host = document.createElement('div');
  document.body.replaceChildren(host);

  mount(
    () =>
      Rack({
        modules,
        cables,
        powered,
        screws,
        onScrews: (head) => screws.set(head),
        onPower: () => void presses.push(true),
        onPlug: (cable) =>
          cables.update((current) => [
            ...current.filter(({ to }) => to.jack !== cable.to.jack),
            cable,
          ]),
        onUnplug: (input) =>
          cables.update((current) => current.filter(({ to }) => to.jack !== input.jack)),
      }),
    { to: host },
  );

  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => [...host.querySelectorAll(selector)];

  return {
    find,
    all,
    powered,
    screws,
    presses,
    cables,
    tune: modules[0]!.values.tune!,
    dial: () => find('[data-module="vco"] [data-part="knob-dial"]'),
    jack: (module: string, jack: string) => find(`[data-module="${module}"][data-jack="${jack}"]`),
  };
};
