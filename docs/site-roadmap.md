# Modules and Docs roadmap

The Modules section is a reference for choosing and using a module. The Docs
section teaches the workflows that connect those modules into a patch.

## Guiding principles

Patchable is free, open source, flexible, extendible, and beautiful. The site
should reflect these principles: accessible learning material, transparent
sources, no prescribed musical workflow, a clear path to creating and sharing
instruments, and a cohesive, carefully designed experience.

## 1. Get online and into the studio

- [x] **Studio link** — Link to the studio from the header, the landing page, and
  Getting started.
- [x] **Hosting** — The site is live at `patchable.cv` and the studio at
  `rack.patchable.cv`. CI runs `npm run check`.
- [x] **Hand-off** — [Module JSON URLs in a Workshop query parameter and existing
  patch links](studio-handoff.md) open work in the studio, reusing identical owned
  modules and asking about unsaved work before replacing it.
- [x] **Repository** — The GitHub repository is public, with a description and topics.
- [x] **Module names** — Built-in module names are settled. Renaming a module
  drops it from saved racks, patches, and links, and Patchable does not write
  migrations for this.
- [x] **Browsers** — The Studio keeps its existing Chrome notice. Getting started
  names the requirement, and smaller screens get links to modules and guides
  where the demo rack does not fit.
- [x] **Contributing** — Document JSON-only PRs for `community/modules` and
  `community/patches`, add `CONTRIBUTING.md` and a PR template, and link the guide
  from the site and Studio. UI extensions require an issue first and closer review.
- [x] **Legal** — Add the operator's legal notice and a privacy page covering
  hosting, local storage, downloads, contact, and contributions. Link them from
  the site footer and Studio settings.

**Done when** someone new can open the public address in Chrome, get from the
landing page into the studio, and report a problem.

## 2. Get from the demo to a first patch

- [x] **Docs** — Make Getting started the entry to a hands-on First patch guide.
  Begin with power, output, and utilities, then make sounds and shape them with
  filtering and modulation. Build toward a sequenced bassline and an evolving
  generative patch using more of the catalog. Use playable on-page racks with
  explicit audio start/stop and reset, and let only one example play at a time.
  Add hands-on lessons on sequencing, shared clocks, and quantizing, with
  explicit cable connections for readers to make. A custom layout keeps one
  rack and short Markdown steps on screen together, with Back and Next preserving
  the patch, the side navigation retained, and no heading outline. Export the
  current lesson rack as a patch to keep playing in the Studio.
  Give readers changes to try, sounds to listen for, and silence checks.
- [ ] **Docs** — Add a Patch basics page covering audio, CV, gates, and clocks.
  Link to it from the first patch at the point each signal type is introduced.
- [x] **Modules** — Explain that catalog modules are already in the rack's module
  picker. Link the First patch guide directly to the modules it uses.

**Done when** someone can go from the landing page to the guide, wire an audible
patch, and look up the jacks they used without leaving the site for instructions.

## 3. Make the catalog easy to browse

- [ ] **Modules** — Make the existing sidebar search and category and height
  filters narrow the overview grid as well. Show the same match count in both
  views and provide a clear way back from zero results.
- [ ] **Modules** — Add creator as a browse option using the creator metadata in
  module specs. Link the creator on a detail page back to their modules.
- [ ] **Modules** — Give each creator a page with a short introduction and a
  shelf generated from their modules. Let readers see a line such as Grundton,
  TNY, or IO Systems together.
- [ ] **Modules** — Keep search and filter state in the overview URL so a filter
  can be shared and survives opening a detail page and going back.
- [ ] **Modules and Docs** — Add site-wide search that returns module pages,
  guides, and recipes together. A search for “clock” should find clock modules,
  the explanation of clock signals, and a sequencer recipe.

**Done when** searching for a creator and selecting 1U produces the same results
in the sidebar and grid, the view can be reopened from its URL, and site-wide
search finds related material in both sections.

## 4. Open and try a module from its detail page

- [x] **Open in Workshop** — Open an identical owned module or an editable copy. Reuse
  the Workshop's unsaved-changes prompt so opening from the site preserves
  the reader's current work.
- [x] **Download JSON** — When a module outside the standard catalog is
  published, offer its validated Workshop JSON on the detail page. Standard
  modules use **Open in Workshop** for editing.
- [x] **Getting started** — Once **Open in Workshop** is in, replace the
  instructions to download a module's JSON and open it by hand.
- [ ] **Try it** — Offer a live panel beside the existing Workshop test rail for
  modules the rail can exercise. Reuse its audio, pitch, LFO, and gate sources,
  speaker output, and level meter. Let readers turn the module's controls and
  drag patch cables directly between the rail and module jacks. Start audio on
  request and stop it when the reader closes the bench or leaves the page.
  For modules that need a larger rack or external gear, explain what setup to
  use and link to the Workshop.
- [ ] **Load example** — Give selected modules an example that prewires the
  rail and sets useful starting values. Start with a filter sweep and an
  LFO-modulated filter. Open examples that need several modules in the rack.
  Reuse the same examples in the Docs recipes.
- [ ] **Panel reference** — Highlight the matching jack or control when a
  reader hovers or focuses its reference entry. Keep the full name in the
  reference so abbreviated panel labels are easy to look up.

**Done when** a reader can open a built-in as an editable Workshop copy, then
try a filter on its detail page by patching the rail's saw output through it to
the rail's speaker output or by loading an example. Focusing the filter's input
in the reference highlights the correct jack. Once an external module is
listed, its JSON imports successfully in the Workshop.

## 5. Document the Workshop and add patch recipes

- [ ] **Docs** — Add a Workshop guide that builds one small module end to end.
  Cover choosing nodes, wiring them to panel controls, testing the module,
  saving it to the library, and exporting and importing JSON. Use the existing
  module design and creator identity guides as source material.
- [ ] **Docs** — Add a few short recipes, starting with clocking a sequencer and
  shaping an oscillator with an envelope and amp. List exact patch points and
  link to the relevant module pages.
- [ ] **Modules** — Link modules used in a recipe back to that recipe from their
  details. Prefer the generated specs for jack and control reference data so
  those details follow changes to the module.

**Done when** a reader can build, test, and re-import one module and follow two
recipes using modules from the standard catalog.

## 6. Publish a module via GitHub

- [x] **Docs** — The Create a module guide covers Workshop exports, JSON-only PRs,
  the community directories, local checks and previews, and publication after deployment.
- [x] **Contribution terms** — The guide and contribution instructions state the
  AGPL licence, attribution, and keeping names and artwork one's own.
- [x] **Firmware review** — Contributions identify custom firmware for manual
  review. Community modules are imported through the Workshop's existing code approval.

**Done when** a first-time contributor can follow the guide from Workshop
export to a review-ready pull request and confirm that the module appears in
their local site preview. Contributions use JSON; no TypeScript registry edit is required.

## 7. Discover modules beyond categories

- [ ] **Modules** — Extend the existing category, creator, and height filters
  with HP width filtering. Add locally stored favorites and recently added or
  updated modules, using catalog metadata rather than a separate service.
- [ ] **Modules** — Show related modules and other modules from the same creator
  on detail pages. Consider side-by-side comparison for modules with similar
  purposes once the catalog is large enough to benefit from it.
- [ ] **Collections** — Add curated collections organized around musical uses
  rather than technical categories. Start with a first synthesizer, generative
  essentials, ambient textures, tiny utilities, drum synthesis, and West Coast
  synthesis. Link each collection to relevant recipes and example patches.

**Done when** readers can discover modules by musical intent, dimensions, and
creator, revisit their favorites, and navigate from a module to related
instruments without returning to the catalog overview.

## 8. Teach modular synthesis with playable examples

- [ ] **Docs** — Build on Patch basics and the existing recipes with a modular
  synthesis learning path. Cover waveforms, subtractive synthesis, amplitude
  modulation, envelopes, frequency modulation, generative sequencing,
  controlled feedback, and stereo processing.
- [ ] **Interactive examples** — Use real Patchable racks to demonstrate each
  concept. Include an audible result, a suggested control or cable change, and
  an explanation of what changes in the signal. Use scopes and meters where
  they help explain a concept. Provide reset and explicit audio start/stop.
- [ ] **Docs** — Add rack controls, shortcuts, troubleshooting, and browser
  audio and MIDI setup guides as the corresponding functionality becomes
  available. Link them from the relevant learning material.
- [ ] **Reference** — Document the module definition schema, panel controls,
  jacks, DSP primitives, firmware, signal conventions, and patch file format.
  Generate reference tables from the existing TypeScript definitions or
  schemas wherever practical. Complement generated references with explanations
  and working examples.

**Done when** someone can learn a synthesis technique by listening to and
modifying an actual patch, then open the same example in the rack; a module
author can look up the supported controls and DSP primitives without reading
the implementation.

## 9. Discover, play, and share patches

- [ ] **Patches** — Add a Patches section with its own overview and detail pages.
  Include a title, description, creator, musical tags, required modules,
  playing instructions, and an interactive rack preview.
- [ ] **Open in Patchable** — Open a published patch as a playable, editable
  copy without discarding unsaved rack work. Offer patch file downloads using
  the supported patch format.
- [x] **Patch links** — **Copy link** packs a versioned patch into the address,
  naming the modules it needs. Missing modules are left out and reported. Sounds
  of your own travel only in patch files.
- [ ] **Shareable patches** — Give links the public address. For patches too
  large to share that way, retain file export and published site links. Report
  incompatible modules as clearly as missing ones.
- [ ] **Cross-linking** — Link patches to their modules, creators, collections,
  and related guides. Include patches in site-wide search. Reuse published
  patches as the interactive examples in module pages and Docs recipes.
- [ ] **Publishing** — Start with a GitHub-based patch contribution workflow.
  Document the patch format, metadata, licensing and attribution, validation,
  preview, and pull request process. Do not require accounts on Patchable.
- [ ] **Embeddable racks** — Explore a lightweight, shareable rack player for
  external websites, reusing the site's interactive rack component.

**Done when** someone can discover a published patch, play it on the site,
open an editable copy in the rack, and share it with another person without
requiring a Patchable account or manual setup for standard modules.

## 10. Give creators a distinct identity

- [ ] **Creators** — Expand the creator pages from milestone 3 with a logo,
  introduction, musical philosophy, panel design identity, product families,
  module lineup, example patches, external links, and licensing information.
  Generate module and patch listings from their metadata.
- [ ] **Docs** — Expand the existing creator identity and module design guides
  with practical guidance on typography, materials, colors, control styling,
  consistent panel layouts, naming, and musical purpose. Use existing creators
  such as Grundton and TNY as examples where appropriate.
- [ ] **Quality guidelines** — Document expectations for legible panels,
  accessible controls, useful jack descriptions, predictable behavior, testing,
  safe output levels, and attribution. Preserve freedom of visual style and
  musical design rather than imposing a single manufacturer aesthetic.
- [ ] **Validation** — Add automated checks for contributed module definitions,
  identifiers, panel and control metadata, references, and supported firmware
  configuration. Include these checks in the existing contribution workflow.

**Done when** a contributor can establish a recognizable creator identity,
publish a coherent module family, and have its site pages generated from
validated metadata without hand-maintaining duplicate module listings.

## 11. Prepare for an external module ecosystem

- [ ] **Modules** — Distinguish standard modules bundled with Patchable from
  optional add-ons. Keep the existing standard catalog workflow until external
  distribution is ready.
- [ ] **Compatibility** — Define stable module identifiers, module versions,
  supported Patchable versions, dependencies, licenses, source links,
  changelogs, and experimental or stable status where relevant.
- [ ] **Distribution** — Publish a machine-readable, versioned catalog manifest.
  Define how optional modules are obtained and validated, including firmware
  trust and execution boundaries, before enabling automatic installation.
- [ ] **Patch portability** — Preserve module versions or compatible migrations
  when opening older patches. Explain missing dependencies and provide a clear
  resolution path instead of silently substituting modules.
- [ ] **Docs** — Describe module installation, updates, compatibility, and
  removal once the distribution model is established.

**Done when** a validated external module can be discovered, imported, and used
in a patch with clear licensing and compatibility information, without making
the standard application bundle unnecessarily large.

## 12. Keep the site fast, durable, and shareable

- [ ] **Navigation** — Add stable deep links to modules, patches, creators, and
  Workshop examples. Preserve links across renames through stable identifiers
  and redirects where necessary.
- [ ] **Previews** — Generate consistent panel previews and social sharing images
  from actual module definitions. Add descriptive page metadata for modules,
  patches, creators, and guides.
- [ ] **Updates** — Add release notes and an RSS or Atom feed for new modules,
  patches, and releases when there is enough activity to warrant it.
- [ ] **Performance** — Render static previews by default where live racks are
  unnecessary. Initialize audio only on explicit request, lazily load
  interactive benches, and release audio resources when they are no longer
  needed. Avoid running multiple hidden racks.
- [ ] **Accessibility** — Preserve keyboard navigation, focus visibility,
  accessible control names, and reduced-motion behavior across the site.
  Provide textual explanations alongside interactive examples.
- [ ] **About** — Introduce Patchable's five guiding principles and link to
  the source repository, license, contribution guides, and project updates.

**Done when** the site remains fast and accessible as the catalog grows,
published links remain useful, and interactive content does not start audio
or consume unnecessary DSP resources during ordinary browsing.

## Out of scope for now

- Mandatory Patchable accounts, subscriptions, or paid functionality.
- Comments, ratings, follower systems, and social feeds.
- A commercial marketplace, cloud patch storage, or dedicated backend.
- DAW hosting and collaborative patching as prerequisites for the site.

Prefer static generation with Aurora, GitHub contributions, browser-local
storage, and shared Patchable components. Revisit infrastructure decisions when
a concrete use case cannot be served by these approaches.
