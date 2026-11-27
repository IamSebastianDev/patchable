import type { ModuleSpec } from '../module/module-schema.js';
import { error } from '../validation/error.js';
import { controlProblems } from './control-problems.js';

export const checkControls = ({ controls }: ModuleSpec) =>
  controls.flatMap((control, index) =>
    controlProblems(control).map((problem) =>
      error('invalid-control', `controls.${index}`, `${control.id}: ${problem}`),
    ),
  );
