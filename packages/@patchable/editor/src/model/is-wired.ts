import type { ControlModel, WiredModel } from './control-model.js';

export const isWired = (control: ControlModel): control is WiredModel =>
  control.kind !== 'decal' && control.kind !== 'image';
