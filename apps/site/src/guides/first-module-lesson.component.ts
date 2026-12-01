import { combined, derived, grain } from '@grainular/grains';
import { $each, html, type Fragment } from '@grainular/nord';
import { BoardPreview, ModulePreview } from '@patchable/ui';
import { LessonSteps, type Following } from '../lesson/lesson-steps.component';
import { firstFilterStages, type Stage } from './first-filter-stages';
import './first-module-lesson.css';

type Props = {
  next: Following;
  children: Fragment;
};

const isStage = (name: string): name is Stage => name in firstFilterStages;

const draw = (stage: Stage) => {
  const { side, spec } = firstFilterStages[stage];

  return side === 'front' ? ModulePreview({ spec, most: 1, within: 240 }) : BoardPreview({ spec });
};

/** The module as it should look by now stays in view beside the instructions. */
export default ({ next, children }: Props) => {
  const step = grain(0);
  const shows = grain<readonly string[]>([]);
  // A step names its stage in the Markdown.
  const stage = derived(combined([step, shows]), ([index, all]) =>
    all.slice(index, index + 1).filter(isStage),
  );

  return html`
    <div class="lesson-workspace" style="--case-width: 19rem; --case-height: 382px">
      <div class="site-panel-well first-module-stage">${$each(stage).$as(draw)}</div>
      ${LessonSteps({ step, next, children, onSteps: shows.set })}
    </div>
  `;
};
