import type { Grain, WritableGrain } from '@grainular/grains';
import { blocksOf } from '../action/blocks-of.js';
import { moveLayer, type Layer } from '../action/move-layer.js';
import { restack as restacked, type End } from '../action/restack.js';
import type { CreateGrain } from '../history/create-grain.js';
import { freeName } from '../model/free-name.js';
import type { GroupModel } from '../model/group-model.js';
import type { ModuleModel } from '../model/module-model.js';
import type { Selection } from './selection.js';

type Options = {
  readonly model: Grain<ModuleModel>;
  readonly chosen: WritableGrain<readonly Selection[]>;
  readonly create: CreateGrain;
};

type Change = <T extends Selection>(list: readonly T[]) => T[];

const gathered: Change = (list) => blocksOf(list).flat();

/**
 * Everything about what belongs together: choosing it as one, making and undoing
 * groups, and how the layers are stacked.
 */
export const createGrouping = ({ model, chosen, create }: Options) => {
  /** The list something is on: the nodes, or the controls. */
  const listOf = (item: Selection): readonly Selection[] =>
    'ports' in item ? model().nodes() : model().controls();

  const change = (item: Selection, how: Change) => {
    const { controls, nodes } = model();
    if ('ports' in item) return nodes.update(how);

    controls.update(how);
  };

  const membersOf = (group: GroupModel) =>
    [...model().controls(), ...model().nodes()].filter((item) => item.group() === group);

  /** Something with all that is grouped with it. */
  const whole = (item: Selection) => {
    const group = item.group();

    return group ? listOf(item).filter((other) => other.group() === group) : [item];
  };

  const wholeOf = (items: readonly Selection[]) => [...new Set(items.flatMap(whole))];

  /** Chooses something as it is on the canvas: with its group. */
  const pick = (item: Selection) => chosen.set(whole(item));

  /** Adds these to what is chosen, or takes them out. Controls and nodes start afresh. */
  const toggleAll = (items: readonly Selection[]) =>
    chosen.update((all) => {
      if (items.every((item) => all.includes(item))) {
        return all.filter((other) => !items.includes(other));
      }

      const alike = all.every((other) => 'ports' in other === 'ports' in items[0]!);
      return alike ? [...new Set([...all, ...items])] : items;
    });

  const toggle = (item: Selection) => toggleAll([item]);
  const togglePick = (item: Selection) => toggleAll(whole(item));
  const chooseWhole = (items: readonly Selection[]) => chosen.set(wholeOf(items));

  /** The group that is chosen, while it is exactly that. */
  const chosenGroup = () => {
    const items = chosen();
    const group = items[0]?.group();
    const exactly =
      group &&
      items.every((item) => item.group() === group) &&
      membersOf(group).length === items.length;

    return exactly ? group : undefined;
  };

  const canGroup = () => chosen().length > 1 && !chosenGroup();
  const canUngroup = () => chosen().some((item) => item.group());

  // A change of grouping changes what there is to say about the same choice.
  const refresh = () => chosen.update((all) => [...all]);

  /** Makes a group of what is chosen, stacked together where the topmost was. */
  const group = () => {
    if (!canGroup()) return;

    const items = chosen();
    const taken = listOf(items[0]!).flatMap((item) => item.group()?.name() ?? []);
    const made: GroupModel = { name: create(freeName(taken, 'Group 1')) };

    items.forEach((item) => item.group.set(made));
    change(items[0]!, gathered);
    refresh();
  };

  /** Takes these out of their groups, leaving the rest of each together. */
  const release = (items: readonly Selection[]) => {
    if (items.length === 0) return;

    items.forEach((item) => item.group.set(undefined));
    change(items[0]!, gathered);
    refresh();
  };

  /** Dissolves every group that something chosen is in. */
  const ungroup = () => release(wholeOf(chosen().filter((item) => item.group())));
  const leaveGroup = () => release(chosen().filter((item) => item.group()));

  /** Names are what a file tells groups apart by, so no two share one. */
  const renameGroup = (renamed: GroupModel, name: string) => {
    const [member] = membersOf(renamed);
    if (!member || !name.trim()) return;

    const taken = listOf(member).flatMap((item) => {
      const other = item.group();
      return other && other !== renamed ? [other.name()] : [];
    });
    renamed.name.set(freeName(taken, name.trim()));
  };

  /** Drags one layer onto another on the same side. */
  const reorder = (moved: Layer, target: Layer) => {
    const [member] = 'id' in moved ? [moved] : membersOf(moved);
    if (member) change(member, (list) => moveLayer({ list, moved, target }));
  };

  const restack = (end: End) => {
    const [first] = chosen();
    if (!first) return;

    const picked = new Set(chosen());
    change(first, (list) => restacked({ list, chosen: picked, end }));
  };

  return {
    pick,
    toggle,
    togglePick,
    toggleAll,
    chooseWhole,
    membersOf,
    chosenGroup,
    canGroup,
    canUngroup,
    group,
    ungroup,
    leaveGroup,
    renameGroup,
    reorder,
    restack,
  };
};
