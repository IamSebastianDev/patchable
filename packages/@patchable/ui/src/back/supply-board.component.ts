import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { supplyIn } from '@patchable/spec';
import { HP, panelWidth } from '../layout/panel-size.js';
import type { RackModule } from '../panel/rack-module.js';
import { caseGeometry } from '../rack/case-geometry.js';
import type { Powering } from './create-powering.js';
import { headerPlaces } from './header-places.js';
import { powerable } from './powerable.directive.js';
import './back.css';

type SupplyBoardProps = {
  readonly module: RackModule;
  readonly powering: Powering;
  readonly wired: Grain<readonly string[]>;
};

/** The back of a supply: a header for each module it can feed. */
export const SupplyBoard = ({ module, powering, wired }: SupplyBoardProps) => {
  const { id, spec, at } = module;
  const width = panelWidth(spec.hp);
  const places = headerPlaces({ width, headers: supplyIn(spec)!.headers });
  const style = derived(
    at,
    ({ row, x }) => `left: ${x * HP}px; top: ${caseGeometry.top(row)}px; width: ${width}px`,
  );
  const used = derived(wired, (all) => `${all.filter(Boolean).length}/${places.length}`);

  return html`
    <section class="board" style="${style}" data-board="${id}">
      <span class="board-name">${spec.title ?? spec.name}</span>
      ${places.map(
        ({ x, y }, header) => html`
          <div
            class="power-header"
            style="left: ${x}px; top: ${y}px"
            data-power-end
            data-power-header="${header}"
            data-used="${derived(wired, (all) => Boolean(all[header]))}"
            ${powerable({ powering, end: { header } })}
          ></div>
        `,
      )}
      <span class="board-caption" data-part="headers-used">${used}</span>
    </section>
  `;
};
