/** A number being typed is often not one yet, such as `` or `-`. */
export const parseNumber = (text: string) => {
  const number = text.trim() === '' ? Number.NaN : Number(text);

  return Number.isFinite(number) ? number : undefined;
};
