import type { Issue, IssueCode } from './issue.js';

/** Something worth a look in a spec that still works. */
export const warning = (code: IssueCode, path: string, message: string) =>
  ({
    severity: 'warning',
    code,
    path,
    message,
  }) satisfies Issue;
