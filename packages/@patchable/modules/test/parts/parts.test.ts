import { expect, test } from 'vitest';
import { standardModules } from '../../src/index.js';

const worked = new Set(['knob', 'slider', 'switch', 'button', 'jack']);
test.each(standardModules)('says what every part of $name is called and does', (spec) => {
  const unsaid = spec.controls.filter(
    (control) =>
      worked.has(control.kind) &&
      !('name' in control && control.name && 'description' in control && control.description),
  );

  expect(unsaid.map(({ id }) => id)).toEqual([]);
});
