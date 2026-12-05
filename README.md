# Patchable

A Eurorack-inspired Web Audio framework. The app supports Chrome only, and says so in any other
browser.

## Principles

Five principles guide every decision on a feature.

1. **Free.** Music creation should be accessible to everyone. No subscriptions, artificial
   limitations or paywalled functionality.
2. **Open source.** Transparent implementation, community ownership and the freedom to inspect,
   modify and contribute. Patchable should not be a closed ecosystem.
3. **Flexible.** No prescribed workflow or musical genre. Patchable should accommodate
   experimentation, unconventional patches, external instruments and different ways of making music.
4. **Extendible.** Patchable is a platform, not a fixed collection of modules. Creating, customizing
   and distributing modules should be a fundamental capability, not an afterthought.
5. **Beautiful.** Beauty is a feature, not a finishing touch. From individual module panels to the
   rack, cables, interactions and documentation, everything should feel intentional, cohesive and
   enjoyable to use.

## The app

The record button in the top bar takes down what the rack plays while it is
switched on, and downloads it as a WAV file.

The camera button in the top bar, or **C**, toggles photo mode: the interface and
hover overlays hide so you can frame the patch. Pan, zoom and **F** to fit remain
available. Press **C** again to show the interface.

Media play/pause keys switch the rack on or off while the app has focus. Play
switches it on; pause and stop switch it off. These act on the rack's power,
so pausing ends a recording and playing starts the patch again.

In the Workshop, **⌘G** groups the chosen parts or nodes and **⇧⌘G** ungroups
them. A click on the panel or board picks a whole group; **Layers** reaches single
members, and takes parts into and out of groups by dragging. A group is renamed
in its properties.

Resting the pointer on a jack or a cable in the rack probes it: a small live trace of the signal
there, with its pitch or level.

Settings can turn off control popovers and the signal inspector, or hover
highlighting, separately. Both choices are remembered in this browser; value
editing remains available with keyboard focus.

The app keeps your modules, patches and preferences in the browser's IndexedDB
(`apps/studio/src/storage`). Modules and patches are saved when you say; the rack
you are working on and which module is open are kept as they change. A rack names
library modules by identity rather than copying them, and says so when one has changed.
Nothing leaves the machine; export a module to move it elsewhere.

Modules with knobs, sliders, switches or latching buttons offer **Presets…** in
their context menu and a preset button in the Modules list. Save current settings,
recall, rename or delete your presets there. They belong to the module and are
available to every copy of it, kept only in this browser. Presets store panel
settings, leaving cables, power and screen selections alone. Recall is one undo
step; presets are not included in exported modules or patches.

A patch file or a link identifies the modules of a patch and does not carry them. Opened
where one is not to be had, it is left out, and said. Sounds go along in a file.
Version 2 patches can still be opened, but their old built-in module references no
longer resolve.

The Modules page can link a folder of module files, such as a checked out
repository. The `.json` files directly in it are offered beside your own, each
known by its file name, and are never written to. Refresh reads it again.

Modules are grouped by who made them. [Giving a creator an identity](docs/creator-identity.md)
says what goes into a line of its own. [Designing a module](docs/module-design.md) is the
short guide to building one.

Studio and the website share catalog search and a **Filters** popover for creator,
category, height and width. Drag either end of **Width (HP)** to choose a range,
or use the arrow keys while a handle is focused. **Clear filters** restores the
whole catalog.
The tile-size selector switches between the current small tiles and larger tiles
with bigger panel previews, independently of the filters.

**Open a patch** browses local and community patches in compact tables, with search,
favorites and module counts. Community patches are published as
static files by the site build. Opening one saves a local copy; opening it again
uses that copy. Missing modules are marked and can be added explicitly to the
browser library from their published definitions. Opening a patch never downloads
its module definitions automatically, and no folder connection is needed.

## Development

```sh
npm install
npm run dev     # the studio at http://localhost:5173
npm run check   # format check, build (type check), lint, test; needs Google Chrome
```

The dev server reads package source directly (the `source` export condition), so
edits show up without a build. The linter is type-aware and reads each package's
built types, so build before linting a fresh checkout.

Packages live in `packages/@patchable/*`, apps in `apps/*`. Shared TypeScript configs are in `packages/@repository/configs`. Commits follow [Conventional Commits](https://www.conventionalcommits.org/),
enforced by commitlint through a lefthook `commit-msg` hook.

Studio and the site ship together through a Changesets Release PR. User-facing
changes include a [changeset](CONTRIBUTING.md#release-notes); merging the Release PR
deploys production. [Releasing](docs/releasing.md) covers setup and retries.

## Site

Community modules and patches are contributed as JSON in `community/modules`
and `community/patches`. See [Contributing](CONTRIBUTING.md) and the
[Share your module](apps/site/docs/docs/first-module/share.md) and
[Share a patch](apps/site/docs/docs/share-a-patch.md) guides.

`apps/site` is a static site built with Aurora. It generates catalog pages and
the module JSON URLs used by **Open in Workshop** for standard and community
modules. The site validates each file with the same reader the Workshop uses.

```sh
npm run build
npm run dev -w apps/site   # http://localhost:5180
```

## Licence

Patchable is free software under the [GNU Affero General Public License](LICENSE), version 3 or later. It comes without any warranty.

The bundled sounds and fonts keep their own terms, listed in
[the sound credits](apps/studio/src/sounds/CREDITS.md) and
[the font credits](packages/@patchable/ui/src/theme/CREDITS.md).
