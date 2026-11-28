import { combined, derived, type Grain } from '@grainular/grains';
import { needsPower, type CaseSize } from '@patchable/spec';
import { html } from '@grainular/nord';
import { HP, panelHeight, panelWidth } from '../layout/panel-size.js';
import type { RackModule } from '../panel/rack-module.js';
import { caseGeometry } from '../rack/case-geometry.js';
import type { Powering } from './create-powering.js';
import { inletPlace } from './header-places.js';
import { powerable } from './powerable.directive.js';
import './back.css';

type ModuleBoardProps = {
  readonly module: RackModule;
  readonly size: Grain<CaseSize>;
  readonly powering: Powering;
  /** Whether its cable is in a header. */
  readonly plugged: Grain<boolean>;
};

/** The back of a module: its board, what is on it, and where it takes power. */
export const ModuleBoard = ({ module, size, powering, plugged }: ModuleBoardProps) => {
  const { id, spec, at } = module;
  const width = panelWidth(spec.hp);
  const inlet = inletPlace(width, panelHeight(spec.height));
  const height = panelHeight(spec.height);
  const style = derived(
    combined([at, size]),
    ([{ row, x }, current]) =>
      `left: ${x * HP}px; top: ${caseGeometry(current).top(row)}px; width: ${width}px; height: ${height}px`,
  );

  const inletParts = () => html`
    <div
      class="power-header"
      style="left: ${inlet.x}px; top: ${inlet.y}px"
      data-power-end
      data-power-module="${id}"
      data-used="${plugged}"
      ${powerable({ powering, end: { module: id } })}
    ></div>
    <span class="board-caption board-inlet">power</span>
  `;

  return html`
    <section class="board" style="${style}" data-board="${id}" data-height="${spec.height ?? '3u'}">
      <span class="board-name">${spec.label ?? ''}</span>
      <div class="board-chips">
        ${spec.nodes.map(({ type }) => html`<span class="board-chip">${type}</span>`)}
      </div>
      ${needsPower(spec) ? inletParts() : ''}
    </section>
  `;
};
