import { form, pattern } from '@grainular/forms';
import { html } from '@grainular/nord';
import { moveNode } from '@patchable/editor';
import { ID_PATTERN } from '@patchable/spec';
import { layoutBoard } from '../../board/layout-board.js';
import { NumberRow } from '../rows/number-row.component.js';
import { TextRow } from '../rows/text-row.component.js';
import { syncForm } from '../sync-form.js';
import { isNumber } from '../validators/is-number.js';
import { unusedId } from '../validators/unused-id.js';
import type { NodeFormProps } from './node-form-props.js';

/** What every node has: a name and a place on the board. */
export const NodeBaseForm = ({ editor, id, current }: NodeFormProps) => {
  const { draft, rename } = editor;

  const read = () => {
    const node = current();
    if (!node) return undefined;

    // A node the spec has not placed is shown where the layout put it. The layout
    // needs a valid module, which the spec being edited may not yet be.
    const auto = layoutBoard(draft.preview()).chips.find((chip) => chip.node.id === id);
    return { id, x: node.x ?? auto?.x ?? null, y: node.y ?? auto?.y ?? null };
  };

  const others = () => draft.spec().nodes.flatMap((n) => (n.id === id ? [] : [n.id]));

  const { controls, set, validate } = form(read()!, (schema) => {
    pattern(schema.id, {
      regex: ID_PATTERN,
      message: 'Lowercase letters, digits and _, starting with a letter.',
    });
    unusedId(schema.id, { taken: others, message: 'Another node has this id.' });
    isNumber(schema.x, { message: 'Enter a number.' });
    isNumber(schema.y, { message: 'Enter a number.' });
  });

  const synced = syncForm({
    editor,
    read,
    controls,
    set,
    validate,
    write: {
      id: (to) => rename({ part: 'node', from: id, to }),
      x: (x) => draft.edit(moveNode({ id, x: x!, y: read()!.y! })),
      y: (y) => draft.edit(moveNode({ id, x: read()!.x!, y: y! })),
    },
  });

  return html`
    <div class="grid gap-2" ${synced}>
      ${TextRow({ name: 'id', control: controls.id })}
      ${NumberRow({ name: 'x', control: controls.x })}
      ${NumberRow({ name: 'y', control: controls.y })}
    </div>
  `;
};
