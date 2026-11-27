import type { WritableGrain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Control as ControlSpec } from '@patchable/spec';
import type { Patching } from '../cable/create-patching.js';
import { Jack } from '../jack/jack.component.js';
import { Knob } from '../knob/knob.component.js';

type ControlProps = {
  readonly module: string;
  readonly patching: Patching;
  readonly control: ControlSpec;
  readonly value: WritableGrain<number> | undefined;
  readonly x: number;
  readonly y: number;
};

/**
 * Picks the component for a kind of control. Kinds the rack cannot play yet are
 * left blank.
 */
export const Control = ({ module, patching, control, value, x, y }: ControlProps) => {
  const { id, label = id } = control;

  switch (control.kind) {
    case 'jack':
      return Jack({ label, dir: control.dir, plug: { module, jack: id }, patching, x, y });

    case 'knob':
    case 'slider': {
      const { min, max, curve, default: initial } = control;
      return Knob({ label, value: value!, min, max, curve, initial, x, y });
    }

    default:
      return html``;
  }
};
