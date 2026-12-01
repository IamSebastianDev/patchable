import type { AuroraLayoutProps } from '@grainular/aurora';
import { Navigation, renderComponentHost } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import * as v from 'valibot';
import FirstPatchLesson from './first-patch-lesson.component';
import { FirstPatchLessonSchema } from './first-patch-lesson-schema';
import { firstPatchLessons } from './first-patch-lessons';

/** Give the Markdown content to a single lesson island, without the docs outline. */
export default ({ content, meta }: AuroraLayoutProps) => {
  const { lesson } = v.parse(v.object({ lesson: FirstPatchLessonSchema }), meta);
  const index = firstPatchLessons.findIndex(({ id }) => id === lesson);
  const following = firstPatchLessons[index + 1];
  const next = following
    ? { path: following.path, label: 'Next lesson', title: following.title }
    : { path: '/docs/first-patch', label: 'All lessons', title: 'Patching your first rack' };

  return html`
    ${Navigation()}
    <main class="first-patch-layout" data-aurora-transition-content>
      <header class="first-patch-lesson-header">
        <a href="/docs/first-patch"
          >Your first rack · Lesson ${index + 1} of ${firstPatchLessons.length}</a
        >
        <h1>${meta.title}</h1>
      </header>
      ${renderComponentHost({ name: 'FirstPatchLesson', client: true }, FirstPatchLesson, { lesson, next, children: content })}
    </main>
  `;
};
