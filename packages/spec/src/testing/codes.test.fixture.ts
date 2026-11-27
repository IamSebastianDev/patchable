import { createValidator } from '../validation/create-validator.js';
import { manifests } from './manifests.test.fixture.js';

const validate = createValidator(manifests);

/** The issue codes for an input, which is all most tests care about. */
export const codes = (input: unknown) => validate(input).issues.map(({ code }) => code);
