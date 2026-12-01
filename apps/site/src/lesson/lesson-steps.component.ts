import { combined, derived, grain, type WritableGrain } from '@grainular/grains';
import { $each, html, mounted, on, type Fragment } from '@grainular/nord';
import { Icon } from '@patchable/ui';
import { ArrowLeft, ArrowRight } from 'lucide';
import './lesson.css';

/** Where a lesson leads once its last step is read. */
export type Following = { path: string; label: string; title: string };

type Props = {
  /** Which step shows, which whoever stands beside the steps may follow. */
  readonly step: WritableGrain<number>;
  readonly next: Following;
  readonly children: Fragment;
  /** Told what each step asks to have shown, once the steps are in the page. */
  readonly onSteps?: (shows: readonly string[]) => void;
};

/** A lesson's instructions, one step at a time, with the way back and forth. */
export const LessonSteps = ({ step, next, children, onSteps }: Props) => {
  // The Markdown decides how many steps there are, so they are read once it is in the page.
  const titles = grain<string[]>([]);
  const first = derived(step, (index) => index === 0);
  const last = derived(combined([step, titles]), ([index, all]) => index === all.length - 1);
  const position = derived(combined([step, titles]), ([index, all]) =>
    all.length ? `Step ${index + 1} of ${all.length}` : '',
  );

  const panels = mounted<HTMLElement>((element) => {
    const sections = [...element.querySelectorAll<HTMLElement>('[data-tutorial-step]')];
    titles.set(sections.map((section) => section.querySelector('h2')?.textContent?.trim() ?? ''));
    onSteps?.(sections.map((section) => section.dataset['shows'] ?? ''));
    const reveal = () =>
      sections.forEach((section, index) => {
        section.dataset['active'] = String(index === step());
      });
    reveal();
    element.dataset['ready'] = '';
    return step.subscribe(() => {
      reveal();
      element.scrollTop = 0;
    });
  });

  /** One mark per step: how far along the reader is, and a way straight to any step. */
  const mark = (title: string) => {
    const index = titles().indexOf(title);
    return html`<button
      type="button"
      title="${title}"
      data-state="${derived(step, (current) => (index > current ? 'ahead' : index < current ? 'done' : 'current'))}"
      ${on('click', () => step.set(index))}
    ></button>`;
  };

  return html`
    <div class="lesson-instructions">
      <div class="lesson-steps application-content" ${panels}>${children}</div>
      <div class="lesson-pager">
        <button
          type="button"
          class="lesson-button"
          data-part="step-back"
          disabled="${first}"
          ${on('click', () => step.set(step() - 1))}
        >
          ${Icon({ src: ArrowLeft, size: 16 })} Back
        </button>
        <div class="lesson-progress">
          <div class="lesson-marks">${$each(titles).$as(mark)}</div>
          <span>${position}</span>
        </div>
        <button
          type="button"
          class="lesson-button"
          data-part="step-forward"
          data-tone="primary"
          data-show="${derived(last, (value) => !value)}"
          ${on('click', () => step.set(step() + 1))}
        >
          Next step ${Icon({ src: ArrowRight, size: 16 })}
        </button>
        <a
          class="lesson-button"
          data-part="lesson-forward"
          data-tone="primary"
          data-show="${last}"
          href="${next.path}"
          title="${next.title}"
        >
          ${next.label} ${Icon({ src: ArrowRight, size: 16 })}
        </a>
      </div>
    </div>
  `;
};
