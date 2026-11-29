import { derived, type WritableGrain } from '@grainular/grains';

/** The words of a text that has commas between them, in lower case, each once. */
const words = (text: string) => [
  ...new Set(
    text
      .split(',')
      .map((word) => word.trim().toLocaleLowerCase())
      .filter(Boolean),
  ),
];

/** A list of words as one text to type in: what is written to it is split again. */
export const listText = (list: WritableGrain<string[] | undefined>) => {
  const joined = derived(list, (all) => all?.join(', ') ?? '');
  const set = (text: string) => list.set(words(text));

  return Object.assign(() => joined(), {
    set,
    update: (change: (text: string) => string) => set(change(joined())),
    subscribe: joined.subscribe,
  });
};
