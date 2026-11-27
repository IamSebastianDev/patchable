import type { Rule } from './field.js';
import { parseNumber } from './parse-number.js';

export const numberRule: Rule = {
  message: 'Enter a number.',
  passes: (text) => parseNumber(text) !== undefined,
};
