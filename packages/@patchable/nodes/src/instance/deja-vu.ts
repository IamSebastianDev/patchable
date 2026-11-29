/*
 * A history of throws that may come round again, as source for a processor. Up to
 * the middle, `deja` is the chance that a step keeps what it had, so that at the
 * middle the loop is locked. Past it nothing is new, and it is the chance that a
 * step is taken from somewhere else in the loop, until at the top they come in any
 * order. Switched off, every throw is new.
 */
export const dejaVu = `
  const dejaVu = () => ({
    held: Array.from({ length: 16 }, () => Math.random()),
    at: -1,
    draw(deja, length, looped) {
      const long = Math.max(1, Math.round(length));
      this.at = (this.at + 1) % long;
      const back = looped ? deja : 0;
      if (back <= 0.5) {
        if (Math.random() >= back * 2) this.held[this.at] = Math.random();
        return this.held[this.at];
      }
      const jumps = Math.random() < (back - 0.5) * 2;
      return this.held[jumps ? Math.floor(Math.random() * long) : this.at];
    },
  });
`;
