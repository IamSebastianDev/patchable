import { expect, test, vi } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('copies the whole module as JSON, and says that it did', async () => {
  const written = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
  const { editor, part } = mountWorkshop();

  part('copy').click();

  expect(written).toHaveBeenCalledWith(JSON.stringify(editor.spec(), null, 2));
  await expect.poll(() => part('copy').textContent.trim()).toBe('Copied');
});
