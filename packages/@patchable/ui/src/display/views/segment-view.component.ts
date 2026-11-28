import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { TextView } from '@patchable/spec';
import { glyphs } from './segments.js';
import './segment-view.component.css';

/** More cells than any display is wide: what does not fit is cut off. */
const CELLS = 24;

/**
 * One character's place: fourteen segments and a dot, in a cell 10 wide and 18
 * high, all of them there and the lit ones bright. They are written out in the one
 * template, as only then are they parsed as SVG.
 */
const cell = (view: Grain<TextView>) => (at: number) => {
  const lit = derived(view, ({ text }) => glyphs[(text[at] ?? '').toUpperCase()] ?? '');
  const on = (segment: string) => derived(lit, (all) => all.includes(segment));

  return html`
    <svg viewBox="0 0 10 18" data-cell="${lit}">
      <path d="M2.2 1.5H7.8" data-lit="${on('a')}"></path>
      <path d="M8.5 2.2V8.3" data-lit="${on('b')}"></path>
      <path d="M8.5 9.7V15.8" data-lit="${on('c')}"></path>
      <path d="M2.2 16.5H7.8" data-lit="${on('d')}"></path>
      <path d="M1.5 9.7V15.8" data-lit="${on('e')}"></path>
      <path d="M1.5 2.2V8.3" data-lit="${on('f')}"></path>
      <path d="M2.2 9H4.3" data-lit="${on('g')}"></path>
      <path d="M5.7 9H7.8" data-lit="${on('G')}"></path>
      <path d="M2.9 3.2L4.1 7.2" data-lit="${on('h')}"></path>
      <path d="M5 2.8V7.6" data-lit="${on('i')}"></path>
      <path d="M7.1 3.2L5.9 7.2" data-lit="${on('j')}"></path>
      <path d="M4.1 10.8L2.9 14.8" data-lit="${on('k')}"></path>
      <path d="M5 10.4V15.2" data-lit="${on('l')}"></path>
      <path d="M5.9 10.8L7.1 14.8" data-lit="${on('m')}"></path>
      <path d="M5 16.5h0.01" data-lit="${on('.')}"></path>
    </svg>
  `;
};

/** Text in letters of fourteen segments, from the left, as such displays show it. */
export const SegmentDrawing = (view: Grain<TextView>) => html`
  <output class="segments">${Array.from({ length: CELLS }, (_, at) => cell(view)(at))}</output>
`;
