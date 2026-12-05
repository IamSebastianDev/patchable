import { combined, derived, flattened, grain, readonly } from '@grainular/grains';
import { grundtonOscillator } from '@patchable/modules';
import { manifests } from '@patchable/nodes';
import {
  createValidator,
  type DecalShape,
  type ManifestRegistry,
  type ModuleSpec,
} from '@patchable/spec';
import { addControl, type Part } from '../action/add-control.js';
import { addDecal } from '../action/add-decal.js';
import { addImage } from '../action/add-image.js';
import { addNode } from '../action/add-node.js';
import { removeControl } from '../action/remove-control.js';
import { removeNode } from '../action/remove-node.js';
import type { Clip } from '../clipboard/clip.js';
import { copyParts } from '../clipboard/copy-parts.js';
import { pasteParts } from '../clipboard/paste-parts.js';
import type { PlaceOf, Point } from '../clipboard/place.js';
import { moduleFile } from '../file/module-file.js';
import { createHistory } from '../history/create-history.js';
import { readModule } from '../file/read-module.js';
import { createModel } from '../model/create-model.js';
import { toSpec } from '../model/to-spec.js';
import { watchSpec } from '../model/watch-spec.js';
import { createGrouping } from './create-grouping.js';
import { createVisibility } from './create-visibility.js';
import type { SaveState } from './save-state.js';
import type { Selection } from './selection.js';

const registry: ManifestRegistry = manifests;
const validate = createValidator(registry);

/**
 * The state of the workshop: the module, what is selected, and which side shows.
 * It opens on a copy of `first`.
 */
export const createEditor = (first: ModuleSpec = grundtonOscillator) => {
  const history = createHistory();
  const create = history.grain;

  // Building a model is no change of its own; putting it in place is.
  const modelOf = (spec: ModuleSpec) =>
    history.quietly(() => createModel({ spec, manifests: registry, create }));

  // Work starts on a copy; anything else comes from a file.
  const model = create(modelOf(structuredClone(first)));
  /** Everything picked out, controls or nodes but not both. */
  const chosen = grain<readonly Selection[]>([]);
  /** The one thing selected, while it is just the one. */
  const selection = derived(chosen, (all) => (all.length === 1 ? all[0] : undefined));
  /** The panel in front, or the logic board behind it. */
  const side = grain<'front' | 'back'>('front');
  /**
   * The helper grid on the front: whether it shows, and how far apart its
   * horizontal lines are, in panel pixels. A way of looking, not part of a module.
   */
  const grid = { shown: grain(false), step: grain(20) };
  /** What was last copied. It stays when another module is opened. */
  const clipboard = grain<Clip | undefined>(undefined);
  /** Whether there is something that belongs on the side that shows. */
  const canPaste = derived(combined([clipboard, side]), ([clip, facing]) => clip?.side === facing);

  /** A module as text, which is how a change from what was saved is told. */
  const written = (current: ReturnType<typeof modelOf>) => JSON.stringify(toSpec(current));

  // Tracked like the model, so undoing a switch of module restores it too.
  const saved = create<SaveState>({ id: undefined, text: written(model()) });

  // Read-only views of the model, for showing, checking and saving.
  const spec = flattened(derived(model, watchSpec));
  const issues = derived(spec, (current) => validate(current).issues);

  /** Whether there is something that closing the module would lose. */
  const unsaved = derived(
    combined([spec, saved]),
    ([current, { text }]) => JSON.stringify(current) !== text,
  );

  /** Says that a module, as it was written, is now kept under an id. */
  const markSaved = (state: SaveState) => history.quietly(() => saved.set(state));

  const select = (next: Selection | undefined) => chosen.set(next ? [next] : []);

  /** Chooses these and nothing else. They are all controls, or all nodes. */
  const choose = (items: readonly Selection[]) => chosen.set(items);

  const grouping = createGrouping({ model, chosen, create });

  const visibility = createVisibility(chosen);

  const load = (next: ReturnType<typeof modelOf>) => {
    select(undefined);
    model.set(next);
  };

  /**
   * Starts over with a copy of a module, on its front. With an id it is a saved
   * module opened again, and saving puts it back there.
   */
  const start = (from: ModuleSpec, id?: string) => {
    const next = modelOf(structuredClone(from));
    saved.set({ id, text: written(next) });
    load(next);
    side.set('front');
  };

  /**
   * Starts over with a module from a file. A file that is not a valid module
   * leaves everything as it was. Either way, says what was wrong with it.
   */
  const importModule = (text: string) => {
    const { spec: read, issues: found } = readModule(text);
    // A file is not the library: what comes from one is not saved there yet.
    if (read) {
      saved.set({ id: undefined, text: '' });
      load(modelOf(read));
    }

    return found;
  };

  /** The module as a file, or nothing while it could not be read back. */
  const exportModule = () => {
    const current = spec();
    return validate(current).ok ? moduleFile(current) : undefined;
  };

  /** Turns the module over. */
  const flip = () => {
    select(undefined);
    side.update((current) => (current === 'front' ? 'back' : 'front'));
  };

  // Whatever is added gets selected, so that it can be adjusted right away.
  const add = (part: Part) => select(addControl({ model: model(), part, create }));
  const decorate = (shape: DecalShape) => select(addDecal({ model: model(), shape, create }));
  const illustrate = (source: string, at?: { x: number; y: number }) =>
    select(addImage({ model: model(), source, at, create }));
  const insert = (type: string) =>
    select(addNode({ model: model(), manifest: registry[type]!, create }));

  /** Holds what is chosen where it is, or lets it go. */
  const setLocked = (locked: boolean) =>
    chosen().forEach((item) => item.locked.set(locked || undefined));

  /** What is not locked, which is all that can be taken away. */
  const loose = (items = chosen()) => items.filter((item) => !item.locked());

  /** Takes these away. What is locked stays, and whatever stays chosen stays so. */
  const remove = (items: readonly Selection[]) => {
    const going = loose(items);
    chosen.update((all) => all.filter((item) => !going.includes(item)));

    going.forEach((item) => {
      if ('ports' in item) return removeNode(model(), item);

      removeControl(model(), item);
    });
  };

  const removeSelected = () => remove(chosen());

  const copied = (placeOf: PlaceOf, items = chosen()) =>
    copyParts({ model: model(), items, placeOf });

  /** Keeps what is chosen to be pasted. With nothing chosen, keeps what there was. */
  const copy = (placeOf: PlaceOf) => {
    const clip = copied(placeOf);
    if (clip) clipboard.set(clip);
  };

  /** Takes only what it can remove, so that nothing is both cut and still there. */
  const cut = (placeOf: PlaceOf) => {
    const clip = copied(placeOf, loose());
    if (clip) clipboard.set(clip);
    removeSelected();
  };

  type Pasting = {
    readonly clip: Clip;
    readonly placeOf: PlaceOf;
    readonly at?: Point | undefined;
  };

  // What is pasted is chosen, ready to be carried off.
  const put = ({ clip, placeOf, at }: Pasting) =>
    chosen.set(pasteParts({ model: model(), clip, placeOf, at, manifests: registry, create }));

  /** Puts what was copied on the side it belongs to, if that is the one showing. */
  const paste = (placeOf: PlaceOf, at?: Point) => {
    const clip = clipboard();
    if (clip && canPaste()) put({ clip, placeOf, at });
  };

  /** A copy next to what is chosen, leaving the clipboard alone. */
  const duplicate = (placeOf: PlaceOf) => {
    const clip = copied(placeOf);
    if (clip) put({ clip, placeOf });
  };

  /** All there is to see on the side that shows. */
  const selectAll = () => {
    const { controls, nodes } = model();
    const all: readonly Selection[] = side() === 'front' ? controls() : nodes();
    chosen.set(all.filter((item) => !visibility.hidden().has(item)));
  };

  /** Undo can take away what is selected, which then no longer is. */
  const traverse = (step: () => void) => () => {
    step();

    const { controls, nodes } = model();
    const there = new Set<Selection>([...controls(), ...nodes()]);
    chosen.update((all) => all.filter((item) => there.has(item)));
  };

  const { canUndo, canRedo, quietly } = history;

  return {
    canUndo,
    canRedo,
    quietly,
    undo: traverse(history.undo),
    redo: traverse(history.redo),
    model: readonly(model),
    saved: readonly(saved),
    unsaved,
    markSaved,
    selection,
    chosen: readonly(chosen),
    ...grouping,
    ...visibility,
    choose,
    side: readonly(side),
    grid,
    spec,
    issues,
    select,
    start,
    importModule,
    exportModule,
    flip,
    add,
    decorate,
    illustrate,
    insert,
    remove,
    removeSelected,
    setLocked,
    canPaste,
    copy,
    cut,
    paste,
    duplicate,
    selectAll,
  };
};

export type Editor = ReturnType<typeof createEditor>;
