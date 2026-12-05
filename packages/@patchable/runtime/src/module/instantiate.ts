import { createButtons } from '../button/create-buttons.js';
import { createSetters } from '../control/create-setters.js';
import { createJacks } from '../jack/create-jacks.js';
import { tapJack } from '../jack/tap-jack.js';
import { createLeds } from '../led/create-leds.js';
import { createNodes } from '../node/create-nodes.js';
import { tellPatched } from '../node/tell-patched.js';
import { createViews } from '../view/create-views.js';
import { connectWires } from '../wire/connect-wires.js';
import { parseSpec } from './parse-spec.js';

/**
 * Turns a spec into running Web Audio. The returned handle is addressed by
 * control id, and never exposes the nodes behind it.
 */
export const instantiate = (input: unknown, context: BaseAudioContext) => {
  // Everything that can be refused is refused before anything is created.
  const spec = parseSpec(input);

  const nodes = createNodes({ spec, context });
  // Cables come and go only once everything here is made.
  const jacks = createJacks({ spec, context, changed: () => retell() });
  const retell = tellPatched({ spec, nodes, inlets: jacks.inlets });
  retell();
  const leds = createLeds({ spec, context });
  const lamps = new Map([...leds].map(([id, { connect }]) => [id, connect]));
  const buttons = createButtons({ spec, context });
  const views = createViews({ spec, nodes });
  connectWires({ spec, nodes, jacks: jacks.nodes, buttons, lamps });
  const setters = createSetters({ spec, nodes, buttons, context });
  /** Settles when every node is complete: nothing needs waiting for but a processor. */
  const ready = Promise.all([...nodes.values()].map((node) => node.ready ?? Promise.resolve()));

  let disposed = false;

  const assertRunning = () => {
    if (disposed) throw new Error('The module has been disposed.');
  };

  /**
   * Turns a knob or slider, in real units, or a switch, to an option's number, or
   * presses a button with 1 and lets go with 0.
   */
  const set = (control: string, value: number) => {
    const setter = setters.get(control);
    if (!setter) throw new Error(`No knob, slider, switch or button "${control}".`);

    setter(value);
  };

  /** Sends an output jack to a destination, and returns the way to undo that. */
  const connect = (jack: string, destination: AudioNode) => {
    assertRunning();

    const outlet = jacks.outlets.get(jack);
    if (!outlet) throw new Error(`No output jack "${jack}".`);

    const disconnect = outlet.connect(destination);
    let connected = true;

    return () => {
      // Disposing has already disconnected everything.
      if (connected && !disposed) disconnect();
      connected = false;
    };
  };

  /** The receiving side of an input jack, for a cable to plug into. */
  const inlet = (jack: string) => {
    assertRunning();

    const found = jacks.inlets.get(jack);
    if (!found) throw new Error(`No input jack "${jack}".`);

    return found;
  };

  /**
   * Listens in on any jack, input or output, or nothing where there is no such
   * jack. An input gives what it hears, from a cable or its normal.
   */
  const tap = (jack: string) => {
    assertRunning();

    const node = jacks.nodes.get(jack);
    if (!node) return undefined;

    const { read, dispose } = tapJack(node);

    return {
      read,
      dispose: () => {
        // Disposing has already disconnected everything.
        if (!disposed) dispose();
      },
    };
  };

  /** How strong the signal into an LED or meter is right now, from 0 up. */
  const level = (led: string) => {
    const found = leds.get(led);
    if (!found) throw new Error(`No LED "${led}".`);

    return found.level();
  };

  /**
   * Puts out the LEDs and meters that only follow a signal, so that their signals
   * are not listened to, or lights them again.
   */
  const darken = (on: boolean) => leds.forEach((led) => led.darken(on));

  /** What a node gives a display to show right now. */
  const view = (display: string) => {
    const found = views.get(display);
    if (!found) throw new Error(`No display "${display}".`);

    return found();
  };

  /**
   * Adds a signal, in cents, to the pitch of whatever has one, on top of how it
   * is tuned. Returns the way to undo that.
   */
  const drift = (source: AudioNode) => {
    assertRunning();

    const pitches = [...nodes.values()].flatMap((node) => (node.drift ? [node.drift] : []));
    pitches.forEach((pitch) => source.connect(pitch));

    return () => pitches.forEach((pitch) => source.disconnect(pitch));
  };

  /**
   * Hands what was picked on a display to the node whose menu it shows, and what a
   * node keeps back to it: that is under its own id.
   */
  const choose = (display: string, item: string, value: string) => {
    const [from = display] = spec.wires.find(([, to]) => to === display) ?? [];
    nodes.get(from.split('.')[0]!)?.choose?.(item, value);
  };

  /**
   * What nodes have picked for themselves since last asked, by the `display.item` of
   * their menu, and what they want kept, by `node.keep`.
   */
  const picks = () =>
    Object.fromEntries(
      [...nodes].flatMap(([id, node]) => {
        const own = node.chosen?.();
        if (!own) return [];
        if (own.item === 'keep') return [[`${id}.keep`, own.value] as const];

        // Kept under the display that shows the menu, as what is picked there is.
        return spec.wires
          .filter(([from, to]) => from.startsWith(`${id}.`) && views.get(to)?.()?.kind === 'menu')
          .map(([, to]) => [`${to}.${own.item}`, own.value] as const);
      }),
    );

  /** Gives a node that runs code other code, without taking anything down. */
  const rewrite = (node: string, code: string | undefined) => nodes.get(node)?.rewrite?.(code);

  /** What is wrong with the code of the nodes that have something wrong, by id. */
  const faults = () =>
    Object.fromEntries(
      [...nodes].flatMap(([id, node]) => {
        const fault = node.fault?.();

        return fault ? [[id, fault] as const] : [];
      }),
    );

  /** Stops and disconnects everything the module created. */
  const dispose = () => {
    disposed = true;
    nodes.forEach((node) => node.dispose());
    jacks.nodes.forEach((jack) => jack.disconnect());
    buttons.forEach((button) => {
      button.stop();
      button.disconnect();
    });
  };

  return {
    set,
    connect,
    inlet,
    tap,
    level,
    darken,
    view,
    choose,
    picks,
    rewrite,
    faults,
    drift,
    ready,
    dispose,
  };
};

export type ModuleInstance = ReturnType<typeof instantiate>;
