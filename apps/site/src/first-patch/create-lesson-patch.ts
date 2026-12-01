import type { PatchModule, RackPatch } from '@patchable/rack';
import type { Color } from '@patchable/spec';
import { micro } from '../community/micro';

type Address = `${string}.${string}`;

type Options = {
  readonly modules: readonly PatchModule[];
  readonly connections: readonly (readonly [Address, Address, Color])[];
};

const plug = (address: Address) => {
  const dot = address.indexOf('.');
  return { module: address.slice(0, dot), jack: address.slice(dot + 1) };
};

/** Lay out a lesson left to right, with MICRO supplying every example. */
export const createLessonPatch = ({ modules, connections }: Options): RackPatch => {
  const all = [{ id: 'micro', spec: micro, values: { volume: 0.15 } }, ...modules];
  const placed = all.map((module, index) => ({
    ...module,
    at: {
      row: 0,
      x: all.slice(0, index).reduce((hp, { spec }) => hp + (spec.hp ?? 0), 0),
    },
  }));
  return {
    caseStyle: 'minimal',
    size: { hp: all.reduce((hp, { spec }) => hp + (spec.hp ?? 0), 0), rows: 1 },
    modules: placed,
    cables: connections.map(([from, to, color]) => ({
      from: plug(from),
      to: plug(to),
      color,
    })),
  };
};
