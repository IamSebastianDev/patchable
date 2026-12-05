import type { MenuView } from '@patchable/spec';
import type { NodeFactory } from '../instance/node-instance.factory.js';
import { gamepadMenu } from './gamepad-menu.js';
import { gamepadSourceOf } from './gamepad-source-of.js';
import type { Pad } from './gamepad-source.js';
import { gamepad } from './gamepad.manifest.js';
import { readPad } from './read-pad.js';

/** How quickly sticks and triggers follow, in seconds: enough to hide the steps between reads. */
const SMOOTHING = 0.008;

export const createGamepad: NodeFactory = (context, params = {}) => {
  const source = gamepadSourceOf(context);
  const lines = new Map(
    Object.keys(gamepad.outputs)
      .filter((name) => name !== 'view')
      .map((name) => [name, new ConstantSourceNode(context, { offset: 0 })]),
  );
  lines.forEach((line) => line.start());
  // An end for the view too, as every output has one, which carries nothing.
  const shown = new GainNode(context);

  let device = 'first';
  let deadZone = Number(params['deadZone'] ?? gamepad.inputs.deadZone.default);
  // What each line was last told, so that only a change is written.
  const told = new Map<string, number>();
  // The same until something about it changes, so that it is not drawn anew.
  let menu: MenuView | undefined;

  const write = (values: Readonly<Record<string, number>>, smoothing: number) =>
    Object.entries(values).forEach(([name, value]) => {
      if ((told.get(name) ?? 0) === value) return;

      told.set(name, value);
      const { offset } = lines.get(name)!;
      if (smoothing > 0) return offset.setTargetAtTime(value, context.currentTime, smoothing);
      offset.setValueAtTime(value, context.currentTime);
    });

  const hear = (pads: readonly Pad[]) => {
    const pad = device === 'first' ? pads[0] : pads.find(({ name }) => name === device);
    const { smooth, gates } = readPad({ pad, deadZone });
    write(smooth, SMOOTHING);
    write(gates, 0);
  };

  const unlisten = source?.listen(hear);
  const unwatch = source?.watch(() => (menu = undefined));

  const view = () => (menu ??= gamepadMenu({ devices: source?.devices() ?? [], device }));

  const choose = (item: string, value: string) => {
    if (item !== 'device' || device === value) return;

    device = value;
    menu = undefined;
  };

  const dispose = () => {
    unlisten?.();
    unwatch?.();
    [...lines.values(), shown].forEach((part) => part.disconnect());
  };

  return {
    inputs: {
      // A wire from a knob carries no signal, as its setter does the work.
      deadZone: { set: (value) => (deadZone = Number(value)), connect: () => undefined },
    },
    outputs: { ...Object.fromEntries(lines), view: shown },
    view,
    choose,
    dispose,
  };
};
