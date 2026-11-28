/** The lowest and highest of each column of a sound in turn, to draw it by. */
export const peaks = (data: Float32Array, columns: number) => {
  const out = new Float32Array(columns * 2);

  for (let column = 0; column < columns; column += 1) {
    const from = Math.floor((column * data.length) / columns);
    const to = Math.max(from + 1, Math.floor(((column + 1) * data.length) / columns));
    const share = data.subarray(from, to);

    out[column * 2] = share.reduce((low, value) => Math.min(low, value), 0);
    out[column * 2 + 1] = share.reduce((high, value) => Math.max(high, value), 0);
  }

  return out;
};
