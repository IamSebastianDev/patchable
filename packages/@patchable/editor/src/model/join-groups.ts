import type { WritableGrain } from '@grainular/grains';
import type { CreateGrain } from '../history/create-grain.js';
import { freeName } from './free-name.js';
import type { GroupModel } from './group-model.js';

type Options = {
  readonly parts: readonly { readonly group: WritableGrain<GroupModel | undefined> }[];
  /** The group each of those parts names, in the same order. */
  readonly names: readonly (string | undefined)[];
  readonly create: CreateGrain;
  /** Names of groups already there, which new ones keep clear of. */
  readonly taken?: readonly string[];
};

/** Turns group names into groups: one for all the parts that name it. */
export const joinGroups = ({ parts, names, create, taken = [] }: Options) => {
  const groups = new Map(
    [...new Set(names)].flatMap((name) =>
      name === undefined ? [] : [[name, { name: create(freeName(taken, name)) }] as const],
    ),
  );

  parts.forEach((part, index) => part.group.set(groups.get(names[index] ?? '')));
};
