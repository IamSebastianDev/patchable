/** Fails at startup, not on first use, when the page and the script disagree. */
export const getElement = <T extends Element>(id: string, type: new () => T) => {
  const found = document.getElementById(id);
  if (!(found instanceof type)) throw new Error(`Missing element #${id}`);

  return found;
};
