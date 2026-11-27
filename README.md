# Patchable

A Eurorack-inspired Web Audio framework.

## Development

```sh
npm install
npm run dev     # playground at http://localhost:5173
npm run check   # format check, lint, build (type check), test; needs Google Chrome
```

Packages live in `packages/@patchable/*`, apps in `apps/*`. Shared TypeScript configs are in `packages/@repository/configs`. Commits follow [Conventional Commits](https://www.conventionalcommits.org/),
enforced by commitlint through a lefthook `commit-msg` hook.
