import { grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { createModel, type ControlModel } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import type { Patching } from '../../cable/create-patching.js';
import { controlView } from '../../control/control-view.js';
import { rackHost } from '../../control/rack-host.js';
import type { Bench } from './bench.js';
import { idlePower } from './idle-power.js';
import './bench-rail.css';

/** The room each kind of control takes in the rail. */
const heights: Partial<Record<ControlModel['kind'], number>> = { jack: 36, meter: 88 };
const HEIGHT = 36;
/** Half the width of a column. */
const MIDDLE = 22;

/** A label starts a group: its name, with what belongs to it under it. */
const grouped = (controls: readonly ControlModel[]) => {
  const starts = controls.flatMap((control, at) => (control.kind === 'label' ? [at] : []));

  return starts.map((start, index) => controls.slice(start, starts[index + 1]));
};

type BenchRailProps = {
  readonly bench: Bench;
  readonly patching: Patching;
};

/** The bench's sources and listeners, each under its name, down the left edge of the canvas. */
export const BenchRail = ({ bench: { rail, running }, patching }: BenchRailProps) => {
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
    </div>
  `;
};
