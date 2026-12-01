import type { AuroraLayoutProps } from '@grainular/aurora';
import { Navigation, renderComponentHost } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import * as v from 'valibot';
import FirstModuleLesson from './first-module-lesson.component';
import { firstModuleLessons } from './first-module-lessons';

/** One part of the module guide: its steps beside the module, without the docs outline. */
export default ({ content, meta }: AuroraLayoutProps) => {
  const { lesson } = v.parse(v.object({ lesson: v.string() }), meta);
  const index = firstModuleLessons.findIndex(({ id }) => id === lesson);
  const following = firstModuleLessons[index + 1];
  const next = following
    ? { path: following.path, label: 'Next part', title: following.title }
    : { path: '/docs/first-module/share', label: 'Share it', title: 'Share your module' };

  return html`
    ${Navigation()}
    <main class="lesson-layout" data-aurora-transition-content>
      <header class="lesson-header">
        <a href="/docs/first-module"
          >Your first module · Part ${index + 1} of ${firstModuleLessons.length}</a
        >
        <h1>${meta.title}</h1>
      </header>
      ${renderComponentHost({ name: 'FirstModuleLesson', client: true }, FirstModuleLesson, { next, children: content })}
    </main>
  `;
};
