import { html, on } from '@grainular/nord';
import type { ModuleSpec } from '@patchable/spec';
import { X } from 'lucide';
import { describeModule, type Part } from '../explorer/describe-module.js';
import { Icon } from '../shared/icon.component.js';
import { Markdown } from '../shared/markdown.component.js';
import './quick-reference.css';

type Props = {
  readonly spec: ModuleSpec;
  readonly onClose: () => void;
};

const section = (title: string, parts: readonly Part[]) => html`
  <details class="reference-section" hidden="${parts.length === 0}">
    <summary>
      <span>${title}</span>
      <span class="reference-count">${parts.length}</span>
    </summary>
    <dl>
      ${parts.map(
        ({ name, about, description }) => html`
          <div class="reference-entry">
            <dt>${name}</dt>
            <dd>
              <p class="reference-description" hidden="${!description}">${description ?? ''}</p>
              <p class="reference-detail">${about}</p>
            </dd>
          </div>
        `,
      )}
    </dl>
  </details>
`;

/** A reference stays beside the rack so it can be read while patching. */
export const QuickReference = ({ spec, onClose }: Props) => {
  const { inputs, outputs, controls } = describeModule(spec);
  return html`
    <aside class="quick-reference" data-part="quick-reference" data-chrome>
      <header class="reference-header">
        <div class="min-w-0">
          <p class="reference-eyebrow">Quick reference</p>
          <h2>${spec.name}</h2>
          <p class="reference-maker">${spec.creator}</p>
        </div>
        <button
          type="button"
          class="tool"
          title="Close quick reference"
          data-part="close-reference"
          ${on('click', onClose)}
        >
          ${Icon({ src: X, size: 16 })}
        </button>
      </header>
      <div class="reference-content">
        <div class="reference-intro" hidden="${!spec.description && !spec.manual}">
          <p class="reference-overview" hidden="${!spec.description}">${spec.description ?? ''}</p>
          <div class="quick-reference-markdown" data-part="manual" hidden="${!spec.manual}">
            ${Markdown(spec.manual ?? '')}
          </div>
        </div>
        ${section('Inputs', inputs)} ${section('Outputs', outputs)} ${section('Controls', controls)}
      </div>
    </aside>
  `;
};
