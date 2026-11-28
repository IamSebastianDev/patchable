import { grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { CableColorPicker } from '../../cable/cable-color-picker.component.js';
import type { MenuItem, RackMenu } from './rack-menu.js';
import { opensAsPopover } from './opens-as-popover.directive.js';
import './context-menu.css';

type ContextMenuProps = RackMenu & { readonly close: () => void };

/** What can be done with whatever was right-clicked. Any choice closes it. */
export const ContextMenu = (props: ContextMenuProps) => {
  const { x, y, title, groups, swatches, close, pointerId } = props;

  const item = ({ label, run, keys, danger, disabled }: MenuItem) => html`
    <button
      type="button"
      class="hover:bg-button data-[danger=true]:text-danger flex w-full cursor-pointer items-center justify-between gap-6 rounded-sm border-0 bg-transparent px-2 py-1.5 text-left text-xs disabled:cursor-default disabled:opacity-40"
      data-menu-item="${label}"
      data-danger="${Boolean(danger)}"
      disabled="${grain(Boolean(disabled))}"
      ${on('click', () => {
        close();
        run();
      })}
    >
      <span>${label}</span>
      <span class="text-muted text-label">${keys ?? ''}</span>
    </button>
  `;

  return html`
    <span class="menu-anchor" style="left: ${x}px; top: ${y}px"></span>
    <div class="context-menu" popover data-part="context-menu" ${opensAsPopover(close, pointerId)}>
      <span class="text-muted px-2 py-1 text-label tracking-widest uppercase">${title}</span>
      ${swatches ? html`<div class="w-56 px-2 py-1">${CableColorPicker(swatches)}</div>` : ''}
      ${groups
        .filter((group) => group.length > 0)
        .map((group) => html`<div class="border-line border-t py-1">${group.map(item)}</div>`)}
    </div>
  `;
};
