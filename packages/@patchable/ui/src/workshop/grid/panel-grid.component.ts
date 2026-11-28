import { combined, derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { HP } from '../../layout/panel-size.js';
import { gridStep } from '../../snap/grid-step.js';
import './panel-grid.css';

export const PanelGrid = ({ grid: { shown, step } }: Editor) => html`
  <div
    class="panel-grid"
    data-part="grid"
    hidden="${derived(shown, (on) => !on)}"
    style="${derived(
      combined([step]),
      ([typed]) => `--column: ${HP}px; --row: ${gridStep(typed)}px`,
    )}"
  ></div>
`;
