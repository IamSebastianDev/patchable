import { combined, derived, grain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';
import { sampleView } from '../display/sample-view.js';
import type { ControlHost } from './control-host.js';
import { switchThrow } from './switch-throw.js';

/** Does nothing, but is a directive, which is all an element's tag can hold. */
const inert = createDirective(() => undefined);

/**
 * A panel being designed: knobs turn their own default, LEDs show lit so that
 * their colour can be judged, and with nothing to patch to, jacks do nothing.
 */
export const designHost: ControlHost = {
  module: 'draft',
  value: (control) => control.default,
  glow: () => grain(1),
  // Switches stand at their default, and meters read part full.
  toggle: ({ options, default: initial }) => ({
    throwAt: derived(combined([options, initial]), ([all, chosen]) =>
      switchThrow(Math.max(0, all.indexOf(chosen ?? '')), all.length),
    ),
    onPress: () => undefined,
    select: () => undefined,
  }),
  push: ({ default: initial }) => ({
    down: derived(initial, (on) => Boolean(on)),
    onDown: () => undefined,
    onUp: () => undefined,
  }),
  // Who knows the wiring of the panel says better.
  view: () => grain(sampleView('switch')),
  meter: () => ({ level: grain(0.6), text: grain(''), state: grain('ok') }),
  jack: () => ({ state: grain('idle'), patched: grain(false), behaviour: inert }),
};
