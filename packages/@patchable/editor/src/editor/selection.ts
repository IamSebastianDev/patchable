import type { ControlModel } from '../model/control-model.js';
import type { NodeModel } from '../model/node-model.js';

/** What is selected: the control or node itself. */
export type Selection = ControlModel | NodeModel;
