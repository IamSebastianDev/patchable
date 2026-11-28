import type { Editor } from '@patchable/editor';
import type { Bench } from './bench.js';

/** Starts the module as it is now, or stops it to be worked on. */
export const toggleRun = (editor: Editor, { running, start, stop }: Bench) => {
  if (running()) return stop();

  editor.select(undefined);
  start(editor.spec());
};

/** Whether the module has a fault that keeps it from running. */
export const isBroken = (issues: ReturnType<Editor['issues']>) =>
  issues.some(({ severity }) => severity === 'error');
