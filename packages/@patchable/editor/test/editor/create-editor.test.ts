import { output } from '@patchable/modules';
import { expect, test } from 'vitest';
import { benchPatch } from '../../src/bench/bench-patch.js';
import { createEditor } from '../../src/editor/create-editor.js';

const SAMPLE_RATE = 48_000;

/** An editor whose test bench renders offline, counting how often it opens audio. */
const offlineEditor = () => {
  const contexts: OfflineAudioContext[] = [];
  const openAudio = () => {
    const context = new OfflineAudioContext(2, SAMPLE_RATE, SAMPLE_RATE);
    contexts.push(context);
    return { context, close: () => undefined };
  };
  const editor = createEditor({ openAudio });
  const tune = () => {
    const [found] = editor.model().controls();
    if (found?.kind !== 'knob') throw new Error('The first control is not a knob');

    return found;
  };

  return { editor, contexts, tune };
};

const listen = async (context: OfflineAudioContext) => {
  const samples = (await context.startRendering()).getChannelData(0);
  const peak = samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
  const crossings = samples.filter(
    (sample, index) => index > 0 && samples[index - 1]! < 0 && sample >= 0,
  ).length;

  return { peak: Math.round(peak * 100) / 100, hertz: Math.round(crossings / 10) * 10 };
};

test('starts on a valid copy of the oscillator', () => {
  const { editor } = offlineEditor();

  expect(editor.spec().name).toBe('Oscillator');
  expect(editor.issues()).toEqual([]);
});

test('plays the module, from wherever its knobs are turned to', async () => {
  const { editor, contexts, tune } = offlineEditor();
  editor.knobValue(tune()).set(220);

  editor.bench.togglePower();

  expect(await listen(contexts[0]!)).toEqual({ peak: 0.2, hertz: 220 });
});

test('turns a knob back to its default when the default changes', () => {
  const { editor, tune } = offlineEditor();
  const value = editor.knobValue(tune());
  value.set(220);

  tune().default.set(880);

  expect(value()).toBe(880);
});

test('keeps playing when only the looks change', () => {
  const { editor, contexts, tune } = offlineEditor();
  editor.bench.togglePower();

  tune().x.set(20);
  tune().label.set('Pitch');

  expect(contexts).toHaveLength(1);
});

test('rebuilds, still powered, when the sound changes', () => {
  const { editor, contexts } = offlineEditor();
  editor.bench.togglePower();

  editor.add('knob');

  expect(contexts).toHaveLength(2);
  expect(editor.bench.powered()).toBe(true);
});

test('leaves the sound alone while the module is invalid, and says why', () => {
  const { editor, contexts, tune } = offlineEditor();
  editor.bench.togglePower();

  tune().max.set(1);

  expect(contexts).toHaveLength(1);
  expect(new Set(editor.issues().map(({ code }) => code))).toEqual(new Set(['invalid-control']));
});

test('selects what it adds, and removes what is selected', () => {
  const { editor } = offlineEditor();

  editor.add('input');
  expect(editor.selection()).toBe(editor.model().controls().at(-1));
  editor.removeSelected();

  editor.insert('biquadFilter');
  expect(editor.selection()).toBe(editor.model().nodes().at(-1));
  editor.removeSelected();

  expect(editor.selection()).toBeUndefined();
  expect(editor.spec().controls).toHaveLength(2);
  expect(editor.spec().nodes).toHaveLength(1);
});

test('opens another module as a fresh model', () => {
  const { editor } = offlineEditor();
  const before = editor.model();

  editor.open('output');

  expect(editor.model()).not.toBe(before);
  expect(editor.spec().name).toBe('Output');
});

test('feeds an input, so that a module with only inputs can be heard', () => {
  expect(benchPatch({ spec: output }).cables).toEqual([
    { from: { module: 'feed', jack: 'out' }, to: { module: 'draft', jack: 'l' } },
  ]);
});
