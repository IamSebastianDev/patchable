import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const choose = (input: HTMLElement, text: string) => {
  const data = new DataTransfer();
  data.items.add(new File([text], 'drone.patch.json'));
  Object.assign(input, { files: data.files });
  input.dispatchEvent(new Event('change', { bubbles: true }));
};

test('shows what an exported file would hold', () => {
  const { find } = mountRack();

  expect(find('[data-panel="patch"] [data-part="source"]').textContent).toContain('patchable');
});

test('hands an imported file over, and says when it is refused', async () => {
  const { find, memory } = mountRack();

  choose(find('[data-part="import-patch"]'), 'nonsense');

  await expect.poll(() => memory.imported).toEqual(['nonsense']);
  await expect.poll(() => find('[data-part="patch-refused"]').textContent).toContain('not a patch');
});
