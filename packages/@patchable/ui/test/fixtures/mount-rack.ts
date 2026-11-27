import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import '../../src/theme/theme.css';
import { Rack } from '../../src/rack/rack.component.js';
import { createModules } from './modules.js';

/** Mounts a rack into the page and gives tests handles on what they look at. */
export const mountRack = () => {
  const modules = createModules();
  const powered = grain(false);
  const presses: true[] = [];

  const host = document.createElement('div');
  document.body.replaceChildren(host);

  mount(
    () =>
      Rack({
        modules,
        cables: [{ from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } }],
        powered,
        onPower: () => void presses.push(true),
      }),
    { to: host },
  );

  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => [...host.querySelectorAll(selector)];

  return {
    find,
    all,
    powered,
    presses,
    tune: modules[0]!.values.tune!,
    dial: () => find('[data-module="vco"] [role="slider"]'),
  };
};
