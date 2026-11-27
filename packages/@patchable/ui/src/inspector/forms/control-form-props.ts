import type { Editor } from '@patchable/editor';
import type { Control } from '@patchable/spec';

export type ControlFormProps = {
  readonly editor: Editor;
  /** The id of the control being edited. */
  readonly id: string;
  /** That control as the module has it now, if it still does. */
  readonly current: () => Control | undefined;
};
