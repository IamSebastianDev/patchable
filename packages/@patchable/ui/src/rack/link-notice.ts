/** Longer links than this are cut short by some chat apps. */
const LONG = 2000;

/** What to say once a link has been copied. */
export const linkNotice = ({ url, left }: { readonly url: string; readonly left: number }) =>
  [
    `Link copied, ${url.length.toLocaleString('en')} characters.`,
    url.length > LONG ? 'Some chat apps cut links this long.' : '',
    left > 0 ? 'Sounds of your own are not in it: export the patch to send those.' : '',
  ]
    .filter(Boolean)
    .join(' ');
