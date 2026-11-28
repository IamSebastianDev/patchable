import { combined, derived, flattened, grain, readonly } from '@grainular/grains';
import { oscillator } from '@patchable/modules';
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
import { reorder as moved } from '../action/reorder.js';
import { moduleFile } from '../file/module-file.js';
import { createHistory } from '../history/create-history.js';
import { readModule } from '../file/read-module.js';
import { createModel } from '../model/create-model.js';
import { toSpec } from '../model/to-spec.js';
import { watchSpec } from '../model/watch-spec.js';
import type { SaveState } from './save-state.js';
import type { Selection } from './selection.js';

const registry: ManifestRegistry = manifests;
const validate = createValidator(registry);

/** The state of the workshop: the module, what is selected, and which side shows. */
export const createEditor = () => {
  const history = createHistory();
  const create = history.grain;

  // Building a model is no change of its own; putting it in place is.
  const modelOf = (spec: ModuleSpec) =>
    history.quietly(() => createModel({ spec, manifests: registry, create }));

  // Work starts on a copy of the oscillator; anything else comes from a file.
  const model = create(modelOf(structuredClone(oscillator)));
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

  /** Adds to what is chosen, or takes out of it. A node and a control start afresh. */
  const toggle = (item: Selection) =>
    chosen.update((all) => {
      if (all.includes(item)) return all.filter((other) => other !== item);

      const alike = all.every((other) => 'ports' in other === 'ports' in item);
      return alike ? [...all, item] : [item];
    });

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

  /** Restacks: puts a control, or a node, where another of its sort is. */
  const reorder = (item: Selection, target: Selection) => {
    const { controls, nodes } = model();

    if ('ports' in item) {
      if ('ports' in target) nodes.update((all) => moved(all, item, target));
      return;
    }
    if (!('ports' in target)) controls.update((all) => moved(all, item, target));
  };

  const removeSelected = () => {
    const current = chosen();
    select(undefined);

    current.forEach((item) => {
      if ('ports' in item) return removeNode(model(), item);

      removeControl(model(), item);
    });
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
    toggle,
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
    removeSelected,
    reorder,
  };
};

export type Editor = ReturnType<typeof createEditor>;
