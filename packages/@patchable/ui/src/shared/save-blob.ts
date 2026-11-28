type File = {
  readonly name: string;
  readonly blob: Blob;
};

/** Hands the browser a file to save, which a page can only do through a link. */
export const saveBlob = ({ name, blob }: File) => {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: name });

  link.click();
  URL.revokeObjectURL(url);
};
