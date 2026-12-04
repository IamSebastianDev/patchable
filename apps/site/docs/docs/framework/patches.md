---
title: Patches and storage
description: What a patch holds, how links and files differ, and where your work is kept.
layout: docs
---

# Patches and storage

## What a patch holds

A patch is the state of a rack: the case, the modules and where they sit, their
control settings and choices, the cables, and the power wiring. It **names** its
modules and does not carry their definitions. Open a patch where a module is
missing and that module is left out, and the Studio says so.

## Files and links

| Way        | Carries                                 |
| ---------- | --------------------------------------- |
| Patch file | The patch, and your own sounds          |
| Patch link | The patch only, packed into the address |

Use [Share a patch](/docs/share-a-patch) for the steps.

## Your library

**Open a patch** shows local and community lists. Search by patch name, optional
description or tags, or the modules a patch uses. Pick a table row to inspect its
metadata and module dependencies without replacing the current rack. **Open** loads
the patch; any unsaved rack changes are handled first.

**Listen** auditions a patch without opening or saving it. The current rack is
temporarily quiet, and its previous mute state is restored when listening stops.
Only one patch plays at a time; closing the browser stops it. Add any missing
modules explicitly before listening. Community sounds are held temporarily for
the audition rather than added to your library.

Favorites are kept in this browser. Your own patches can be renamed and deleted.
Opening a community patch saves a local copy and reuses it on later opens. Required
modules that are not available locally are marked. Where a published definition is
available, its download button adds it to your browser's module library. Module
downloads are always explicit; no folder connection is needed.

The Studio keeps modules, patches and preferences in your browser's IndexedDB.
Modules and patches are saved when you say; the rack you're working on and the
open module are kept as they change. Nothing leaves your machine. Clearing the
site's data removes it, so export what you want to keep.

A rack refers to library modules rather than copying them, and tells you when one
has changed. Renaming a module breaks that link in saved racks and patches.

The Modules page can also link a folder of module files, such as a checkout of a
repository. They are offered beside your own and never written to.
