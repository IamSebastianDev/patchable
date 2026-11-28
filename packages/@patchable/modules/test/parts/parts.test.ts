import { expect, test } from 'vitest';
import {
  envelope,
  limiter,
  oscillator,
  output,
  sequencer,
  standardModules,
  supplies,
  vca,
  wednesday,
} from '../../src/index.js';

const worked = new Set(['knob', 'slider', 'switch', 'button', 'jack']);
const builtIn = [
  ...new Set([
    ...standardModules,
    ...supplies,
    envelope,
    limiter,
    oscillator,
    output,
    sequencer,
    vca,
    wednesday,
  ]),
];

test.each(builtIn)('says what every part of $name is called and does', (spec) => {
  const unsaid = spec.controls.filter(
    (control) =>
      worked.has(control.kind) &&
      !('name' in control && control.name && 'description' in control && control.description),
  );

  expect(unsaid.map(({ id }) => id)).toEqual([]);
});
