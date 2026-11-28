import { finishes, screwHeads } from '@patchable/spec';
import { expect, test } from 'vitest';
import '../../src/theme/theme.css';

/** How the screw in a panel of a finish is drawn. */
const screw = (head: string, finish: string) => {
  document.body.innerHTML = `<div data-screws="${head}"><section data-finish="${finish}" data-color="coal">
    <span data-part="hole" class="absolute h-2 w-3"></span></section></div>`;
  const hole = document.querySelector('[data-part="hole"]')!;
  const { backgroundImage, boxShadow, width, height } = getComputedStyle(hole);

  return { backgroundImage, boxShadow, width, height };
};

test.each(screwHeads)('draws a %s screw the same in every finish', (head) => {
  const drawn = finishes.map((finish) => screw(head, finish));

  expect(drawn).toEqual(finishes.map(() => drawn[0]));
});
