import { $unsafeHtml, html } from '@grainular/nord';
import { createElement, type IconNode } from 'lucide';

type IconProps = {
  readonly src: IconNode;
  readonly size?: 16 | 20 | 24;
};

/** A Lucide icon. The markup is the library's own, so it is safe to insert. */
export const Icon = ({ src, size = 20 }: IconProps) =>
  html`${$unsafeHtml(createElement(src, { width: size, height: size }).outerHTML)}`;
