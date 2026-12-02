import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { supplyIn } from '@patchable/spec';
import { ModulePreview } from '../catalog/module-preview.component.js';
import { DEFAULT_HP } from '../layout/panel-size.js';
import type { ModuleChoice } from '../rack/module-choice.js';
import { describeModule, type Part } from './describe-module.js';

export type ModuleActions = {
  readonly onAdd: (choice: ModuleChoice) => void;
  readonly onOpen: (choice: ModuleChoice) => void;
  readonly onExport: (choice: ModuleChoice) => void;
  readonly onDelete: (choice: ModuleChoice) => void;
};

type ModuleDetailsProps = ModuleActions & {
  readonly choice: ModuleChoice;
  readonly onReference: () => void;
  /** How many mA it draws. */
  readonly draw: number;
  /** How many of it are in the rack. */
  readonly racked: Grain<number>;
};

const section = (title: string, parts: readonly Part[]) => html`
  <section class="grid gap-1.5" data-parts="${title}" hidden="${parts.length === 0}">
    <h3 class="text-muted text-xs font-bold tracking-wider uppercase">${title}</h3>
    <dl class="explorer-parts">
      ${parts.map(
        ({ name, about, description }) =>
          html`<div>
            <dt>${name}</dt>
            <dd>
              <p class="text-panel-ink m-0" hidden="${!description}">${description ?? ''}</p>
              ${about}
            </dd>
          </div>`,
      )}
    </dl>
  </section>
`;

/** Everything about one module, and what can be done with it. */
export const ModuleDetails = (props: ModuleDetailsProps) => {
  const { choice, draw, racked, onAdd, onOpen, onExport, onDelete, onReference } = props;
  const { spec, custom, linked = false } = choice;
  // One of the library, which can be opened as itself and deleted.
  const saved = custom && !linked;
  const origin = linked ? 'from your folder' : custom ? 'yours' : 'built in';
  const { inputs, outputs, controls } = describeModule(spec);
  const supply = supplyIn(spec);
  const size = `${spec.hp ?? DEFAULT_HP} HP · ${(spec.height ?? '3u').toUpperCase()}`;
  const power = supply
    ? `Supplies ${supply.capacity} mA, ${supply.headers} headers`
    : `Draws ${draw} mA`;
  const builtFrom = [...new Set(spec.nodes.map(({ type }) => type))].join(', ');

  return html`
    <!-- Beside each other where there is room, as below the shelf on a narrow page. -->
    <article class="flex flex-wrap items-start gap-4" data-details="${spec.name}">
      <div class="bg-textured grid flex-auto place-items-center rounded-md p-4">
        ${ModulePreview({ spec, most: 1, within: 300 })}
      </div>
      <div class="grid flex-1 basis-72 content-start gap-4">
        <header class="grid gap-1.5">
          <h2 class="text-base font-bold">${spec.name}</h2>
          <p class="text-muted text-xs">${spec.creator}</p>
          <p class="text-muted text-xs">
            ${spec.category || 'Uncategorized'} · ${size} · ${power} · ${origin}
          </p>
          <p class="text-sm leading-relaxed">${spec.description ?? ''}</p>
          <p class="text-muted text-xs" data-part="tags" hidden="${!spec.tags?.length}">
            Tags: ${spec.tags?.join(', ') ?? ''}
          </p>
        </header>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" class="tool" data-action="add" ${on('click', () => onAdd(choice))}>
            Add to rack
          </button>
          <button type="button" class="tool" data-action="reference" ${on('click', onReference)}>
            Quick reference
          </button>
          <button
            type="button"
            class="tool"
            data-action="open"
            ${on('click', () => onOpen(choice))}
          >
            ${saved ? 'Open in workshop' : 'Open a copy in workshop'}
          </button>
          <button
            type="button"
            class="tool"
            data-action="export"
            ${on('click', () => onExport(choice))}
          >
            Export
          </button>
          <button
            type="button"
            class="tool"
            data-action="delete"
            data-danger="true"
            hidden="${!saved}"
            ${on('click', () => onDelete(choice))}
          >
            Delete
          </button>
          <span class="text-muted text-xs" data-part="racked">
            ${derived(racked, (count) => (count ? `${count} in the rack` : ''))}
          </span>
        </div>
        ${section('Inputs', inputs)} ${section('Outputs', outputs)} ${section('Controls', controls)}
        <p class="text-muted text-xs" hidden="${!builtFrom}">Built from: ${builtFrom}</p>
      </div>
    </article>
  `;
};
