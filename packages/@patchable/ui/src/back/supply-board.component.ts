import { combined, derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { supplyIn, type Wiring, type CaseSize } from '@patchable/spec';
import { HP, panelHeight, panelWidth } from '../layout/panel-size.js';
import type { RackModule } from '../panel/rack-module.js';
import { caseGeometry } from '../rack/case-geometry.js';
import type { Powering } from './create-powering.js';
import { headerPlaces } from './header-places.js';
import { powerable } from './powerable.directive.js';
import './back.css';

type SupplyBoardProps = {
  readonly module: RackModule;
  readonly size: Grain<CaseSize>;
  readonly powering: Powering;
  readonly wired: Grain<Wiring>;
};

/** The back of a supply: a header for each module it can feed. */
export const SupplyBoard = ({ module, size, powering, wired }: SupplyBoardProps) => {
  const { id, spec, at } = module;
  const width = panelWidth(spec.hp);
  const height = panelHeight(spec.height);
  const places = headerPlaces({ width, height, headers: supplyIn(spec)!.headers });
  const style = derived(
    combined([at, size]),
    ([{ row, x }, current]) =>
      `left: ${x * HP}px; top: ${caseGeometry(current).top(row)}px; width: ${width}px; height: ${height}px`,
  );
  const own = derived(wired, (all) => all[id] ?? []);
  const used = derived(own, (all) => `${all.filter(Boolean).length}/${places.length}`);

  return html`
    <section class="board" style="${style}" data-board="${id}">
      <span class="board-name">${spec.label ?? ''}</span>
      ${places.map(
        ({ x, y }, header) => html`
          <div
            class="power-header"
            style="left: ${x}px; top: ${y}px"
            data-power-end
            data-power-supply="${id}"
            data-power-header="${header}"
            data-used="${derived(own, (all) => Boolean(all[header]))}"
            ${powerable({ powering, end: { supply: id, header } })}
          ></div>
        `,
      )}
      <span class="board-caption" data-part="headers-used">${used}</span>
    </section>
  `;
};
