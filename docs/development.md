# Selection Translator development

[Installation](../README.md) · [Русский](development.ru.md)

Use Node.js 24 and npm. Run commands from the repository root. Packaging also requires a shell with `mkdir -p`, `rm` and `zip`, such as WSL.

## Development setup

1. Clone the repository.
2. Install the dependencies: `npm ci`.
3. Build the extension: `npm run build`.
4. Open `chrome://extensions` in the browser.
5. Turn on developer mode.
6. Press `Load unpacked`.
7. Pick the `dist/` folder.

After changes to the TypeScript code or `manifest.json`, run `npm run build` and reload the extension on the extensions page.

## Commands

| Command                          | What it does                                                                              |
| -------------------------------- | ----------------------------------------------------------------------------------------- |
| `npm run lint`                   | Checks the code with Biome: linter, formatting and import order                           |
| `npm run lint:fix`               | Formats the code and applies Biome's safe fixes                                           |
| `npm run typecheck`              | Checks TypeScript in strict mode without writing files                                    |
| `npm test`                       | Runs the tests with the built-in Node.js test runner and `tsx`                            |
| `npm run build`                  | Builds the working Manifest V3 extension into `dist/`                                     |
| `npm run verify`                 | Runs lint, typecheck, tests and build                                                     |
| `npm run release-notes -- 1.6.0` | Prints a version's section of `CHANGELOG.md`: this is how CD gets the GitHub Release text |
| `npm run pack`                   | Builds the extension and packs `dist/` into a zip archive in `outputs/`                   |
| `npm run zip`                    | Packs an already built `dist/` without rebuilding, as CI does                             |

The finished archive appears here:

```text
outputs/selection-translator-extension.zip
```

The `dist/` and `outputs/` folders are not versioned.

## Translations

The texts live in `src/locales/`: `en.ts` is the reference catalog, `ru.ts` and `es.ts` follow its keys. TypeScript fails the build when a catalog misses a key or has an extra one, and the tests check that every text is filled and keeps the same `{placeholders}`.

- Pages and the panel refer to texts by key: `data-i18n` fills the text of an element, `data-i18n-title`, `data-i18n-aria-label` and `data-i18n-placeholder` fill the attribute.
- Code gets texts through `t("key")` from `createTranslator()` in `src/i18n.ts`.
- The background returns translation errors as codes, and the interface words them in its own language (`src/translation-messages.ts`).
- The build writes `_locales/<locale>/messages.json` for the manifest from the same catalogs.

To add a language, create a catalog in `src/locales/`, register it in `UI_LOCALES` and `CATALOGS` in `src/i18n.ts`, and run `npm run verify`.

## CI/CD

Checks and the release are described by one GitHub Actions workflow: `.github/workflows/ci.yml`. The Node.js version comes from `.nvmrc`, currently 24 LTS. The extension is built once, and the finished archive is passed along the workflow.

### CI

CI runs on pull requests, pushes to `main`, pushes of a version tag and by hand. The `Verify extension` job:

- installs the dependencies with `npm ci`, reusing the npm cache between runs until `package-lock.json` changes;
- runs lint, typecheck, tests and build as separate steps, so the log shows right away which check failed;
- packs the built `dist/` into a zip without building again;
- keeps the archive as a run artifact for 14 days: it can be downloaded and installed without building the extension locally.

### CD

CD runs only when a version git tag is pushed, for example `v1.0.0` or `v1.0`.

On a tag the `Verify extension` job also:

- turns a short tag like `v1.0` into the version `1.0.0`;
- checks the tag version against `version` in `package.json` and `manifest.json`, before installing the dependencies;
- takes the release text from this version's section in `CHANGELOG.md`.

Then the `Publish release` job downloads the artifact and publishes a GitHub Release. It builds nothing again, so the release gets exactly the archive that passed the checks. Only this job can write to the repository.

Before a release, add a `## X.Y.Z - YYYY-MM-DD` section for the new version to `CHANGELOG.md`: its text becomes the GitHub Release description. The tests check that such a section exists for the version in `package.json`, and that the versions in `package.json`, `package-lock.json` and `manifest.json` match.

Replace X.Y.Z with the new version number.

```bash
git tag vX.Y.Z
git push origin vX.Y.Z
```

If the tag number does not match the versions in `package.json` and `manifest.json`, or `CHANGELOG.md` has no section for this version or it is empty, the release stops.

## Project structure

| Path                 | Purpose                                                                                                                                                              |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CHANGELOG.md`       | The change log by version, the source of the GitHub Release text                                                                                                     |
| `manifest.json`      | The Manifest V3 configuration, points to the JS files in the built `dist/`                                                                                           |
| `src/`               | TypeScript code of the content script, the background service worker, the settings and the translators                                                               |
| `src/locales/`       | Interface texts in English, Russian and Spanish                                                                                                                      |
| `popup/`             | The extension popup: HTML/CSS and a TypeScript entry point                                                                                                           |
| `options/`           | The settings page: HTML/CSS and a TypeScript entry point                                                                                                             |
| `assets/`            | Extension icons: SVG sources and PNGs rendered from them. Only files the extension loads go into the build                                                           |
| `scripts/`           | Building the TypeScript sources into a working `dist/`, the list of assets it includes, the manifest `_locales`, and extracting the release text from `CHANGELOG.md` |
| `tests/`             | Tests of the manifest, the build contents, the UI scripts, the translations, the settings and the translators                                                        |
| `docs/`              | README screenshots and design specifications                                                                                                                         |
| `.github/workflows/` | The GitHub Actions workflow: checks, build and release publishing                                                                                                    |
| `.nvmrc`             | The Node.js version for development and CI                                                                                                                           |

## Interface design

- [Overlay placement and dragging](specs/2026-12-21-overlay-placement.md)
- [Panel opacity and rendering performance](specs/2026-10-19-panel-translucency-design.md)
