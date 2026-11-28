/** What the case of a rack is made of. The first is what it is where it does not say. */
export const caseStyles = ['wood', 'metallic', 'minimal'] as const;

export type CaseStyle = (typeof caseStyles)[number];
