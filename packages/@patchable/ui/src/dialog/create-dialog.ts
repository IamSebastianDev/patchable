import { html, on, type ComponentFragment } from '@grainular/nord';
import { X } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import { connectDialog } from './connect-dialog.directive.js';
import type { DialogController } from './dialog-controller.js';
import './dialog.css';

type DialogBody<T, R> = (props: T, close: (value: R | null) => void) => ComponentFragment;

/** Makes a dialog out of its content. Everything around the content is shared. */
export const createDialog =
  <T, R>(body: DialogBody<T, R>, options: { readonly size?: 'wide' } = {}) =>
  ({ props, caption, close }: DialogController<T, R>) =>
    html`
      <dialog ui-dialog data-size="${options.size ?? 'small'}" ${connectDialog(() => close(null))}>
        <header>
          <h2>${caption}</h2>
          <button
            type="button"
            title="Close"
            data-part="dialog-close"
            ${on('click', () => close(null))}
          >
            ${Icon({ src: X, size: 16 })}
          </button>
        </header>
        <div class="dialog-body">${body(props, close)}</div>
      </dialog>
    `;
