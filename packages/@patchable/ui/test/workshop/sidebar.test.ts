import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const shown = (nodes: HTMLElement[]) =>
  nodes.filter((node) => !node.hidden).map((node) => node.dataset['panel']);

const right = (element: Element) => element.getBoundingClientRect().right;
const section = (name: string) => document.querySelector<HTMLElement>(`[data-section="${name}"]`)!;

test('shows one section at a time, picked on the rail', () => {
  const { all } = mountWorkshop();
  expect(shown(all('[data-panel]'))).toEqual(['design']);

  section('source').click();

  expect(shown(all('[data-panel]'))).toEqual(['source']);
});

test('keeps what was folded when coming back to a section', () => {
  mountWorkshop();
  const parts = document.querySelector<HTMLDetailsElement>('[data-group="Parts"]')!;
  parts.open = false;

  section('source').click();
  section('design').click();

  expect(document.querySelector('[data-group="Parts"]')).toBe(parts);
  expect(parts.open).toBe(false);
});

test('counts the problems on the rail', () => {
  const { editor } = mountWorkshop();
  expect(section('source').textContent?.trim()).toBe('');

  editor.model().name.set('');

  expect(section('source').textContent?.trim()).toBe('1');
});

test('draws its icons', () => {
  mountWorkshop();

  expect(section('design').querySelector('svg')).toBeInstanceOf(SVGElement);
});

test('keeps the rail on the right edge', () => {
  const { part } = mountWorkshop();
  const rail = section('design').closest('nav')!;

  expect(right(rail)).toBe(right(part('aside')));
  expect(rail.getBoundingClientRect().left).toBeGreaterThanOrEqual(
    right(document.querySelector('[data-panel="design"]')!),
  );
});

test('gives the properties a panel of their own, beside the parts', () => {
  const { part } = mountWorkshop();
  const properties = part('properties');

  expect(properties.querySelector('[data-group="Properties"]')).toBeTruthy();
  expect(properties.querySelector('[data-group="Parts"]')).toBeNull();

  section('source').click();

  expect(properties.hidden).toBe(true);
});
