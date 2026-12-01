import { $unsafeHtml, mount } from '@grainular/nord';
import { afterEach, expect, test, vi } from 'vitest';
import '@patchable/ui/theme.css';
import FirstModuleLesson from '../../src/guides/first-module-lesson.component';
import '../../src/site.css';

let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  document.body.replaceChildren();
});

const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const drawn = (selector: string) => document.querySelectorAll(selector).length;
const forward = () => find('[data-part="step-forward"]').click();

test('shows the module as each step leaves it', async () => {
  const children = $unsafeHtml(`<div data-aurora-content>
    <section data-tutorial-step data-shows="blank"><h2>Start</h2></section>
    <section data-tutorial-step data-shows="panel"><h2>Panel</h2></section>
    <section data-tutorial-step data-shows="wired"><h2>Wire</h2></section>
  </div>`);
  const next = { path: '/docs/first-module/circuit', label: 'Next part', title: 'Circuit' };
  dispose = mount(() => FirstModuleLesson({ next, children }), { to: document.body });

  await vi.waitFor(() => expect(find('.lesson-steps').dataset['ready']).toBe(''));
  await vi.waitFor(() => expect(drawn('.first-module-stage [data-module]')).toBe(1));
  expect(drawn('.first-module-stage [data-jack]')).toBe(0);

  forward();
  await vi.waitFor(() => expect(drawn('.first-module-stage [data-jack]')).toBe(3));

  forward();
  await vi.waitFor(() => expect(drawn('.first-module-stage [data-chip]')).toBe(2));
});
