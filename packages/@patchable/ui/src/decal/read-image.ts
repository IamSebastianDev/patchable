/** Enough for a whole panel on a sharp screen, zoomed in. */
const LONGEST = 768;

/**
 * Turns a dropped or picked file into a data URL a module can carry, drawn anew
 * and no larger than needed. Nothing, for a file that is not a picture.
 */
export const readImage = async (file: Blob) => {
  const bitmap = await createImageBitmap(file).catch(() => undefined);
  if (!bitmap) return;

  const scale = Math.min(1, LONGEST / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return canvas.toDataURL('image/webp', 0.85);
};
