import { combined, derived } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { Play, Square } from 'lucide';
import { Icon } from '../../shared/icon.component.js';
import type { Bench } from './bench.js';

/** Runs the module on the bench, or stops it to be worked on; under it, what it would draw. */
export const RunButton = ({
  editor,
  bench,
}: {
  readonly editor: Editor;
  readonly bench: Bench;
}) => {
  const { running, start, stop, draw } = bench;
  const broken = derived(editor.issues, (issues) =>
    issues.some(({ severity }) => severity === 'error'),
  );

  const toggle = () => {
    if (running()) return stop();

    editor.select(undefined);
    start(editor.spec());
  };

  return html`
    <button
      type="button"
      class="border-button-edge bg-button text-panel-ink hover:border-accent hover:text-accent data-[on=true]:border-accent data-[on=true]:text-accent grid size-9 cursor-pointer place-items-center rounded-full border p-0 disabled:cursor-default disabled:opacity-40"
      title="Run the module, or stop to edit it"
      data-part="run"
      data-on="${running}"
      disabled="${derived(combined([broken, running]), ([cannot, runs]) => cannot && !runs)}"
      ${on('click', toggle)}
    >
      <span class="grid" hidden="${running}">${Icon({ src: Play, size: 16 })}</span>
      <span class="grid" hidden="${derived(running, (runs) => !runs)}">
        ${Icon({ src: Square, size: 16 })}
      </span>
    </button>
    <span class="text-muted text-label whitespace-nowrap" data-part="draw">
      ${derived(editor.spec, (spec) => `${draw(spec)} mA`)}
    </span>
  `;
};
