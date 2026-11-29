/** A stretch of code, and what it is where that is worth a colour. */
export type Piece = {
  readonly text: string;
  readonly kind?: 'comment' | 'string' | 'number' | 'keyword' | 'given' | undefined;
};

/*
 * Enough to read firmware by, and no parser: what is half typed is still told
 * apart, as a comment or string runs on to where it is closed.
 */
const PATTERN = new RegExp(
  [
    String.raw`(?<comment>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))`,
    String.raw`(?<string>'(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?|\x60(?:\\[\s\S]|[^\x60\\])*\x60?)`,
    String.raw`(?<number>\b\d[\d_]*(?:\.\d*)?(?:e[+-]?\d+)?)`,
    String.raw`(?<keyword>\b(?:break|case|catch|class|const|continue|default|do|else|false|finally|for|function|if|in|let|new|null|of|return|switch|this|throw|true|try|typeof|undefined|var|while)\b)`,
    // What the firmware is given.
    String.raw`(?<given>\b(?:inputs|patched|p|out|state|keep|sampleRate|rising|show|plot|bars|Math)\b)`,
    // Any other name is taken whole, so that nothing is found inside one.
    String.raw`[A-Za-z_$][\w$]*`,
  ].join('|'),
  'g',
);

const kindOf = (groups: Record<string, string | undefined>) =>
  // The names of the groups are the kinds there are.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  Object.entries(groups).find(([, text]) => text !== undefined)?.[0] as Piece['kind'];

/** Code cut into pieces which, put together, are the code again. */
export const highlight = (code: string): readonly Piece[] => {
  const found = [...code.matchAll(PATTERN)];

  const pieces = found.flatMap((match, index) => {
    const before = found[index - 1];
    const from = before ? before.index + before[0].length : 0;

    return [
      { text: code.slice(from, match.index) },
      { text: match[0], kind: kindOf(match.groups!) },
    ];
  });
  const last = found.at(-1);
  const rest = code.slice(last ? last.index + last[0].length : 0);

  return [...pieces, { text: rest }].filter(({ text }) => text !== '');
};
