import type { Control } from './control-schema.js';

/** A rule reads as "when this is true, report that". */
type Rule = readonly [broken: boolean, message: string];

/** Consistency rules between the fields of one control, which a schema cannot express. */
const rules = (control: Control): readonly Rule[] => {
  switch (control.kind) {
    case 'knob':
    case 'slider': {
      const { min, max, curve, default: initial } = control;
      return [
        [min >= max, 'min must be below max.'],
        [initial < min || initial > max, 'default must lie between min and max.'],
        [curve === 'exp' && min <= 0, 'an exp curve needs min above zero.'],
      ];
    }
    case 'switch': {
      const { options, labels = options, default: initial = options[0] } = control;
      return [
        [new Set(options).size !== options.length, 'options must be unique.'],
        [labels.length !== options.length, 'labels must match options one to one.'],
        [!options.some((option) => option === initial), 'default is not an option.'],
      ];
    }
    default:
      return [];
  }
};

export const controlProblems = (control: Control) =>
  rules(control)
    .filter(([broken]) => broken)
    .map(([, message]) => message);
