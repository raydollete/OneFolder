# Recognize .M4V files as video and switch on newly added formats for existing users

Tier: 2
Type: feature

## Stated Requirements

- "It seems that m4v files are not showing up in the browser."
- "These need to be supported."

## Assumptions

- Assumed: "the browser" is the in-app gallery plus the read-only web gallery served by `--serve`.
- Assumed: `.m4v` follows the existing video path like `.mkv` did: watched, ingested, listed, filtered by the Video filter, probed, and opened in slide mode.
- Assumed: playability comes from the existing ffprobe codec table (most `.m4v` is H.264 + AAC in an MP4 container, so it plays with no badge), never from the extension.
- Assumed: users who already saved an extensions preference get `m4v` switched on automatically, so the files appear without a visit to Settings.
- Assumed: DRM-protected iTunes `.m4v` gets no special handling.

## Why

`m4v` is missing from all five hand-maintained video extension lists, so the watcher never ingests `.m4v` files. A saved extensions preference also never picks up a format added after it was saved, so even a fixed list would stay hidden for existing users.

## What Changes

- Add `m4v` to the ingest allowlist, the authoritative video predicate, the ExifIO video regex, the ImageLoader handler record, and the sidecar video MIME map (`video/mp4`).
- Store the set of formats the app knew when the extensions preference was saved. On load, switch on every format in `IMG_EXTENSIONS` that the saved preference has never seen, while keeping formats the user deliberately switched off.

## Capabilities

### New Capabilities

### Modified Capabilities

- `mov-playback`: adds requirements that `.m4v` files are ingested as video and that formats added after a saved format selection are switched on.

## Impact

- Code: `src/api/file.ts`, `common/fs.ts`, `common/ExifIO.ts`, `src/frontend/image/ImageLoader.ts`, `src/server/routes/images.ts`, `src/frontend/stores/LocationStore.ts`.
- Tests: `tests/mkv-ts-ingest.test.ts`, the sidecar MIME test, and a new LocationStore preference test.
- No migration and no new dependency.

## Blast Radius

1. src/api/file.ts:48 — `IMG_EXTENSIONS` gates the watcher, ingest, Settings format picker, Advanced Search and drag-and-drop; `m4v` must join it.
2. common/fs.ts:92 — `VIDEO_FILE_EXTENSIONS` feeds `isFileExtensionVideo` (Video filter, hover playback, thumbnail path, probe candidates).
3. src/ipc/videoProbePass.ts:90 — selects probe candidates through `isFileExtensionVideo`; no edit, picks up `m4v` from item 2.
4. common/ExifIO.ts:117 — `isVideoFile` regex lists `mp4|webm|ogg|mov|mkv|ts`; tag read and write for video need `m4v`.
5. src/frontend/image/ImageLoader.ts:48 — exhaustive `Record<IMG_EXTENSIONS_TYPE, FormatHandlerType>`; needs an `m4v: 'web'` entry to compile.
6. src/server/routes/images.ts:97 — `VIDEO_FORMAT_MIME`; without `m4v` the sidecar answers 415 on `/original`.
7. src/frontend/stores/LocationStore.ts:96 — `init()` restores the saved extensions list verbatim, so formats added after the save stay off.
8. src/frontend/stores/LocationStore.ts:772 — `setSupportedImageExtensions` writes the preference; it must also record the known-format set (merge logic in a new `src/frontend/stores/extensionPrefs.ts`).
9. src/frontend/containers/Outliner/LocationsPanel/dnd.ts:13 — derives drop types from `IMG_EXTENSIONS`; no edit.
10. src/frontend/containers/AdvancedSearch/Inputs.tsx:252 and src/frontend/containers/Settings/ImageFormatPicker.tsx:52 — list `IMG_EXTENSIONS`; no edit.
11. grepped `'mp4', 'webm', 'mov'` across src/ — the visual-similarity and duplicate-gallery skip lists at src/frontend/workers/visualSimilarity.worker.ts:195 already omit `mkv`/`ts`; they belong to a different feature and stay untouched.
12. grepped 'lessons.md' under openspec/ — no lessons file exists, so there are no recorded scenarios to consult.
