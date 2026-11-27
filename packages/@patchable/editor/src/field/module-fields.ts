import type { ModuleSpec } from '@patchable/spec';
import type { Field } from './field.js';
import { parseNumber } from './parse-number.js';

/** The inspector of the module itself. */
export const moduleFields = ({ name, title = '', hp }: ModuleSpec): readonly Field[] => [
  { name: 'name', value: name, write: (next) => (spec) => ({ ...spec, name: next }) },
  { name: 'title', value: title, write: (next) => (spec) => ({ ...spec, title: next }) },
  {
    name: 'hp',
    value: hp === undefined ? '' : String(hp),
    write: (text) => (spec) => {
      const width = parseNumber(text);

      return width === undefined || width < 1 ? spec : { ...spec, hp: Math.round(width) };
    },
  },
];
