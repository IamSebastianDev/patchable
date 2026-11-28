import { DialRow } from '../rows/dial-row.component.js';
import { CapRow } from '../rows/cap-row.component.js';
import { grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ControlModel, ModuleModel, Selection } from '@patchable/editor';
import { ColorRow } from '../rows/color-row.component.js';
import { LightRow } from '../rows/light-row.component.js';
import { NutRow } from '../rows/nut-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { sharedGrain } from '../shared-grain.js';

/** The kinds whose colour is a light; of the others that have one, it is ink. */
const lights = new Set(['knob', 'slider', 'switch', 'button', 'jack', 'led', 'meter', 'display']);

const controls = (items: readonly Selection[]) =>
  items.flatMap((item): ControlModel[] => ('ports' in item ? [] : [item]));

type SeveralFormProps = {
  readonly model: ModuleModel;
  readonly items: readonly Selection[];
};

/** What can be set on all that is chosen at once: only what each of them has. */
export const SeveralForm = ({ model, items }: SeveralFormProps) => {
  const all = controls(items);
  const every = (has: (control: ControlModel) => boolean) =>
    all.length === items.length && all.every(has);

  const colors = all.flatMap((control) => ('color' in control ? [control.color] : []));
  const caps = all.flatMap((control) => ('cap' in control ? [control.cap] : []));
  // Only dials share shapes; a meter's styles are others.
  const dials = all.flatMap((control) =>
    control.kind === 'knob' || control.kind === 'switch' ? [control.style] : [],
  );
  const nuts = all.flatMap((control) => (control.kind === 'jack' ? [control.style] : []));
  const sizes = all.flatMap((control) => ('size' in control ? [control.size] : []));

  const light = every(({ kind }) => lights.has(kind))
    ? LightRow({ value: sharedGrain(colors), of: model.color })
    : '';
  const ink = every((control) => 'color' in control && !lights.has(control.kind))
    ? ColorRow({ value: sharedGrain(colors), tone: 'bg-glow' })
    : '';
  const cap = every((control) => 'cap' in control)
    ? CapRow({ value: sharedGrain(caps), of: model.color })
    : '';
  const dial = every(({ kind }) => kind === 'knob') ? DialRow({ value: sharedGrain(dials) }) : '';
  const nut = every(({ kind }) => kind === 'jack') ? NutRow({ value: sharedGrain(nuts) }) : '';
  const size = every((control) => 'size' in control)
    ? NumberRow({ name: 'size', value: sharedGrain(sizes), placeholder: grain('') })
    : '';

  return html`${size} ${dial} ${nut} ${light} ${cap} ${ink}`;
};
