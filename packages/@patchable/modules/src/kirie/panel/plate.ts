import { kirieBox } from './box.js';

type Corner = {
  readonly left: number;
  readonly top: number;
};

/** The plate under a panel's outputs, which reaches into its lower right. */
export const kiriePlate = ({ left, top }: Corner) =>
  kirieBox({
    id: 'plate',
    corners: [
      [left, top],
      [113, top],
      [113, 360.5],
      [left, 360.5],
    ],
  });
