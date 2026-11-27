import type { Issue, IssueCode } from './issue.js';

/** Something that makes the spec unusable. */
export const error = (code: IssueCode, path: string, message: string) =>
  ({
    severity: 'error',
    code,
    path,
    message,
  }) satisfies Issue;
