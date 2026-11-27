import { derived, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { ControlModel, JackModel } from '@patchable/editor';
import { Row } from './row.component.js';

type NormalRowProps = {
  readonly jack: JackModel;
  /** The other inputs it could listen to. */
  readonly sources: Grain<ControlModel[]>;
};

/**
 * A normal is a jack, not its name, so this picks among the jacks themselves
 * instead of binding to text.
 */
export const NormalRow = ({ jack, sources }: NormalRowProps) => {
  const pick = ({ target }: Event) => {
    if (!(target instanceof HTMLSelectElement)) return;

    // The first option is none.
    jack.normal.set(sources()[target.selectedIndex - 1]);
  };

  const option = (source: ControlModel) => html`
    <option selected="${derived(jack.normal, (normal) => normal === source)}">${source.id}</option>
  `;

  return Row({
    name: 'normal',
    input: html`<select class="input" data-field="normal" ${on('change', pick)}>
      <option>none</option>
      ${$each(sources).$as(option)}
    </select>`,
  });
};
