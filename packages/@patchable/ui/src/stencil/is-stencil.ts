import type { ControlModel } from '@patchable/editor';

/** Printing with a shape of its own, which light can come through from behind. */
export type StencilModel = Extract<ControlModel, { kind: 'decal' | 'image' | 'line' }>;

export const isStencil = (control: ControlModel): control is StencilModel =>
  control.kind === 'decal' || control.kind === 'image' || control.kind === 'line';
