import { highlight, type Piece } from './highlight.js';

const span = ({ text, kind }: Piece) => {
  const element = document.createElement('span');
  element.textContent = text;
  if (kind) element.dataset['code'] = kind;

  return element;
};

type Options = {
  readonly code: string;
  /** The line, from 1, that something is wrong with. */
  readonly wrong?: number | undefined;
  readonly paint: Element;
  readonly lines: Element;
};

/** Draws the code in its colours, and a number for each of its lines. */
export const paintCode = ({ code, wrong, paint, lines }: Options) => {
  // A line left empty at the end takes no height unless something follows it.
  paint.replaceChildren(...highlight(code).map(span), '\n ');

  lines.replaceChildren(
    ...code.split('\n').map((_, index) => {
      const number = document.createElement('div');
      number.textContent = String(index + 1);
      if (index + 1 === wrong) number.dataset['wrong'] = '';

      return number;
    }),
  );
};
