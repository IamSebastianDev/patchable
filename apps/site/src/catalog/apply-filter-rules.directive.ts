import type { Grain } from '@grainular/grains';
import { mounted } from '@grainular/nord';

/** Keeps a stylesheet of the current rules on the document for as long as the element lives. */
export const applyFilterRules = (rules: Grain<string>) =>
  mounted(() => {
    const sheet = new CSSStyleSheet();
    const write = () => sheet.replaceSync(rules());

    write();
    const unsubscribe = rules.subscribe(write);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

    return () => {
      unsubscribe();
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((other) => other !== sheet);
    };
  });
