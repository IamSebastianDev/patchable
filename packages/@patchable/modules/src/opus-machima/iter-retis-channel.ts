/** Each channel owns its notes, draft and held pitch; selection only chooses what is edited. */
export const iterRetisChannel = `// @in1 Pads 1–4
// @in2 Pads 5–8
// @in3 Pads 9–12
// @in4 Pads 13–16
// @in5 Position
// @in6 Gate
// @in7 Channel
// @p1 Tune
// @p2 Select
// @p3 Own channel
// @out1 CV
// @out2 Gate
// @out3 Enabled steps
// @out4 Selected pad
const roots = [0, 7, 12, 19];
let editing = Boolean(keep.draft);
let selected = 0;
let previousTune = p[0] - 36;
let previousChannel = -1;

// Every channel observes releases; only the chosen one acts on a press.
const editPads = (choosing) => {
  let changedPad = false;
  for (let row = 0; row < 4; row += 1) {
    const pads = Math.round(inputs[row]);
    for (let column = 0; column < 4; column += 1) {
      const pad = row * 4 + column;
      const pressed = rising(pad, (pads >> column) & 1);
      if (!pressed || !choosing) continue;

      if (editing) {
        selected = pad;
        changedPad = true;
        continue;
      }
      keep.enabled ^= 1 << pad;
    }
  }
  return changedPad;
};

let pitch = 0;
let previousPosition = -1;
const playStep = () => {
  const position = Math.round(inputs[4] * 16);
  const pulse = inputs[5] > 0.5;
  const enabled = position >= 0 && ((keep.enabled >> position) & 1) === 1;
  // Every transport pulse enters a different step. Sample its note once, then
  // hold it throughout a rest.
  // Committing does not retrigger a gate or retune an already sounding note.
  if (enabled && position !== previousPosition) {
    pitch = keep.notes[position] / 12;
  }
  previousPosition = position;

  out[0] = pitch;
  out[1] = Number(enabled && pulse);
};

return () => {
  const own = Math.round(p[2]);
  keep.notes ??= new Array(16).fill(roots[own]);
  keep.enabled ??= 0x1111;
  const channel = Math.round(inputs[6]);
  const choosing = channel === own;
  const select = p[1] > 0.5;
  const tune = p[0] - 36;
  const changedMode = select !== editing;
  const changedChannel = channel !== previousChannel;

  // A draft is saved too, so reopening a rack in Select keeps the pending edits.
  if (changedMode) {
    if (select) keep.draft = keep.notes.slice();
    if (!select) {
      keep.notes = keep.draft;
      delete keep.draft;
    }
    editing = select;
  }

  const changedPad = editPads(choosing);
  // Only an actual turn writes a pitch. Picking a pad or changing the channel
  // leaves its remembered note alone; the knob's note readout says what a turn writes.
  if (editing && choosing && !changedMode && !changedChannel && !changedPad && tune !== previousTune) {
    keep.draft[selected] = Math.round(tune);
  }
  previousTune = tune;
  previousChannel = channel;

  playStep();
  // Normalised exact binary fractions survive both firmware's output limit and
  // the audio graph. The lamp decoders recover all sixteen enabled bits.
  out[2] = keep.enabled / 65536;
  out[3] = selected / 16;
};
`;
