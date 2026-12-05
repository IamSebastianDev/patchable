import type { ManifestRegistry } from '@patchable/spec';
import type { Selection } from '../editor/selection.js';
import type { CreateGrain } from '../history/create-grain.js';
import { createControlModel } from '../model/create-control-model.js';
import { createNodeModel } from '../model/create-node-model.js';
import { joinGroups } from '../model/join-groups.js';
import type { ModuleModel } from '../model/module-model.js';
import type { Clip } from './clip.js';
import { freshIds } from './fresh-ids.js';
import type { PlaceOf, Point } from './place.js';
import { shiftFor } from './shift-for.js';

type Options<C extends Clip = Clip> = {
  readonly model: ModuleModel;
  readonly clip: C;
  readonly placeOf: PlaceOf;
  readonly at?: Point | undefined;
  readonly manifests: ManifestRegistry;
  readonly create: CreateGrain;
};

const pasteControls = (options: Options<Extract<Clip, { side: 'front' }>>): Selection[] => {
  const { model, clip, placeOf, at, create } = options;
  const there = model.controls();
  const ids = freshIds(
    there.map(({ id }) => id()),
    clip.controls.map(({ id }) => id),
  );
  const by = shiftFor({ points: clip.controls, standing: there.map(placeOf), at });

  // A copy is there to be carried off, so it starts loose.
  const pasted = clip.controls.map((spec) =>
    createControlModel(
      { ...spec, id: ids.get(spec.id)!, x: spec.x + by.x, y: spec.y + by.y, locked: undefined },
      create,
    ),
  );

  // References point at a model, so they are set once every copy exists.
  const copyOf = (original: string | undefined) =>
    pasted[clip.controls.findIndex(({ id }) => id === original)];

  clip.controls.forEach((spec, index) => {
    const control = pasted[index]!;
    if (spec.kind === 'jack' && control.kind === 'jack') control.normal.set(copyOf(spec.normal));
    if (spec.kind === 'led' && control.kind === 'led') control.behind.set(copyOf(spec.behind));
  });

  // A copy of a group is a group of its own.
  joinGroups({
    parts: pasted,
    names: clip.controls.map(({ group }) => group),
    taken: there.flatMap((control) => control.group()?.name() ?? []),
    create,
  });
  model.controls.update((all) => [...all, ...pasted]);

  return pasted;
};

const pasteNodes = (options: Options<Extract<Clip, { side: 'back' }>>): Selection[] => {
  const { model, clip, placeOf, at, manifests, create } = options;
  const there = model.nodes();
  const ids = freshIds(
    there.map(({ id }) => id()),
    clip.nodes.map(({ id }) => id),
  );
  const by = shiftFor({ points: clip.nodes, standing: there.map(placeOf), at });

  const pasted = new Map(
    clip.nodes.map((spec) => {
      const moved = { x: spec.x + by.x, y: spec.y + by.y };
      const placed = { ...spec, ...moved, id: ids.get(spec.id)!, locked: undefined };
      const node = createNodeModel({ spec: placed, manifest: manifests[spec.type]!, create });

      return [spec.id, node] as const;
    }),
  );
  const port = (name: string) => {
    const [id = '', key = ''] = name.split('.', 2);
    return pasted.get(id)!.ports[key]!;
  };

  joinGroups({
    parts: [...pasted.values()],
    names: clip.nodes.map(({ group }) => group),
    taken: there.flatMap((node) => node.group()?.name() ?? []),
    create,
  });
  model.nodes.update((all) => [...all, ...pasted.values()]);
  model.wires.update((all) => [
    ...all,
    ...clip.wires.map(([from, to]) => ({ from: port(from), to: port(to) })),
  ]);

  return [...pasted.values()];
};

/** Puts a copy of what was copied into a module, and says what it put there. */
export const pasteParts = ({ clip, ...rest }: Options) =>
  clip.side === 'front' ? pasteControls({ ...rest, clip }) : pasteNodes({ ...rest, clip });
