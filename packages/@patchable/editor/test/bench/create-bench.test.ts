import { oscillator, output } from '@patchable/modules';
import { expect, test } from 'vitest';
import { benchPatch } from '../../src/bench/bench-patch.js';
import { createEditor } from '../../src/editor/create-editor.js';
import { moveControl } from '../../src/transform/move-control.js';

const SAMPLE_RATE = 48_000;

/** An editor whose test bench renders offline, counting how often it opens audio. */
const offlineEditor = () => {
  const contexts: OfflineAudioContext[] = [];
  const openAudio = () => {
    const context = new OfflineAudioContext(2, SAMPLE_RATE, SAMPLE_RATE);
    contexts.push(context);
    return { context, close: () => undefined };
  };

  return { editor: createEditor({ openAudio }), contexts };
};

const peakOf = async (context: OfflineAudioContext) => {
  const samples = (await context.startRendering()).getChannelData(0);
  return samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
};

test('listens to the outputs of a module', async () => {
  const { editor, contexts } = offlineEditor();

  editor.bench.togglePower();

  expect(await peakOf(contexts[0]!)).toBeCloseTo(0.2);
});

test('feeds an input, so that a module with only inputs can be heard', () => {
  expect(benchPatch(output).cables).toEqual([
    { from: { module: 'feed', jack: 'out' }, to: { module: 'draft', jack: 'l' } },
  ]);
  expect(benchPatch(oscillator).cables).toHaveLength(1);
});

test('keeps playing when only the looks change', () => {
  const { editor, contexts } = offlineEditor();
  editor.bench.togglePower();

  editor.draft.edit(moveControl({ id: 'tune', x: 20, y: 30 }));

  expect(contexts).toHaveLength(1);
  expect(editor.bench.shown().spec.controls[0]).toMatchObject({ x: 20 });
});

test('rebuilds, still powered, when the sound changes', async () => {
  const { editor, contexts } = offlineEditor();
  editor.bench.togglePower();

  editor.add('knob');

  expect(contexts).toHaveLength(2);
  expect(editor.bench.powered()).toBe(true);
  expect(Object.keys(editor.bench.shown().values)).toEqual(['tune', 'knob1']);
  expect(await peakOf(contexts[1]!)).toBeCloseTo(0.2);
});

test('selects what it adds, and removes what is selected', () => {
  const { editor } = offlineEditor();

  editor.add('input');
  expect(editor.selection()).toEqual({ part: 'control', id: 'in1' });

  editor.removeSelected();
  expect(editor.selection()).toBeUndefined();
  expect(editor.draft.spec().controls.map(({ id }) => id)).toEqual(['tune', 'out']);
});

test('keeps a control selected under its new name', () => {
  const { editor } = offlineEditor();
  editor.select({ part: 'control', id: 'tune' });

  editor.rename({ part: 'control', from: 'tune', to: 'pitch' });

  expect(editor.selection()).toEqual({ part: 'control', id: 'pitch' });
});

test('adds a node, selects it and removes it again', () => {
  const { editor } = offlineEditor();

  editor.insert('biquadFilter');
  expect(editor.selection()).toEqual({ part: 'node', id: 'biquadfilter1' });

  editor.removeSelected();
  expect(editor.draft.spec().nodes).toHaveLength(1);
});
