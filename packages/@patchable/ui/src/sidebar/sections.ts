import type { WorkshopProps } from '../workshop/workshop-props.js';
import type { ComponentFragment } from '@grainular/nord';
import { Braces, Layers, PencilRuler, SlidersHorizontal, type IconNode } from 'lucide';
import { Inspector } from '../inspector/inspector.component.js';
import { LayerList } from '../layers/layer-list.component.js';
import { Files } from '../workshop/files.component.js';
import { Problems } from '../workshop/problems.component.js';
import { Source } from '../workshop/source.component.js';
import { Palette } from './palette.component.js';

type Group = {
  readonly title: string;
  readonly content: (props: WorkshopProps) => ComponentFragment;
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
    name: 'properties',
    title: 'Properties',
    icon: SlidersHorizontal,
    groups: [{ title: 'Properties', content: Inspector }],
  },
  {
    name: 'design',
    title: 'Design',
    icon: PencilRuler,
    groups: [{ title: 'Parts', content: Palette }],
  },
  {
    name: 'layers',
    title: 'Layers',
    icon: Layers,
    groups: [{ title: 'Layers', content: LayerList }],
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
];
