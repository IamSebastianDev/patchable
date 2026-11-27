import { combined, derived } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { BaseForm } from './forms/base-form.component.js';
import { kindForms } from './forms/kind-forms.js';
import { ModuleForm } from './forms/module-form.component.js';

type InspectorProps = {
  readonly editor: Editor;
};

/** The forms of the selected control, or of the module when nothing is selected. */
export const Inspector = ({ editor }: InspectorProps) => {
  const { draft, selection } = editor;

  const selected = () => draft.spec().controls.find(({ id }) => id === selection());

  // Derived rather than stored, so it cannot go stale. It names what decides the
  // shape of the form; a one item list keyed by it makes a form per subject.
  const subject = derived(combined([draft.spec, selection]), () => {
    const control = selected();
    if (!control) return ['module'];

    const direction = control.kind === 'jack' ? control.dir : '';
    return [`${control.kind}:${direction}:${control.id}`];
  });

  const inspect = () => {
    const control = selected();
    if (!control) return ModuleForm({ editor });

    const { id, kind } = control;
    const current = () => draft.spec().controls.find((candidate) => candidate.id === id);
    const props = { editor, id, current };

    return html`<div class="grid gap-2">${BaseForm(props)} ${kindForms[kind](props)}</div>`;
  };

  return html`<section class="grid gap-2">${$each(subject).$as(inspect)}</section>`;
};
