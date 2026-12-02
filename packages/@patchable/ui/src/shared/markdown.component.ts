import { $unsafeHtml, html } from '@grainular/nord';
import { micromark } from 'micromark';
import { gfm, gfmHtml } from 'micromark-extension-gfm';

/** A module author's Markdown, with raw HTML and unsafe URLs left disabled. */
export const Markdown = (source: string) =>
  html`${$unsafeHtml(micromark(source, { extensions: [gfm()], htmlExtensions: [gfmHtml()] }))}`;
