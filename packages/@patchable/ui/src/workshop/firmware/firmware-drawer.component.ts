import { combined, derived, flattened, grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { Editor, NodeModel } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import type { Fault, ManifestRegistry } from '@patchable/spec';
import type { Bench } from '../bench/bench.js';
import { firmwareForm } from './firmware-form.directive.js';
import './firmware.css';
import '../workshop.component.css';

const registry: ManifestRegistry = manifests;

const said = ({ line, message }: Fault) => (line ? `Line ${line} · ${message}` : message);

/**
 * The code of every node that runs some, under the stage, where it stays while
 * the module runs. What is wrong with it is said under it.
 */
export const FirmwareDrawer = ({
  editor,
  bench,
}: {
  editor: Editor;
  bench?: Bench | undefined;
}) => {
  const nodes = flattened(derived(editor.model, (model) => model.nodes));
  const coded = derived(nodes, (all) => all.filter(({ type }) => registry[type]?.code));
  const faults = bench?.faults ?? grain<Readonly<Record<string, Fault>>>({});
  const idle = derived(bench?.running ?? grain(false), (running) => !running);

  const block = (node: NodeModel) => {
    const fault = derived(combined([faults, node.id]), ([all, id]) => all[id]);

    return html`
      <details class="border-line border-t" data-firmware="${node.id}" open>
        <summary
          class="text-muted hover:text-panel-ink cursor-pointer px-3 py-2 text-xs tracking-widest uppercase select-none"
        >
          Firmware · ${node.id}
        </summary>
        <form
          class="grid gap-2 px-3 pb-3"
          ${firmwareForm({ code: node.code, standard: registry[node.type]!.code!.default, fault })}
        >
          <div class="firmware-editor">
            <div class="firmware-lines" data-part="lines"></div>
            <div class="firmware-field">
              <pre class="firmware-paint" data-part="paint"></pre>
              <textarea
                name="code"
                class="firmware-code"
                wrap="off"
                spellcheck="false"
                autocomplete="off"
                data-part="code"
              ></textarea>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <button type="submit" class="tool" data-part="apply">Apply</button>
            <output
              class="text-danger text-xs"
              data-part="fault"
              hidden="${derived(fault, (found) => !found)}"
            >
              ${derived(fault, (found) => (found ? said(found) : ''))}
            </output>
            <span class="text-muted text-xs" hidden="${derived(idle, (off) => !off)}">
              Errors show while the module runs.
            </span>
          </div>
        </form>
      </details>
    `;
  };

  return html`
    <div
      class="bg-surface max-h-1/2 shrink-0 overflow-y-auto"
      data-part="firmware"
      hidden="${derived(coded, (all) => all.length === 0)}"
    >
      ${$each(coded).$as(block)}
    </div>
  `;
};
