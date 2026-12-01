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

The Studio keeps modules, patches and preferences in your browser's IndexedDB.
Modules and patches are saved when you say; the rack you're working on and the
open module are kept as they change. Nothing leaves your machine. Clearing the
site's data removes it, so export what you want to keep.

A rack refers to library modules rather than copying them, and tells you when one
has changed. Renaming a module breaks that link in saved racks and patches.

The Modules page can also link a folder of module files, such as a checkout of a
repository. They are offered beside your own and never written to.
