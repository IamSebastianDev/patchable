/** Built-ins that have been renamed, by what racks and patches may still call them. */
const renamed: Readonly<Record<string, string>> = { 'builtin:MK RIPPLES': 'builtin:Wakes' };

export const currentSource = (source: string) => renamed[source] ?? source;
