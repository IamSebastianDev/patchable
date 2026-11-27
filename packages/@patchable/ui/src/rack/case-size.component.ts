import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { CaseSize } from '@patchable/spec';
import { Row } from '../inspector/rows/row.component.js';
import '../workshop/workshop.component.css';

type CaseSizeProps = {
  readonly size: Grain<CaseSize>;
  /** The rack refuses to get smaller than what is in it. */
  readonly onResize: (size: CaseSize) => void;
};

/** How wide the case is, in HP, and how many rows it has. */
export const CaseSizeFields = ({ size, onResize }: CaseSizeProps) => {
  const field = (key: keyof CaseSize, name: string) => {
    const change = ({ target }: Event) => {
      if (!(target instanceof HTMLInputElement)) return;

      onResize({ ...size(), [key]: Math.round(target.valueAsNumber) || 1 });
      // What was typed may not be what was granted.
      target.value = String(size()[key]);
    };

    return Row({
      name,
      input: html`<input
        class="input"
        type="number"
        min="1"
        data-field="${key}"
        value="${derived(size, (current) => current[key])}"
        ${on('change', change)}
      />`,
    });
  };

  return html`<div class="grid gap-2">${field('hp', 'hp')} ${field('rows', 'rows')}</div>`;
};
