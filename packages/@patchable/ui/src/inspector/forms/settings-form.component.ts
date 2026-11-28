import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import type { NodeManifest } from '@patchable/spec';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';

/**
 * Binds a manifest once, and returns the form of its nodes: a field for each
 * input that takes a value, as the manifest describes them.
 */
export const settingsForm =
  ({ inputs }: NodeManifest) =>
  ({ params }: NodeModel) =>
    html`
      ${Object.entries(inputs).flatMap(([name, port]) => {
        if (port.type === 'sig' || port.type === 'sound') return [];
        const value = params[name]!;

        return [
          port.type === 'enum'
            ? PickRow({ name, value, options: ['', ...port.options], empty: 'default' })
            : NumberRow({ name, value, placeholder: port.default }),
        ];
      })}
    `;
