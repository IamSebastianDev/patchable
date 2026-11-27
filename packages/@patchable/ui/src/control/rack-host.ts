import { derived } from '@grainular/grains';
import type { Patching } from '../cable/create-patching.js';
import { cableState } from '../jack/cable-state.js';
import { patchable } from '../jack/patchable.directive.js';
import { brightness } from '../led/brightness.js';
import type { RackModule } from '../panel/rack-module.js';
import type { ControlHost } from './control-host.js';

type Options = {
  readonly module: RackModule;
  readonly patching: Patching;
};

/**
 * A panel in a rack: knobs turn the rack's values, LEDs follow its levels and
 * jacks take cables.
 */
export const rackHost = ({ module, patching }: Options): ControlHost => ({
  module: module.id,
  value: (control) => module.values[control.id()]!,
  glow: ({ id, behaviour, threshold }) =>
    derived(module.levels[id()]!, (level) =>
      brightness({ level, behaviour: behaviour(), threshold: threshold() }),
    ),
  jack: (control) => {
    const plug = { module: module.id, jack: control.id() };

    return { state: cableState({ patching, plug }), behaviour: patchable({ patching, plug }) };
  },
});
