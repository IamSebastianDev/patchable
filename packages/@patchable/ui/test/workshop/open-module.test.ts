import { expect, test, vi } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('opens one of your modules from the rail', async () => {
  const { editor, part, library } = mountWorkshop();
  library.set([{ id: 'one', spec: { ...editor.spec(), name: 'Mine' } }]);

  part('open').click();
  await vi.waitUntil(() => document.querySelector('dialog')?.open);
  document.querySelector<HTMLElement>('[data-pick="Mine"]')!.click();

  await expect.poll(() => editor.spec().name).toBe('Mine');
});
