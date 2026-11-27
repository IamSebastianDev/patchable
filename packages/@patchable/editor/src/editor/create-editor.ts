import { derived, flattened, grain, readonly } from '@grainular/grains';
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
import { moduleFile } from '../file/module-file.js';
import { createHistory } from '../history/create-history.js';
import { readModule } from '../file/read-module.js';
import { createModel } from '../model/create-model.js';
import { watchSpec } from '../model/watch-spec.js';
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
  const selection = grain<Selection | undefined>(undefined);
  /** The panel in front, or the logic board behind it. */
  const side = grain<'front' | 'back'>('front');

  // Read-only views of the model, for showing, checking and saving.
  const spec = flattened(derived(model, watchSpec));
  const issues = derived(spec, (current) => validate(current).issues);

  const select = (next: Selection | undefined) => selection.set(next);

  const load = (next: ReturnType<typeof modelOf>) => {
    select(undefined);
    model.set(next);
  };

  /** Starts over with a copy of a module, on its front. */
  const start = (from: ModuleSpec) => {
    load(modelOf(structuredClone(from)));
    side.set('front');
  };

  /**
   * Starts over with a module from a file. A file that is not a valid module
   * leaves everything as it was. Either way, says what was wrong with it.
   */
  const importModule = (text: string) => {
    const { spec: read, issues: found } = readModule(text);
    if (read) load(modelOf(read));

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

  const removeSelected = () => {
    const current = selection();
    if (!current) return;

    select(undefined);
    if ('ports' in current) return removeNode(model(), current);

    removeControl(model(), current);
  };

  /** Undo can take away what is selected, which then no longer is. */
  const traverse = (step: () => void) => () => {
    step();

    const { controls, nodes } = model();
    const current = selection();
    if (current && ![...controls(), ...nodes()].includes(current)) select(undefined);
  };

  const { canUndo, canRedo, quietly } = history;

  return {
    canUndo,
    canRedo,
    quietly,
    undo: traverse(history.undo),
    redo: traverse(history.redo),
    model: readonly(model),
    selection: readonly(selection),
    side: readonly(side),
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
  };
};

export type Editor = ReturnType<typeof createEditor>;
