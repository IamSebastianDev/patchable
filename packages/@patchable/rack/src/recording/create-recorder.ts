import { grain, readonly } from '@grainular/grains';
import { recordOutput } from '@patchable/nodes/factories';

/** One take at a time of what a context plays, handed on once it is stopped. */
export const createRecorder = (onRecorded: (file: Blob) => void) => {
  const recording = grain(false);
  let take: ReturnType<typeof recordOutput> | undefined;

  const stop = () => {
    const file = take?.stop();
    take = undefined;
    recording.set(false);
    if (file) onRecorded(file);
  };

  /** Starts a take, or ends the one running. Without sound there is none to start. */
  const toggle = (context: BaseAudioContext | undefined) => {
    if (take) return stop();
    if (!context) return;

    take = recordOutput(context);
    recording.set(true);
  };

  return { recording: readonly(recording), toggle, stop };
};
