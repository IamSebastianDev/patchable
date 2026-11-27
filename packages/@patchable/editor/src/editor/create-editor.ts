import { derived, flattened, grain, readonly } from '@grainular/grains';
import { manifests } from '@patchable/nodes';
import { createValidator, type ManifestRegistry, type ModuleSpec } from '@patchable/spec';
import { addControl, type Part } from '../action/add-control.js';
import { addNode } from '../action/add-node.js';
import { removeControl } from '../action/remove-control.js';
import { removeNode } from '../action/remove-node.js';
import { createBench } from '../bench/create-bench.js';
import { createValues } from '../bench/create-values.js';
import { moduleFile } from '../file/module-file.js';
import { readModule } from '../file/read-module.js';
import { library } from '../library/library.js';
import { createModel } from '../model/create-model.js';
import { watchSpec } from '../model/watch-spec.js';
import type { Selection } from './selection.js';

const registry: ManifestRegistry = manifests;
const validate = createValidator(registry);

type Options = {
  readonly openAudio: Parameters<typeof createBench>[0]['openAudio'];
};

const modelOf = (spec: ModuleSpec) => createModel({ spec, manifests: registry });
const fromLibrary = (name: string) => modelOf(structuredClone(library[name]!));

/** The state of the workshop: the module, what is selected, and the test bench. */
export const createEditor = ({ openAudio }: Options) => {
  const model = grain(fromLibrary('oscillator'));
  const selection = grain<Selection | undefined>(undefined);
  /** The panel in front, or the logic board behind it. */
  const side = grain<'front' | 'back'>('front');

  // Read-only views of the model, for showing, checking, hearing and saving.
  const spec = flattened(derived(model, watchSpec));
  const issues = derived(spec, (current) => validate(current).issues);

  const knobValue = createValues();
  // The spec being heard may be older than the model, while that is invalid, so
  // its knobs are matched up by id.
  const valuesOf = ({ controls }: ModuleSpec) =>
    Object.fromEntries(
      controls.flatMap((heard) => {
        if (heard.kind !== 'knob' && heard.kind !== 'slider') return [];

        const found = model()
          .controls()
          .find(({ id }) => id() === heard.id);
        const turned = found?.kind === 'knob' || found?.kind === 'slider' ? found : undefined;

        return [[heard.id, turned ? knobValue(turned) : grain(heard.default)] as const];
      }),
    );

  const bench = createBench({
    spec,
    isValid: (next) => validate(next).ok,
    valuesOf,
    openAudio,
  });

  const select = (next: Selection | undefined) => selection.set(next);

  const load = (next: ReturnType<typeof modelOf>) => {
    select(undefined);
    model.set(next);
  };

  /** Starts over with a copy of something in the library. */
  const open = (name: string) => load(fromLibrary(name));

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

  const show = (next: 'front' | 'back') => {
    select(undefined);
    side.set(next);
  };

  // Whatever is added gets selected, so that it can be adjusted right away.
  const add = (part: Part) => select(addControl(model(), part));
  const insert = (type: string) => select(addNode(model(), registry[type]!));

  const removeSelected = () => {
    const current = selection();
    if (!current) return;

    select(undefined);
    if ('ports' in current) return removeNode(model(), current);

    removeControl(model(), current);
  };

  return {
    model: readonly(model),
    selection: readonly(selection),
    side: readonly(side),
    spec,
    issues,
    knobValue,
    bench,
    library: Object.keys(library),
    select,
    open,
    importModule,
    exportModule,
    show,
    add,
    insert,
    removeSelected,
  };
};

export type Editor = ReturnType<typeof createEditor>;
