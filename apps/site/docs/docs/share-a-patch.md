---
title: Share a patch
description: Send a patch link or contribute a patch file through GitHub.
layout: docs
---

# Share a patch

## Send a link

Choose **Copy link** in the [Studio](https://rack.patchable.cv) and send it to
someone. Links carry the patch, but not module definitions or your own sounds.
Use a patch file when custom sounds need to travel with it.

## Contribute a patch

1. Export your patch from the Studio. Import the file again and play it to check
   that it works as intended.
2. Fork the [Patchable repository](https://github.com/IamSebastianDev/patchable).
   Upload the file to `community/patches/<patch-name>.patch.json`, using a
   lowercase, hyphenated filename.
3. Open a pull request. Describe the patch, its creator, required modules,
   playing instructions, and credits. No code registration or separate metadata
   file is needed.

Patches name their modules; they do not carry the definitions. Include any new
[community modules](/docs/first-module/share) in the same PR. Readers need those
modules in their library before opening the patch.

Contributions use the repository's [AGPL licence](https://github.com/IamSebastianDev/patchable/blob/main/LICENSE).
Credit any sounds you include and make sure you have permission to redistribute them.

The build checks the file format and module dependencies. After review, merge,
and deployment, the file is available at
`https://patchable.cv/downloads/patches/<patch-name>.patch.json`.
It also appears under **Community** in the Studio's **Open a patch** browser.
Opening it keeps a local copy; opening it again uses that copy, including your
edits. Readers can inspect its modules before opening and explicitly add any
missing published modules to their browser library. A patch never downloads its
module definitions automatically.

Optional `creator`, `description` and `tags` fields in the exported JSON provide
more detail and can be searched. A patch works without them. [Patches and
storage](/docs/framework/patches) says more about what a patch holds.
