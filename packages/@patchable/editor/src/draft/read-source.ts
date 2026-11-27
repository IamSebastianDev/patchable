import { ModuleSpecSchema, type Issue } from '@patchable/spec';
import * as v from 'valibot';

const shapeIssue = (path: string, message: string): Issue => ({
  severity: 'error',
  code: 'shape',
  path,
  message,
});

/**
 * Reads typed JSON as far as its shape. Meaning is checked later, because a
 * spec that is only wrong in meaning can still be edited on the panel.
 */
export const readSource = (source: string) => {
  try {
    const parsed = v.safeParse(ModuleSpecSchema, JSON.parse(source));
    if (parsed.success) return { spec: parsed.output };

    const issues = parsed.issues.map((issue) =>
      shapeIssue(v.getDotPath(issue) ?? '', issue.message),
    );
    return { issues };
  } catch (error) {
    return { issues: [shapeIssue('', String(error))] };
  }
};
