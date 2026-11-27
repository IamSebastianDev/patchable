import { setParam } from '@patchable/editor';
import type { NodeFormProps } from './node-form-props.js';

/**
 * Reading and writing the starting values of a node, in the terms forms use: an
 * empty field is `null` or `''`, and means the default of the node.
 */
export const nodeParams = ({ editor, id, current }: NodeFormProps) => {
  const stored = (name: string) => current()?.params?.[name];

  const write = (name: string, value: number | string | undefined) =>
    editor.draft.edit(setParam({ id, name, value }));

  return {
    number: (name: string) => {
      const value = stored(name);
      return typeof value === 'number' ? value : null;
    },
    option: (name: string) => {
      const value = stored(name);
      return typeof value === 'string' ? value : '';
    },
    writeNumber: (name: string) => (value: number | null) => write(name, value ?? undefined),
    writeOption: (name: string) => (value: string) => write(name, value || undefined),
  };
};
