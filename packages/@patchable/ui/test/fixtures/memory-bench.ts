import { derived, grain } from '@grainular/grains';
import type { Cable, Fault, ModuleSpec } from '@patchable/spec';
import type { RackModule } from '../../src/panel/rack-module.js';
import type { Bench } from '../../src/workshop/bench/bench.js';

const at = grain({ row: 0, x: 0 });
const standing = (id: string, spec: ModuleSpec): RackModule => ({
  id,
  spec,
  at,
  values: Object.fromEntries(
    spec.controls.flatMap(({ id: control, kind }) =>
      kind === 'knob' || kind === 'button' ? [[control, grain(0)] as const] : [],
    ),
  ),
  levels: Object.fromEntries(
    spec.controls.flatMap(({ id: control, kind }) =>
      kind === 'meter' || kind === 'led' ? [[control, grain(0)] as const] : [],
    ),
  ),
});

const railSpec: ModuleSpec = {
  creator: 'Test',
  id: 'Test:Bench',
  name: 'Bench',
  controls: [
    { id: 'sine_name', kind: 'label', text: 'Sine' },
    { id: 'sine', kind: 'jack', dir: 'out' },
    { id: 'out_name', kind: 'label', text: 'Out' },
    { id: 'out', kind: 'jack', dir: 'in' },
  ],
  nodes: [],
  wires: [],
};

/** A bench that makes no sound, and notes what it was asked to do. */
export const memoryBench = () => {
  const module = grain<RackModule | undefined>(undefined);
  const cables = grain<readonly Cable[]>([]);
  const asked: string[] = [];
  const faults = grain<Readonly<Record<string, Fault>>>({});

  const bench: Bench = {
    rail: standing('bench', railSpec),
    module,
    running: derived(module, (found) => found !== undefined),
    cables,
    plug: (cable) => cables.update((all) => [...all, cable]),
    unplug: () => cables.set([]),
    clear: () => cables.set([]),
    start: (spec) => {
      asked.push('start');
      module.set(standing('draft', spec));
    },
    stop: () => {
      if (module()) asked.push('stop');
      module.set(undefined);
    },
    rewrite: () => asked.push('rewrite'),
    faults,
    draw: () => 42,
  };

  return { bench, cables, asked, faults };
};
