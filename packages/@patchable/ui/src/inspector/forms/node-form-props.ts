import type { Editor } from '@patchable/editor';
import type { ModuleNode } from '@patchable/spec';

export type NodeFormProps = {
  readonly editor: Editor;
  readonly id: string;
  /** That node as the module has it now, if it still does. */
  readonly current: () => ModuleNode | undefined;
};
