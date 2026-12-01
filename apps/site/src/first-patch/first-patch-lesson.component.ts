import { combined, derived, grain } from '@grainular/grains';
import { $each, html, mounted, on, type Fragment } from '@grainular/nord';
import { Icon } from '@patchable/ui';
import { ArrowLeft, ArrowRight } from 'lucide';
import * as v from 'valibot';
import { firstPatchExamples } from './first-patch-examples';
import { FirstPatchLessonSchema } from './first-patch-lesson-schema';
import FirstPatchRack from './first-patch-rack.component';
import './first-patch-lesson.css';

type Props = {
  lesson: string;
  next: { path: string; label: string; title: string };
  children: Fragment;
};

/**
 * The size a lesson's case is drawn at: 15px to a width unit and one full row, in a
 * hairline frame. The stylesheet lays the page out from it, so the first paint is final.
 */
const caseSize = (lesson: string) => {
  // Every lesson's patch says how big its case is.
  const { hp } = firstPatchExamples[v.parse(FirstPatchLessonSchema, lesson)].size!;
  return `--case-width: ${hp * 15 + 2}px; --case-height: 382px`;
};

/** The rack is created once. Step changes only affect the instruction panel below it. */
export default ({ lesson, next, children }: Props) => {
  const step = grain(0);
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
    <div class="first-patch-workspace" style="${caseSize(lesson)}">
      ${FirstPatchRack({ lesson })}
      <div class="first-patch-instructions">
        <div class="first-patch-steps application-content" ${panels}>${children}</div>
        <div class="first-patch-pager">
          <button
            type="button"
            class="first-patch-button"
            data-part="step-back"
            disabled="${first}"
            ${on('click', () => step.set(step() - 1))}
          >
            ${Icon({ src: ArrowLeft, size: 16 })} Back
          </button>
          <div class="first-patch-progress">
            <div class="first-patch-marks">${$each(titles).$as(mark)}</div>
            <span>${position}</span>
          </div>
          <button
            type="button"
            class="first-patch-button"
            data-part="step-forward"
            data-tone="primary"
            data-show="${derived(last, (value) => !value)}"
            ${on('click', () => step.set(step() + 1))}
          >
            Next step ${Icon({ src: ArrowRight, size: 16 })}
          </button>
          <a
            class="first-patch-button"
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
    </div>
  `;
};
