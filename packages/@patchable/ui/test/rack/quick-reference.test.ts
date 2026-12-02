import { mount } from '@grainular/nord';
import { oscillator } from '@repository/fixtures';
import { expect, test, vi } from 'vitest';
import { QuickReference } from '../../src/rack/quick-reference.component.js';

test('renders Markdown and control descriptions safely', async () => {
  const host = document.createElement('div');
  document.body.replaceChildren(host);
  const manual =
    '# Patch ideas\n\nTry **FM**.\n\n~~old~~\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(1))';
  mount(() => QuickReference({ spec: { ...oscillator, manual }, onClose: vi.fn<() => void>() }), {
    to: host,
  });

  await expect
    .poll(() => host.querySelector('[data-part="manual"] h1')?.textContent)
    .toBe('Patch ideas');
  expect(host.querySelector('strong')?.textContent).toBe('FM');
  expect(host.querySelector('del')?.textContent).toBe('old');
  expect(host.querySelector('script')).toBeNull();
  expect(host.querySelector('a')?.getAttribute('href')).not.toContain('javascript:');
  expect(host.textContent).toContain('Outputs');
});
