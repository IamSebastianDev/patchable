import type { ControlModel, Editor, ModuleModel } from '@patchable/editor';
import type { ModelLayout } from '../../layout/layout-model.js';

type Kind = ControlModel['kind'];

/** The model of each kind of control. */
type ModelBy = { [K in Kind]: Extract<ControlModel, { kind: K }> };

export type ControlFormProps<K extends Kind = Kind> = {
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
  readonly control: ModelBy[K];
  /** For what changes continuously while it is being picked. */
  readonly quietly: Editor['quietly'];
};
