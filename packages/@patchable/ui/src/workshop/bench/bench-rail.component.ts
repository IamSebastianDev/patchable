import type { DisplayStyle } from '@patchable/spec';
import { derived, grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { createModel, type ControlModel, type Editor } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import { Display } from '../../display/display.component.js';
import type { Patching } from '../../cable/create-patching.js';
import { controlView } from '../../control/control-view.js';
import { rackHost } from '../../control/rack-host.js';
import type { Bench } from './bench.js';
import { idlePower } from './idle-power.js';
import './bench-rail.css';

/** The room each kind of control takes in the rail. */
const heights: Partial<Record<ControlModel['kind'], number>> = { jack: 36, meter: 82 };
const HEIGHT = 36;
/** Half the width of a column. */
const MIDDLE = 22;

/** A label starts a group: its name, with what belongs to it under it. */
const grouped = (controls: readonly ControlModel[]) => {
  const starts = controls.flatMap((control, at) => (control.kind === 'label' ? [at] : []));

  return starts.map((start, index) => controls.slice(start, starts[index + 1]));
};

type BenchRailProps = {
  readonly editor: Editor;
  readonly bench: Bench;
  readonly patching: Patching;
};

/**
 * The bench's sources and listeners, each under its name, down the left edge of the
 * canvas, and at the foot what the module would draw in a rack.
 */
export const BenchRail = ({ editor, bench, patching }: BenchRailProps) => {
  const { rail, running, draw } = bench;
  const drawn = derived(editor.spec, (spec) => String(draw(spec)));
  const model = createModel({ spec: rail.spec, manifests });
  const host = rackHost({ module: rail, patching, power: idlePower });

  const placed = (control: ControlModel) => {
    if (control.kind === 'label') {
      return html`<span class="text-muted text-label uppercase">${control.text}</span>`;
    }

    const height = heights[control.kind] ?? HEIGHT;
    const at = grain({ x: MIDDLE, y: height / 2 });

    return html`<div class="relative w-11" style="height: ${height}px">
      ${controlView(control.kind, { control, at, host })}
    </div>`;
  };

  return html`
    <div class="bench-rail" data-part="bench" data-running="${running}" data-finish="machined">
      ${grouped(model.controls()).map(
        (group) => html`<div class="bench-group">${group.map(placed)}</div>`,
      )}
      <div class="bench-group" title="What the module would draw in a rack">
        <span class="text-muted text-label">mA</span>
        <div class="relative h-6 w-11" data-part="draw">
          ${Display({
            view: derived(drawn, (text) => ({ kind: 'text' as const, text })),
            size: grain(40),
            height: grain<number | undefined>(undefined),
            look: grain<DisplayStyle | undefined>(undefined),
            style: grain('left: 22px; top: 12px'),
          })}
        </div>
      </div>
    </div>
  `;
};
