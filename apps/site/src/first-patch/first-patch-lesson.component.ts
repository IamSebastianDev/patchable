import { grain } from '@grainular/grains';
import { html, type Fragment } from '@grainular/nord';
import * as v from 'valibot';
import { LessonSteps, type Following } from '../lesson/lesson-steps.component';
import { firstPatchExamples } from './first-patch-examples';
import { FirstPatchLessonSchema } from './first-patch-lesson-schema';
import FirstPatchRack from './first-patch-rack.component';

type Props = {
  lesson: string;
  next: Following;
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
export default ({ lesson, next, children }: Props) => html`
  <div class="lesson-workspace" style="${caseSize(lesson)}">
    ${FirstPatchRack({ lesson })} ${LessonSteps({ step: grain(0), next, children })}
  </div>
`;
