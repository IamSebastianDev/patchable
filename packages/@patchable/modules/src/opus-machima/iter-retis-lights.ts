/** Four pads of one colour; the four channel banks shine behind the same caps. */
export const iterRetisLights = `// @in1 Enabled steps
// @in2 Selection
// @in3 Channel
// @in4 Position
// @p1 Own channel
// @p2 First pad
// @p3 Select
return () => {
  const own = Math.round(p[0]);
  const first = Math.round(p[1]);
  if (Math.round(inputs[2]) !== own) return;

  const bits = Math.round(inputs[0] * 65536);
  const selected = Math.round(inputs[1] * 16);
  const position = Math.round(inputs[3] * 16);
  for (let offset = 0; offset < 4; offset += 1) {
    const pad = first + offset;
    const enabled = ((bits >> pad) & 1) === 1;
    const playing = position === pad;
    const editing = p[2] > 0.5 && selected === pad;
    const light = playing ? 1 : enabled ? 0.35 : 0;
    out[offset] = editing ? 0.7 : light;
  }
};
`;
