import { createValidator } from '@grainular/forms';

/** Ids are unique: renaming onto another control would merge the two. */
export const unusedId = createValidator<{ taken: () => readonly string[] }, string>(
  (control, setError, clearError, { taken }) =>
    taken().includes(control.value()) ? setError() : clearError(),
);
