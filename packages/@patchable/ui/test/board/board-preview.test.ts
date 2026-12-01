import { renderToString } from '@grainular/nord';
import { grundtonAmp } from '@patchable/modules';
import { expect, test } from 'vitest';
import { BoardPreview } from '../../src/board/board-preview.component.js';

const drawn = (selector: string) => document.querySelectorAll(selector).length;

test('draws every node and wire of a module into a static page', () => {
  document.body.innerHTML = renderToString(() => BoardPreview({ spec: grundtonAmp }));

  expect(drawn('[data-chip]')).toBe(grundtonAmp.nodes.length);
  // One more than there are: the wire in the hand, which is nowhere.
  expect(drawn('[data-part="wire"]')).toBe(grundtonAmp.wires.length + 1);
});
