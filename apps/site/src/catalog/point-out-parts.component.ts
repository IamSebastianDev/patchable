import { html } from '@grainular/nord';
import { pointOutParts } from './point-out-parts.directive';

/** Nothing to see: the one script a module page needs beside its static content. */
export default () => html`<span hidden ${pointOutParts}></span>`;
