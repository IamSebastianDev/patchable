import type { Control } from '@patchable/spec';

type Lettering = Omit<Extract<Control, { kind: 'label' }>, 'kind' | 'style'>;

/** A maker of labels in one of Kirie's two faces. */
export const lettered = (style: 'mincho' | 'poster') => (control: Lettering) =>
  ({ kind: 'label', style, ...control }) as const;
