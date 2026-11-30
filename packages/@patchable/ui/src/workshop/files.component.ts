import { derived, grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { Issue } from '@patchable/spec';
import { download } from '../shared/download.js';
import { mayLeave } from './may-leave.js';
import type { WorkshopProps } from './workshop-props.js';
import './workshop.component.css';

const Refusal = ({ path, message }: Issue) => html`
  <li class="text-danger text-xs">${path ? `${path}: ` : ''}${message}</li>
`;

/** Modules are kept as files: there is nowhere else for them to live. */
export const Files = ({ editor, onSave, mayImport = async () => true }: WorkshopProps) => {
  /** Why the last file was not taken. */
  const refused = grain<Issue[]>([]);
  const broken = derived(editor.issues, (issues) =>
    issues.some(({ severity }) => severity === 'error'),
  );

  const read = async ({ target }: Event) => {
    if (!(target instanceof HTMLInputElement)) return;

    const [file] = target.files ?? [];
    if (!file) return;

    const text = await file.text();
    // So that choosing the same file again is a change again.
    target.value = '';
    // Asked before anything about what is open, which a no leaves untouched.
    if (!(await mayImport(text))) return;
    if (!(await mayLeave({ editor, onSave }))) return;

    const issues = editor.importModule(text);
    refused.set(issues.filter(({ severity }) => severity === 'error'));
  };

  const save = () => {
    const file = editor.exportModule();
    if (file) download(file);
  };

  return html`
    <div class="grid gap-2">
      <div class="grid grid-cols-2 gap-2">
        <label class="tool relative flex items-center justify-center">
          Import…
          <input
            class="sr-only"
            type="file"
            accept=".json,application/json"
            data-part="import"
            ${on('change', (event) => void read(event))}
          />
        </label>
        <button
          type="button"
          class="tool disabled:cursor-not-allowed disabled:opacity-40"
          data-part="export"
          disabled="${broken}"
          ${on('click', save)}
        >
          Export
        </button>
      </div>
      <p class="text-muted text-xs" hidden="${derived(broken, (is) => !is)}" data-part="no-export">
        Fix the problems below to export.
      </p>
      <p class="text-danger text-xs" hidden="${derived(refused, ({ length }) => length === 0)}">
        That file was not imported:
      </p>
      <ul class="grid gap-1" data-part="refused">
        ${$each(refused).$as(Refusal)}
      </ul>
    </div>
  `;
};
