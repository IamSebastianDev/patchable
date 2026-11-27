# Patchable

A Eurorack-inspired Web Audio framework.

The app keeps saved modules in the browser's IndexedDB (`apps/rack/src/storage`).
Nothing leaves the machine; export a module to move it elsewhere.

## Development

```sh
npm install
npm run dev     # the rack at http://localhost:5173
npm run check   # format check, lint, build (type check), test; needs Google Chrome
```

The dev server reads package source directly (the `source` export condition), so
edits show up without a build.

Packages live in `packages/@patchable/*`, apps in `apps/*`. Shared TypeScript configs are in `packages/@repository/configs`. Commits follow [Conventional Commits](https://www.conventionalcommits.org/),
enforced by commitlint through a lefthook `commit-msg` hook.
