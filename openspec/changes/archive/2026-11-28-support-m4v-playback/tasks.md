# Tasks

Binding constraints for every task:
- TypeScript strict mode. Follow neighbouring code before writing new code.
- Frontend code imports platform capabilities only from `src/frontend/platform`, never `fs-extra`, `electron`, Node `path`, or `common/ExifIO`.
- Run focused tests only, as `yarn test <file>`. The full suite runs once, in rad-verify.
- Write "selected"/"checked" for selection wording; never the forbidden alternative.

## 1. Recognize m4v

- [x] 1.1 Add `'m4v'` to the video lane in five places.
  - `IMG_EXTENSIONS` in `src/api/file.ts`, right after `'mov'`.
  - `VIDEO_FILE_EXTENSIONS` in `common/fs.ts`, exported as `readonly string[]`.
  - `m4v: 'web'` in the `ImageLoader.ts` handler record.
  - `m4v: 'video/mp4'` in `VIDEO_FORMAT_MIME` in `src/server/routes/images.ts`, with the map exported.
  - In `common/ExifIO.ts`, replace the `isVideoFile` regex with `isFileExtensionVideo(<lower-cased extension without the dot>)` imported from `./fs`.
  - Extend `tests/mkv-ts-ingest.test.ts` (or add `tests/m4v-ingest.test.ts` beside it) so that `IMG_EXTENSIONS` contains `m4v`, `isFileExtensionVideo('m4v')` is true, and `mediaTypeMatches('video','m4v')` is true while `mediaTypeMatches('images','m4v')` is false.
  - Add a coverage test: every entry of `VIDEO_FILE_EXTENSIONS` is in `IMG_EXTENSIONS` and is a key of `VIDEO_FORMAT_MIME`.
  - In `tests/serve-mode.test.ts`, add a case beside the `.mkv` one: GET `/original/<id>` for a `clip.m4v` returns 200 with content type `video/mp4`.
  - Done-when: all three test files pass, and removing `m4v` from any one list fails at least one test.
  evidence: src/api/file.ts:74 | common/fs.ts:92 | common/ExifIO.ts:118 | src/frontend/image/ImageLoader.ts:48 | src/server/routes/images.ts:104 | yarn jest tests/m4v-ingest.test.ts tests/mkv-ts-ingest.test.ts tests/serve-mode.test.ts — 3 suites, 72/72 pass; removing `m4v: 'web'` from ImageLoader fails mkv-ts-ingest with TS2741
  discovery: tests/mkv-ts-ingest.test.ts mirrored the removed ExifIO regex; its mirror now uses isFileExtensionVideo — fixed

## 2. Switch on newly added formats for saved selections

- [x] 2.1 Create `src/frontend/stores/extensionPrefs.ts` and wire it into `src/frontend/stores/LocationStore.ts`.
  - The new module exports `LEGACY_KNOWN_EXTENSIONS`: `IMG_EXTENSIONS` minus `mov`, `mkv`, `ts`, `m4v`.
  - It also exports a pure `mergeExtensionPrefs(saved: unknown, all: readonly ext[], legacyKnown: readonly ext[]): ext[]`, which returns `(saved.extensions ∩ all) ∪ (all − known)`.
    - `known` is `saved.knownExtensions` when that is an array, else `legacyKnown`.
    - When `saved.extensions` is not an array, return the defaults: `all` minus `exr`.
  - `LocationStore.init()` uses the merge result for `enabledFileExtensions` and writes the preference back.
  - `setSupportedImageExtensions` saves `{ extensions, knownExtensions: [...IMG_EXTENSIONS] }`.
  - The no-preference path keeps today's behavior: everything on except `exr`.
  - Add `tests/extension-prefs.test.ts` with four cases:
    - A legacy preference without `m4v`/`mov`/`mkv`/`ts`/`exr` → the four video formats are on and `exr` is off.
    - A new-shape preference listing `m4v` in known but not in enabled → `m4v` stays off.
    - A malformed preference (`{ extensions: 5 }`) → the defaults.
    - A saved extension no longer in `all` → dropped.
  - Verify: yarn test tests/extension-prefs.test.ts.
  - Done-when: the four cases pass, and `LocationStore.init()` uses the helper (grep `mergeExtensionPrefs(` in `src/frontend/stores/LocationStore.ts` returns one hit).
  evidence: src/frontend/stores/extensionPrefs.ts:35 | src/frontend/stores/LocationStore.ts:104 | src/frontend/stores/LocationStore.ts:782 | radflow-lint --run-verify --task 2.1 (yarn test tests/extension-prefs.test.ts) — verify: ran | exit=0, 4/4 pass

## 3. Check the change builds

- [x] 3.1 Type-check and lint the changed files, then build both bundles.
  - Run `npx tsc --noEmit -p .` and `yarn lint` on the changed files.
  - Run `yarn build`, which builds the desktop and web bundles. It proves the frontend still imports no platform module directly.
  - Done-when: tsc exits 0, lint reports no errors in the changed files, and `yarn build` exits 0.
  evidence: npx tsc --noEmit -p . — exit 0; its 31 diagnostics are all inside node_modules/typescript/lib/lib.webworker.d.ts, with 0 in project files
  evidence: npx eslint -f unix on the 11 changed files — error count per file equals HEAD's (fs 0, ExifIO 0, file 0, ImageLoader 0, images 1, LocationStore 4, mkv-ts-ingest 1, serve-mode 9), and the 3 new files have 0
  evidence: yarn build — exit 0 in 54.6 s, peak 4.9 GB; it rebuilt the tracked dist-web/ bundle, which ships the m4v handler to the web gallery
  discovery: the three prettier errors this change added (common/fs.ts:92, LocationStore init, serve-mode M4V row) — fixed
  discovery: whole-project tsc reports lib.webworker.d.ts duplicate declarations from the shared node_modules — declined: toolchain configuration outside this change; webpack and ts-jest builds are unaffected
