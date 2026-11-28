import type { MenuView } from '@patchable/spec';

type Options = {
  readonly devices: readonly string[];
  readonly device: string;
  readonly channel: string;
};

const CHANNELS = Array.from({ length: 16 }, (_, index) => String(index + 1));

const same = (value: string) => ({ value, label: value });

/** The menu of a MIDI node: which device it hears, and on which channel. */
export const midiMenu = ({ devices, device, channel }: Options): MenuView => {
  // One that is chosen and gone stays listed, and says so.
  const gone = device !== 'all' && !devices.includes(device);

  return {
    kind: 'menu',
    items: [
      {
        id: 'device',
        label: 'In',
        value: device,
        options: [
          { value: 'all', label: 'All devices' },
          ...devices.map(same),
          ...(gone ? [{ value: device, label: `${device} (missing)` }] : []),
        ],
      },
      {
        id: 'channel',
        label: 'Ch',
        value: channel,
        options: [{ value: 'all', label: 'All' }, ...CHANNELS.map(same)],
      },
    ],
  };
};
