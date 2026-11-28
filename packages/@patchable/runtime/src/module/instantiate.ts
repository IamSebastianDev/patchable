import { createButtons } from '../button/create-buttons.js';
import { createSetters } from '../control/create-setters.js';
import { createJacks } from '../jack/create-jacks.js';
import { createLeds } from '../led/create-leds.js';
import { createNodes } from '../node/create-nodes.js';
import { createScreens } from '../screen/create-screens.js';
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
  const jacks = createJacks({ spec, context });
  const leds = createLeds({ spec, context });
  const lamps = new Map([...leds].map(([id, { node }]) => [id, node]));
  const buttons = createButtons({ spec, context });
  const screens = createScreens({ spec, nodes });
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

    outlet.connect(destination);
    let connected = true;

    return () => {
      // Disposing has already disconnected everything.
      if (connected && !disposed) outlet.disconnect(destination);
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

  /** How strong the signal into an LED or meter is right now, from 0 up. */
  const level = (led: string) => {
    const found = leds.get(led);
    if (!found) throw new Error(`No LED "${led}".`);

    return found.level();
  };

  /** What a screen is to draw right now, as its node tells it. */
  const trace = (screen: string) => {
    const found = screens.get(screen);
    if (!found) throw new Error(`No screen "${screen}".`);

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

  /** Stops and disconnects everything the module created. */
  const dispose = () => {
    disposed = true;
    nodes.forEach((node) => node.dispose());
    jacks.nodes.forEach((jack) => jack.disconnect());
    lamps.forEach((lamp) => lamp.disconnect());
    buttons.forEach((button) => {
      button.stop();
      button.disconnect();
    });
  };

  return { set, connect, inlet, level, trace, drift, ready, dispose };
};

export type ModuleInstance = ReturnType<typeof instantiate>;
