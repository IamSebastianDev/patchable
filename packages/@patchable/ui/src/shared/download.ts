type File = {
  readonly name: string;
  readonly text: string;
};

/** Hands the browser a file to save, which a page can only do through a link. */
export const download = ({ name, text }: File) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: name });

  link.click();
  URL.revokeObjectURL(url);
};
