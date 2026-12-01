import { combined, derived, grain } from '@grainular/grains';
import { $if, html } from '@grainular/nord';
import { isSamePlug, supplyIn } from '@patchable/spec';
import { ProbeView } from '../probe/probe-view.component.js';
import type { ProbeShown } from '../probe/probe-shown.js';
import type { Patching } from '../cable/create-patching.js';
import { distinct } from '../shared/distinct.js';
import { jackTooltip } from '../jack/jack-tooltip.js';
import { cableState } from '../jack/cable-state.js';
import { patchable } from '../jack/patchable.directive.js';
import { brightness } from '../led/brightness.js';
import type { RackModule } from '../panel/rack-module.js';
import type { PowerState } from '../rack/power-state.js';
import type { ControlHost } from './control-host.js';
import { loadMeter, signalMeter } from './rack-meter.js';
import { switchThrow } from './switch-throw.js';
import { lampsOf } from './lamp-of.js';

type Options = {
  readonly module: RackModule;
  readonly patching: Patching;
  readonly power: PowerState;
  /** Where there is anything to listen with. */
  readonly probe?: ProbeShown | undefined;
};

/**
 * A panel in a rack: knobs and switches work the rack's values, LEDs and meters
 * follow its levels and jacks take cables. What is wired to or from a supply node
 * is about the rack's power instead.
 */
export const rackHost = ({ module, patching, power, probe }: Options): ControlHost => {
  const supply = supplyIn(module.spec);

  const strength = (led: string) =>
    distinct(derived(module.levels[led]!, (level) => Math.round(Math.abs(level) * 100) / 100));

  return {
    ...lampsOf({ spec: module.spec, glow: strength }),
    module: module.id,
    value: (control) => module.values[control.id()]!,
    glow: ({ id, behaviour, threshold }) => {
      // In hundredths, which is as finely as it is drawn.
      const lit = (level: number) =>
        Math.round(brightness({ level, behaviour: behaviour(), threshold: threshold() }) * 100) /
        100;

      // A supply's load carries no sound, so an LED on it reads the rack instead:
      // the share of the capacity that is drawn, and nothing without power.
      if (supply?.readouts.includes(id())) {
        return distinct(
          derived(combined([power.load, power.powered]), ([drawn, on]) =>
            // Switched on is more than nothing, even before anything draws: a rail
            // light, a gate at 0, shows that there is power.
            lit(on ? Math.max(Number.EPSILON, Math.min(1, drawn / supply.capacity)) : 0),
          ),
        );
      }

      return distinct(derived(module.levels[id()]!, lit));
    },
    toggle: ({ id, options }) => {
      // The power switch shows whether there is power, as a trip takes it away.
      if (supply?.switches.includes(id())) {
        return {
          throwAt: derived(power.powered, (on) => switchThrow(on ? 1 : 0, 2)),
          onPress: power.onPower,
          select: (index) => {
            if (Boolean(index) !== power.powered()) power.onPower();
          },
        };
      }

      const value = module.values[id()]!;

      return {
        throwAt: derived(value, (index) => switchThrow(index, options().length)),
        onPress: () => value.update((index) => (index + 1) % options().length),
        select: (index) => value.set(index),
      };
    },
    // From a switch, the label of the option it stands on, power or none; from a
    // node, what that last gave.
    view: ({ id }) => {
      const [source] = module.spec.wires.find(([, to]) => to === id()) ?? [];
      const wired = module.spec.controls.find((control) => control.id === source);
      if (wired?.kind !== 'switch') return module.views?.[id()] ?? grain(undefined);

      const { options, labels = options } = wired;
      return derived(module.values[wired.id]!, (index) => ({
        kind: 'text' as const,
        text: labels[index] ?? '',
      }));
    },
    choose: ({ id }, item, value) =>
      module.choices?.update((all) => ({ ...all, [`${id()}.${item}`]: value })),
    offer: ({ id }, item, file) => void module.offer?.(id(), item, file),
    // A toggle changes over with each push; any other is down while it is held.
    push: ({ id, mode }) => {
      const value = module.values[id()]!;
      const latching = () => mode() === 'toggle';

      return {
        down: derived(value, (held) => held > 0),
        onDown: () => value.update((held) => (latching() && held > 0 ? 0 : 1)),
        onUp: () => {
          if (!latching()) value.set(0);
        },
      };
    },
    meter: ({ id }) =>
      supply?.readouts.includes(id())
        ? loadMeter({ ...power, capacity: supply.capacity })
        : signalMeter(module.levels[id()]!),
    jack: (control) => {
      const plug = { module: module.id, jack: control.id() };
      // Its texts are in the module as written, which the one drawn is built from.
      const spoken = module.spec.controls.find(({ id }) => id === plug.jack);

      return {
        state: cableState({ patching, plug }),
        patched: derived(patching.cables, (all) =>
          all.some(({ from, to }) => isSamePlug(from, plug) || isSamePlug(to, plug)),
        ),
        behaviour: patchable({ patching, plug }),
        // Only the jack probed has a screen, rather than every jack one unseen.
        ...(probe && {
          probe: html`${$if(
            derived(probe.jack, (name) => name === `${plug.module}.${plug.jack}`),
          ).$then(() => ProbeView(probe.reading))}`,
        }),
        // Out of the way while a cable is in the hand.
        tip: derived(patching.drag, (drag) =>
          !drag && spoken?.kind === 'jack' ? jackTooltip(module.spec, spoken) : '',
        ),
      };
    },
  };
};
