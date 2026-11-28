import { derived } from '@grainular/grains';
import type { Editor } from '@patchable/editor';
import { JsonView } from '../shared/json-view.component.js';

/** The module as JSON, to look at. It is changed on the panel and the board. */
export const Source = ({ editor: { spec } }: { readonly editor: Editor }) =>
  JsonView({ text: derived(spec, (current) => JSON.stringify(current, null, 2)) });
