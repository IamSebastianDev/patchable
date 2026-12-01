import { derived, type Grain, type WritableGrain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { ControlModel } from '@patchable/editor';
import { Row } from './row.component.js';
import '../../select/select.css';

type PartRowProps = {
  readonly name: string;
  /** The other control it refers to. */
  readonly value: WritableGrain<ControlModel | undefined>;
  /** Those it could refer to. */
  readonly sources: Grain<ControlModel[]>;
};

/**
 * A reference is to a control, not its name, so this picks among the controls
 * themselves instead of binding to text.
 */
export const PartRow = ({ name, value, sources }: PartRowProps) => {
  const pick = ({ target }: Event) => {
    if (!(target instanceof HTMLSelectElement)) return;

    // The first option is none.
    value.set(sources()[target.selectedIndex - 1]);
  };

  const option = (source: ControlModel) => html`
    <option selected="${derived(value, (picked) => picked === source)}">${source.id}</option>
  `;

  return Row({
    name,
    input: html`<select class="select" data-field="${name}" ${on('change', pick)}>
      <option>none</option>
      ${$each(sources).$as(option)}
    </select>`,
  });
};
