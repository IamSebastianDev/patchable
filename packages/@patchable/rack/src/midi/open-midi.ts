import type { MidiSource } from '@patchable/nodes/factories';
import { computerKeys } from './computer-keys.js';

/** What the computer's keys are called among the devices. */
const KEYS = 'Computer keys';

type Hear = Parameters<MidiSource['listen']>[0];

/**
 * The MIDI devices of the page, with the computer's keys as one of them. The
 * browser is only asked for the devices once something listens, which is when it
 * asks whoever sits there for permission.
 */
export const openMidi = (): MidiSource => {
  const listeners = new Set<Hear>();
  const watchers = new Set<() => void>();
  let access: MIDIAccess | undefined;
  let asked = false;
  let refused = false;
  let unplay: (() => void) | undefined;

  const tell = (device: string, bytes: ArrayLike<number>) =>
    listeners.forEach((hear) => hear(device, bytes));

  const inputs = () => [...(access?.inputs.values() ?? [])];

  const heard = ({ target, data }: MIDIMessageEvent) => {
    if (!data || !(target instanceof MIDIInput)) return;

    tell(target.name ?? target.id, data);
  };

  const changed = () => watchers.forEach((watcher) => watcher());

  // Every device is heard, whichever of them there are by now.
  const attach = () => {
    inputs().forEach((input) => {
      // Adding the same listener twice adds it once.
      input.addEventListener('midimessage', heard);
      // A port listened to this way has to be opened by hand.
      void input.open();
    });
    changed();
  };

  const ask = async () => {
    if (asked || !('requestMIDIAccess' in navigator)) return;

    asked = true;
    refused = false;
    try {
      access = await navigator.requestMIDIAccess();
      access.addEventListener('statechange', attach);
      attach();
    } catch {
      // Refused: the computer's keys remain, and it may be asked again.
      asked = false;
      refused = true;
      changed();
    }
  };

  return {
    devices: () => [KEYS, ...inputs().map((input) => input.name ?? input.id)],
    refused: () => refused,
    listen: (hear) => {
      listeners.add(hear);
      unplay ??= computerKeys((bytes) => tell(KEYS, bytes));
      void ask();

      return () => {
        listeners.delete(hear);
        // With nobody listening, typing is only typing.
        if (listeners.size === 0) {
          unplay?.();
          unplay = undefined;
        }
      };
    },
    watch: (watcher) => {
      watchers.add(watcher);

      return () => void watchers.delete(watcher);
    },
  };
};
