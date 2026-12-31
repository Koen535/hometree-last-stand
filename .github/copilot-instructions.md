# Repository navigation

- Read [CODE_INDEX.md](../CODE_INDEX.md) first to locate the relevant module and symbols.
- Search specific symbols in the listed files, then read bounded sections. Avoid dumping whole large files or searching the entire repository when a module is known.
- Skip `src/*-bank.js` and binary `assets/` during routine code exploration. The banks contain large embedded audio payloads; change their builders under `tools/` instead. These runtime assets must remain tracked.
- This is a plain browser game with ordered scripts, not a bundled Node project. Use the validation commands in the index; do not add dependencies just for navigation.
- Keep the index's ownership, flow descriptions and line hints current when related code changes. Verify symbol names before trusting a line hint.

## Publishing

- In this repository, automatically publish after each completed, validated change: increment `index.html` cache versions for changed loaded source files, commit the task's changes, push `main` to `origin`, and verify the live GitHub Pages deployment.
- Publish completed changes, not individual edits. Do not include unrelated user changes, force-push, or claim deployment success before verification.
