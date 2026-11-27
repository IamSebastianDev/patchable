import { isPrinted } from '@patchable/spec';
import type { ControlModel, WiredModel } from './control-model.js';

export const isWired = (control: ControlModel): control is WiredModel => !isPrinted(control);
