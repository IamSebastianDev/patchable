---
title: Share your module
description: Check a module built in the Workshop and contribute its JSON through a pull request.
layout: docs
---

# Share your module

Export your module's JSON from the
[Workshop](https://rack.patchable.cv/workshop) and submit a pull request with the
file in `community/modules/<module-name>.json`. Haven't made one yet? Start with
[Build your first module](/docs/first-module). For patches, see
[Share a patch](/docs/share-a-patch); for what is in the file,
[Module files](/docs/framework/modules).

Use lowercase, hyphenated filenames. A normal contribution changes only the JSON
files it adds or updates. You do not need to convert a module to TypeScript,
register it in code, or open an issue before submitting it.

## Before you share

In **Properties**, give the module a name, creator, description, category, tags,
width and height. Choose a name you can keep: saved work refers to modules by
name. Describe what it does in musical terms, and give each jack and playable
control a useful name and description. If you started from a catalog module,
give your version its own name.

Check more than the default setting. Try the ends of each control's range,
unpatched inputs, and the modulation the module is meant to accept. Make sure
it behaves predictably without broken samples or sudden, excessive levels.
For a module that needs several other modules, also test it in a rack.

Open **Source** and resolve the errors in **Problems**. Then choose **Export**
under **File**. Import that JSON again with **Source → Import…** and test the
imported version. This is the file other people will receive.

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
