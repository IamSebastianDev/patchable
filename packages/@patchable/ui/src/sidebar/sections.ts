import type { Editor } from '@patchable/editor';
import type { ComponentFragment } from '@grainular/nord';
import { Braces, FolderOpen, PencilRuler, type IconNode } from 'lucide';
import { Inspector } from '../inspector/inspector.component.js';
import { Files } from '../workshop/files.component.js';
import { Problems } from '../workshop/problems.component.js';
import { Source } from '../workshop/source.component.js';
import { Library } from './library.component.js';
import { Palette } from './palette.component.js';

type Group = {
  readonly title: string;
  readonly content: (props: { readonly editor: Editor }) => ComponentFragment;
};

type Section = {
  readonly name: string;
  readonly title: string;
  readonly icon: IconNode;
  readonly groups: readonly Group[];
};

/** What the sidebar holds, in the order of its rail. */
export const sections: readonly Section[] = [
  {
    name: 'design',
    title: 'Design',
    icon: PencilRuler,
    groups: [
      { title: 'Parts', content: Palette },
      { title: 'Properties', content: Inspector },
    ],
  },
  {
    name: 'source',
    title: 'Source',
    icon: Braces,
    groups: [
      { title: 'File', content: Files },
      { title: 'Problems', content: Problems },
      { title: 'JSON', content: Source },
    ],
  },
  {
    name: 'library',
    title: 'Library',
    icon: FolderOpen,
    groups: [{ title: 'Start from', content: Library }],
  },
];
