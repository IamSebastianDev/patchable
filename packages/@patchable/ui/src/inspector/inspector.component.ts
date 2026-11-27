import { combined, derived } from '@grainular/grains';
import { $each, html, type ComponentFragment } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { BaseForm } from './forms/base-form.component.js';
import { kindForms } from './forms/kind-forms.js';
import { ModuleForm } from './forms/module-form.component.js';
import { NodeBaseForm } from './forms/node-base-form.component.js';
import { nodeForms } from './forms/node-forms.js';
import type { NodeFormProps } from './forms/node-form-props.js';

// Specs name node types as plain strings, and only valid ones are ever drawn.
const formsByType: Readonly<Record<string, (props: NodeFormProps) => ComponentFragment>> =
  nodeForms;

type InspectorProps = {
  readonly editor: Editor;
};

/** The forms of what is selected: a control, a node, or else the module. */
export const Inspector = ({ editor }: InspectorProps) => {
  const { draft, selection } = editor;

  const findControl = (id: string) => draft.spec().controls.find((control) => control.id === id);
  const findNode = (id: string) => draft.spec().nodes.find((node) => node.id === id);

  const moduleSubject = {
    key: 'module',
    render: () => ModuleForm({ editor }),
  };

  /** How to inspect each kind of selection, or nothing if it is gone. */
  const subjects = {
    control: (id: string) => {
      const control = findControl(id);
      if (!control) return undefined;

      const { kind } = control;
      const direction = control.kind === 'jack' ? control.dir : '';
      const props = { editor, id, current: () => findControl(id) };

      return {
        key: `control:${kind}:${direction}:${id}`,
        render: () =>
          html`<div class="grid gap-2">${BaseForm(props)} ${kindForms[kind](props)}</div>`,
      };
    },
    node: (id: string) => {
      const node = findNode(id);
      if (!node) return undefined;

      const props = { editor, id, current: () => findNode(id) };
      const Params = formsByType[node.type]!;

      return {
        key: `node:${node.type}:${id}`,
        render: () => html`<div class="grid gap-2">${NodeBaseForm(props)} ${Params(props)}</div>`,
      };
    },
  };

  const subject = () => {
    const current = selection();
    return (current && subjects[current.part](current.id)) ?? moduleSubject;
  };

  // Derived rather than stored, so it cannot go stale. A one item list keyed by
  // what decides the shape of the form makes a form per subject.
  const key = derived(combined([draft.spec, selection]), () => [subject().key]);

  return html`<section class="grid gap-2">${$each(key).$as(() => subject().render())}</section>`;
};
