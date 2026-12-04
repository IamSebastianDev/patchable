import { html } from '@grainular/nord';
import type { KeptRack } from '@patchable/spec';
import { ModulePreview } from '../catalog/module-preview.component.js';
import { DEFAULT_HP, HP, PANEL_HEIGHT, UTILITY_HEIGHT } from '../layout/panel-size.js';
import type { PatchModule } from './patch-module.js';

type Options = {
  readonly rack: KeptRack;
  readonly modules: readonly PatchModule[];
};

/** A silent view of the saved layout. Missing panels keep a place in their row. */
export const PatchPreview = ({ rack, modules }: Options) => {
  // Old patch files can omit places; lay those panels after the last in their row.
  const ends = new Map<number, number>();
  const places = rack.modules.map(({ source, at }) => {
    const row = at?.row ?? 0;
    const x = at?.x ?? ends.get(row) ?? 0;
    const width = modules.find((module) => module.source === source)?.spec?.hp ?? DEFAULT_HP;
    ends.set(row, x + width);
    return { source, row, x };
  });
  const hp =
    rack.size?.hp ??
    Math.max(
      1,
      ...places.map(
        ({ source, x }) =>
          x + (modules.find((module) => module.source === source)?.spec?.hp ?? DEFAULT_HP),
      ),
    );
  const rows = rack.size?.rows ?? Math.max(1, ...places.map(({ row }) => row + 1));
  const zoom = Math.min(0.55, 460 / (hp * HP));

  return html`
    <div class="patch-preview" data-part="patch-preview">
      <div style="width: ${hp * HP}px; zoom: ${zoom}" inert>
        ${Array.from(
          { length: rows },
          (_, row) => html`
            <div
              class="patch-preview-row"
              style="height: ${rack.size?.utility?.includes(row) ? UTILITY_HEIGHT : PANEL_HEIGHT}px"
            >
              ${places
                .filter((place) => place.row === row)
                .map(({ source, x }) => {
                  const module = modules.find((part) => part.source === source);
                  return html`
                    <div class="patch-preview-panel" style="left: ${x * HP}px">
                      ${
                        module?.spec
                          ? ModulePreview({ spec: module.spec, most: 1, within: hp * HP })
                          : html`<div
                              class="patch-preview-missing"
                              style="width: ${DEFAULT_HP * HP}px; height: ${rack.size?.utility?.includes(row) ? UTILITY_HEIGHT : PANEL_HEIGHT}px"
                            >
                              ${module?.name ?? source}<span>Missing</span>
                            </div>`
                      }
                    </div>
                  `;
                })}
            </div>
          `,
        )}
      </div>
    </div>
  `;
};
