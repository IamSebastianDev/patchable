import { grain, readonly } from '@grainular/grains';
import { createBench } from '../bench/create-bench.js';
import { createDraft } from '../draft/create-draft.js';
import type { Field } from '../field/field.js';
import { library } from '../library/library.js';
import { addControl, type Part } from '../transform/add-control.js';
import { removeControl } from '../transform/remove-control.js';

type Options = {
  readonly openAudio: Parameters<typeof createBench>[0]['openAudio'];
};

/** The state of the workshop: the draft, what is selected, and the test bench. */
export const createEditor = ({ openAudio }: Options) => {
  const draft = createDraft(library['oscillator']!);
  const bench = createBench({ preview: draft.preview, openAudio });
  const selection = grain<string | undefined>(undefined);

  const select = (id: string | undefined) => selection.set(id);

  /** Starts a draft as a copy of something in the library. */
  const open = (name: string) => {
    select(undefined);
    draft.load(structuredClone(library[name]!));
  };

  /** Adds a part and selects it, so that it can be adjusted right away. */
  const add = (part: Part) => {
    const before = draft.spec().controls.length;
    draft.edit(addControl(part));

    const { controls } = draft.spec();
    if (controls.length > before) select(controls.at(-1)!.id);
  };

  const removeSelected = () => {
    const id = selection();
    if (id === undefined) return;

    select(undefined);
    draft.edit(removeControl(id));
  };

  /** An inspector field being filled in. The selection follows a rename. */
  const writeField = ({ field, text }: { readonly field: Field; readonly text: string }) => {
    draft.edit(field.write(text));

    const renamed = field.name === 'id' && draft.spec().controls.some(({ id }) => id === text);
    if (renamed) select(text);
  };

  return {
    draft,
    bench,
    selection: readonly(selection),
    library: Object.keys(library),
    select,
    open,
    add,
    removeSelected,
    writeField,
  };
};

export type Editor = ReturnType<typeof createEditor>;
