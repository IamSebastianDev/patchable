---
title: Create a module
description: Build a module in the Workshop, test it, and contribute its JSON through a pull request.
layout: docs
---

# Create a module

Build your module in the [Workshop](https://rack.patchable.cv/workshop), export
its JSON, and submit a pull request with the file in
`community/modules/<module-name>.json`. For patches, see [Share a patch](/docs/share-a-patch).

Use lowercase, hyphenated filenames. A normal contribution changes only the JSON
files it adds or updates. You do not need to convert a module to TypeScript,
register it in code, or open an issue before submitting it.

## Start in the Workshop

Use Google Chrome. Open **Workshop**, choose **New module** on the side rail,
and select **Blank module**. You can also start from a catalog module; give your
version its own name before saving it.

With nothing selected, **Properties** shows the module's settings. Set its name,
creator, description, category, tags, width, and height. Choose a name you can
keep: saved work refers to modules by name. Describe what it does in musical
terms, and give each jack and playable control a useful name and description.

## Build the panel and its behaviour

On the front, use **Design** to add jacks, knobs, buttons, labels, and other
parts. Select a part to edit its properties. Arrange it on the panel; use
**Layers** to organize overlapping artwork. Labels and descriptions serve
different purposes: a label is printed on the panel, while a description explains
the part when someone looks it up.

Flip the module to its back to add nodes and wire the controls to them. The node
palette explains what each node does and what its ports take. Start with the
existing nodes. A passive multiple can connect its input directly to several
outputs without a node at all.

Use the existing colour, finish, and control style options to give the module
its character. Labels, lines, decals, and images can provide panel artwork.
Images placed in the Workshop travel inside the exported JSON.

## Try it before sharing

Use **Run the module, or stop to edit it** to test it with the Workshop's rail.
For an audio processor, patch a source such as **SAW** into the module and its
output to **OUT**. Use **PITCH**, **GATE**, and **LFO** where appropriate. Start
with the level low and listen as you change the controls.

Check more than the default setting. Try the ends of each control's range,
unpatched inputs, and the modulation the module is meant to accept. Make sure
it behaves predictably without broken samples or sudden, excessive levels.
For a module that needs several other modules, also test it in a rack.

Open **Source** and resolve the errors in **Problems**. Then choose **Export**
under **File**. Import that JSON again with **Source → Import…** and test the
imported version. This is the file other people will receive. Save it to your
library if you want to keep using it locally.

## Open a pull request

1. Sign in to GitHub and fork the [Patchable repository](https://github.com/IamSebastianDev/patchable).
2. In your fork, open `community/modules`. Use **Add file → Upload files** to
   upload the exported JSON. Commit it to a branch for your contribution.
3. Open a pull request from that branch to Patchable. You can do all of this in
   GitHub's browser interface.
4. Describe what the module does, how to patch and test it, who made it, and
   anything it adapts. Mention custom firmware explicitly. Include a small
   example patch when it helps explain the module.

The repository's pull request template provides those prompts. You do not need
to install the development tools just to submit JSON. If you want to run the
checks locally, use the Node version in `.nvmrc`, install Google Chrome, and run
`npm install` followed by `npm run check` from a checkout. After `npm run build`,
`npm run dev -w apps/site` previews the module's catalog page locally.

The build validates module definitions and rejects conflicting names and catalog
addresses. Review also includes trying the module, checking its descriptions and
credits, and reading any custom firmware. Passing the checks does not merge a
contribution automatically.

After the PR is accepted, merged, and deployed, the module appears in the site's
**Modules** catalog. Its page offers **Open in Workshop**, where readers can
play, edit, save, or export the module's JSON.
Readers can open it, save it to their library, and use it in a rack.

## When the existing UI is not enough

Community module PRs cannot change the UI. They use the controls, themes, and
styles the Workshop already supports. JSON does not carry a custom component,
stylesheet, or font installation.

If the module needs something the UI cannot express, [open an issue first](https://github.com/IamSebastianDev/patchable/issues/new).
Explain the musical use, what is missing, what you tried with the existing
parts, and the change you propose. Include a sketch or example when helpful.
A UI extension needs agreement before implementation; both it and the module
will receive closer scrutiny. Keep platform UI work separate from the JSON
contribution and link it to that issue.

For panel design ideas within the existing system, see the repository's
[module design guide](https://github.com/IamSebastianDev/patchable/blob/main/docs/module-design.md)
and [creator identity guide](https://github.com/IamSebastianDev/patchable/blob/main/docs/creator-identity.md).

## Credits and licence

Community contributions use Patchable's [AGPL licence](https://github.com/IamSebastianDev/patchable/blob/main/LICENSE).
Credit sources, artwork, firmware, and sounds you adapt, and include only material
you have permission to contribute. Designs inspired by hardware should keep
their own names and artwork.
