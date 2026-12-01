import { html } from '@grainular/nord';
import { createEditor } from '@patchable/editor';
import type { ModuleSpec } from '@patchable/spec';
import { layoutModel } from '../layout/layout-model.js';
import { Board } from './board.component.js';

/** The back of a module only to be looked at, drawn as the workshop draws it. */
export const BoardPreview = ({ spec }: { readonly spec: ModuleSpec }) => {
  const editor = createEditor(spec);
  const model = editor.model();

  // `inert`: it holds pins and chips, none of which is there to be used.
  return html`
    <div class="catalog-preview" inert>${Board({ editor, model, layout: layoutModel(model) })}</div>
  `;
};
