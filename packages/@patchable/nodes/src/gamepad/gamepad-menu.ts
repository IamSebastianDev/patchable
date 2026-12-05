import type { MenuView } from '@patchable/spec';

type Options = {
  readonly devices: readonly string[];
  readonly device: string;
};

/** The menu of a gamepad node: which controller it listens to. */
export const gamepadMenu = ({ devices, device }: Options): MenuView => {
  // One that is chosen and gone stays listed, and says so.
  const gone = device !== 'first' && !devices.includes(device);
  // The browser keeps a controller to itself until one of its buttons is pressed.
  const first = devices.length > 0 ? 'First found' : 'Press a button';

  return {
    kind: 'menu',
    items: [
      {
        id: 'device',
        label: 'Pad',
        value: device,
        options: [
          { value: 'first', label: first },
          ...devices.map((value) => ({ value, label: value })),
          ...(gone ? [{ value: device, label: `${device} (missing)` }] : []),
        ],
      },
    ],
  };
};
