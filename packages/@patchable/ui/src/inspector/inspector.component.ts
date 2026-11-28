import { combined, derived } from '@grainular/grains';
import { $each, html, type ComponentFragment } from '@grainular/nord';
import type { ControlModel, Editor, ModuleModel, NodeModel } from '@patchable/editor';
import { layoutModel, type ModelLayout } from '../layout/layout-model.js';
import { BaseForm } from './forms/base-form.component.js';
import type { ControlFormProps } from './forms/control-form-props.js';
import { kindForms } from './forms/kind-forms.js';
import { ModuleForm } from './forms/module-form.component.js';
import { NodeBaseForm } from './forms/node-base-form.component.js';
import { nodeForms } from './forms/node-forms.js';

// Node types are plain strings on the model, which was built from valid ones.
const formsByType: Readonly<Record<string, (node: NodeModel) => ComponentFragment>> = nodeForms;

const kindForm = <K extends ControlModel['kind']>(kind: K, props: ControlFormProps<K>) =>
  kindForms[kind](props);

type Subject = ControlModel | NodeModel | ModuleModel;

type Context = {
  readonly quietly: Editor['quietly'];
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
};

/** What kind of part something is, in words. */
const partOf = (subject: Subject) => {
  if ('wires' in subject) return 'module';
  if ('ports' in subject) return subject.type;

  return subject.kind === 'jack' ? derived(subject.dir, (dir) => `${dir}put jack`) : subject.kind;
};

/** Says what is selected, before anything about it: it cannot be changed. */
const partRow = (subject: Subject) => html`
  <div class="grid grid-fields items-center gap-2">
    <span class="text-muted text-xs">part</span>
    <span class="text-accent text-xs font-bold" data-part="part-type">${partOf(subject)}</span>
  </div>
`;

const formFor = (subject: Subject, { model, layout, quietly }: Context) => {
  if ('wires' in subject) return ModuleForm(subject);
  if ('ports' in subject) {
    return html`${NodeBaseForm({ layout, node: subject })} ${formsByType[subject.type]!(subject)}`;
  }

  const props = { model, layout, quietly, control: subject };
  return html`${BaseForm(props)} ${kindForm(subject.kind, props)}`;
};

/** The form of what is selected: a control, a node, or else the module. */
export const Inspector = ({ editor }: { readonly editor: Editor }) => {
  const { model, selection, quietly } = editor;

  // Keyed by the object itself: each thing gets its own form, bound to its grains.
  const subject = derived(combined([selection, model]), ([selected, current]) => [
    selected ?? current,
  ]);

  const form = (item: Subject) => {
    const current = model();
    return html`<div class="grid gap-2">
      ${partRow(item)} ${formFor(item, { model: current, layout: layoutModel(current), quietly })}
    </div>`;
  };

  return html`<section class="grid gap-2">${$each(subject).$as(form)}</section>`;
};
