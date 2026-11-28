import type { WorkshopProps } from '../workshop/workshop-props.js';
import type { ComponentFragment } from '@grainular/nord';
import { Braces, Layers, PencilRuler, type IconNode } from 'lucide';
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
  /** Whether the properties of what is selected are shown beside it. */
  readonly inspects?: boolean;
};

/** What the sidebar holds, in the order of its rail. */
export const sections: readonly Section[] = [
  {
    name: 'design',
    title: 'Design',
    icon: PencilRuler,
    groups: [{ title: 'Parts', content: Palette }],
    inspects: true,
  },
  {
    name: 'layers',
    title: 'Layers',
    icon: Layers,
    groups: [{ title: 'Layers', content: LayerList }],
    inspects: true,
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
