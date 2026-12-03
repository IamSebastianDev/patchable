import * as v from 'valibot';

/** What is remembered about how the app was left, and how it is liked. */
export const PreferencesSchema = v.object({
  id: v.literal('preferences'),
  version: v.literal(1),
  /** The library module open in the workshop. */
  editing: v.optional(v.string()),
  theme: v.optional(v.picklist(['system', 'light', 'dark']), 'dark'),
  /** Whether it is night, over whatever theme there is. */
  night: v.optional(v.boolean(), false),
  /** Whether lights and motion that are only for show are left out. */
  performanceMode: v.optional(v.boolean(), false),
  /** Whether control popovers and the signal inspector appear on hover. */
  tooltips: v.optional(v.boolean(), true),
  /** Whether pointing at the rack highlights related cables and modules. */
  hoverOverlays: v.optional(v.boolean(), true),
  /** How loud the rack is, from 0 to 1. */
  volume: v.optional(v.number(), 1),
  /** Whether the shortcut legend is open. */
  legend: v.optional(v.boolean(), true),
  /** Whether the sidebars are folded into their rails. */
  folded: v.optional(v.boolean(), false),
  /** Whether the rack has ever been switched on here. */
  heard: v.optional(v.boolean(), false),
  /** Whether the notice that Chrome is recommended has been closed. */
  warned: v.optional(v.boolean(), false),
});

export type Preferences = v.InferOutput<typeof PreferencesSchema>;
