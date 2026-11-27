import type { ControlModel } from '@patchable/editor';
import { sizeLimits } from './size-limits.js';

export type Resizable = Extract<ControlModel, { kind: keyof typeof sizeLimits }>;

/** Jacks are not among them: a socket is the size a cable fits. */
export const isResizable = (control: ControlModel): control is Resizable =>
  control.kind in sizeLimits;
