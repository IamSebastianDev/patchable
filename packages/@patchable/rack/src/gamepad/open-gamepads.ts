import type { GamepadSource, Pad } from '@patchable/nodes/factories';
import { eachFrame } from '../engine/each-frame.js';

type Hear = Parameters<GamepadSource['listen']>[0];

/** A controller by its slot and make, without the numbers the browser adds after it. */
const named = ({ index, id }: Gamepad) => `${index + 1} ${id.replace(/\s*\(.*\)\s*$/, '')}`;

/**
 * The controllers there are, as far as the browser knows their layout: it is only
 * in the standard one that a button can be told from another.
 */
const connected = () =>
  navigator
    .getGamepads()
    .filter((pad) => pad !== null)
    .filter(({ mapping }) => mapping === 'standard');

const read = (pad: Gamepad): Pad => ({
  name: named(pad),
  axes: pad.axes,
  buttons: pad.buttons.map(({ value }) => value),
});

/**
 * How long a shake lasts if it is not said again, in milliseconds: a few frames,
 * so that a controller whose page stops asking stills itself.
 */
const SHAKE = 60;

/**
 * The game controllers of the page, shared by everything that listens. The browser
 * says nothing as they are played, so they are looked at before every repaint,
 * while anyone listens.
 */
export const openGamepads = (): GamepadSource => {
  const listeners = new Set<Hear>();
  const watchers = new Set<() => void>();
  let known = '';
  let stop: (() => void) | undefined;

  const look = () => {
    // Out of sight nothing is repainted, so everything is let go rather than left held.
    const pads = document.hidden ? [] : connected().map(read);

    const names = JSON.stringify(pads.map(({ name }) => name));
    if (names !== known) {
      known = names;
      watchers.forEach((changed) => changed());
    }

    listeners.forEach((hear) => hear(pads));
  };

  const start = () => {
    const unrepeat = eachFrame(look);
    const lifetime = new AbortController();
    document.addEventListener('visibilitychange', look, { signal: lifetime.signal });

    return () => {
      unrepeat();
      lifetime.abort();
    };
  };

  return {
    devices: () => connected().map(named),
    listen: (hear) => {
      listeners.add(hear);
      stop ??= start();

      return () => {
        listeners.delete(hear);
        if (listeners.size > 0) return;

        stop?.();
        stop = undefined;
      };
    },
    rumble: (device, strong, weak) => {
      const pad = connected().find((candidate) => named(candidate) === device);

      // Only Chrome has the actuator, and only a controller that has motors.
      void pad?.vibrationActuator?.playEffect('dual-rumble', {
        duration: SHAKE,
        strongMagnitude: strong,
        weakMagnitude: weak,
      });
    },
    watch: (changed) => {
      watchers.add(changed);

      return () => void watchers.delete(changed);
    },
  };
};
