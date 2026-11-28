# Verification — support-m4v-playback

## Verdict: PASS

Date: 2026-11-28
Tier: 2
Basis: full
Depth: full

## Dimensions

- Implemented: every checked box's code is in the working tree — `m4v` sits in IMG_EXTENSIONS (src/api/file.ts:74), VIDEO_FILE_EXTENSIONS (common/fs.ts:97), FormatHandlers (src/frontend/image/ImageLoader.ts:48) and VIDEO_FORMAT_MIME (src/server/routes/images.ts:104); ExifIO delegates to isFileExtensionVideo (common/ExifIO.ts:118); mergeExtensionPrefs (src/frontend/stores/extensionPrefs.ts:35) is wired at src/frontend/stores/LocationStore.ts:104 and the known-format set is written at :782. No release-QA item, so no QA goal attack.
- Reachable: every new path is reached — LocationStore.init() runs from RootStore.main/preview (src/frontend/stores/RootStore.ts:143, :240) for both the Electron and web entries (src/renderer.tsx:176, :229); the enabled set reaches the watcher filter (src/frontend/workers/folderWatcher.worker.ts:71); isFileExtensionVideo gates probe candidates (src/ipc/videoProbePass.ts:90) and the Video filter (common/fs.ts:118 via src/frontend/stores/FileStore.ts:1948); the sidecar /original route reads VIDEO_FORMAT_MIME (src/server/routes/images.ts:189); ExifIO.isVideoFile is called at common/ExifIO.ts:384 and :442. Nothing orphaned.
- Tested: 2.1 `yarn test tests/extension-prefs.test.ts` ran, exit 0, 4/4 pass; 1.1 and 3.1 carry no Verify: clause — no covering command. The m4v ingest, coverage, and sidecar /original cases sit in tests/m4v-ingest.test.ts and tests/serve-mode.test.ts:322.
- Optimal: advisory, nothing to report — the merge is a pure sibling module like locationReconciliation.ts and portableCacheMigration.ts; the launch-time write is one small idempotent localStorage write with no reaction on enabledFileExtensions.
- Reused: holds — common/ExifIO.ts:49 `import { getExtraResourcePath, isFileExtensionVideo } from './fs'`; src/frontend/stores/LocationStore.ts:16 `import { defaultEnabledExtensions, ExtensionPrefs, mergeExtensionPrefs } from './extensionPrefs'`; tests/mkv-ts-ingest.test.ts:26 imports isFileExtensionVideo from '../common/fs'. No existing preference-migration helper exists to reuse (UiStore.ts:1147 and FileStore.ts:1600 migrate inline; useLocalStorage.ts:7 is a React hook).
- Faithful: both Stated Requirements bullets ("m4v files are not showing up in the browser", "These need to be supported") are delivered by tasks 1.1 (the five lists, src/api/file.ts:74 et al.) and 2.1 (existing saved selections gain m4v, src/frontend/stores/extensionPrefs.ts:47); the only carried-behavior change — an unreadable saved selection now yields the defaults (EXR off) instead of every format — is written into the spec delta's second requirement and serves the same bullet.
- Reviewed: code-review.md run in full; 0 high, 0 medium, 5 low; Peer coverage: partial (all 11 source and test files returned; the 21 generated dist-web bundle files were not sent).
- Environment: doctor exit 1 — omp trailer and tool-call hooks absent in /home/rjdollete/dev/OneFolder, /home/rjdollete/dev/OneFolder.worktrees/linux-build-m9dgbe and this worktree; engine-stamp leg cannot check the dlx engine version (stamp 2.2.0) offline. changed_files 32. suite runs: 0 in 240 min, 0 deliberate re-runs, budget 3. verify runs: 1 ran, 0 reused, 0 covered. No OneFolder dev, serve, or staging server was running, so the walkthrough was skipped.

## Evidence audited

- [1.1 Add `'m4v'` to the video lane in five places.] — src/api/file.ts:74 — "'m4v',"
- [2.1 Create `src/frontend/stores/extensionPrefs.ts` and wire it into `s] — src/frontend/stores/extensionPrefs.ts:35 — "export function mergeExtensionPrefs(saved: unknown): IMG_EXTENSIONS_TYPE[] {"
- [3.1 Type-check and lint the changed files, then build both bundles.] — src/frontend/stores/LocationStore.ts:104 — "this.setSupportedImageExtensions(new Set(mergeExtensionPrefs(saved)));"

Box 3.1 cites only command output (tsc, eslint, yarn build), so its quote is read from the changed file those commands built. Box 2.1's Verify command ran now (exit 0); 1.1 and 3.1: no covering command.

## Findings

none

## Code review

Review standard: 001ce8ddb3cf5aa072e28e2cc5bbab28ff39cdc0
Peer part: path=common/ExifIO.ts part=1/1 blob=9f85df98a81a70f6ff8e4f34c82930fc22d09c59 status=returned reason=reviewed in the single combined diff call
Peer part: path=common/fs.ts part=1/1 blob=789211cc9119c4aa615d5b3fa8717b869962c4f8 status=returned reason=reviewed in the single combined diff call
Peer part: path=src/api/file.ts part=1/1 blob=e41646d71644b21e4c2880979bb5523ad264055b status=returned reason=reviewed in the single combined diff call
Peer part: path=src/frontend/image/ImageLoader.ts part=1/1 blob=1fedb88e0f492d4087b142ee0b4b11ffb521ae9a status=returned reason=reviewed in the single combined diff call
Peer part: path=src/frontend/stores/LocationStore.ts part=1/1 blob=3852ab4dddd89f92e1c248e43024ba982225a9bc status=returned reason=reviewed in the single combined diff call
Peer part: path=src/server/routes/images.ts part=1/1 blob=817234940e6d4dc4eff26448ee522a43b31174f8 status=returned reason=reviewed in the single combined diff call
Peer part: path=tests/mkv-ts-ingest.test.ts part=1/1 blob=6c3997c79144ff3a6185158ab6b4e5448cff4ee1 status=returned reason=reviewed in the single combined diff call
Peer part: path=tests/serve-mode.test.ts part=1/1 blob=d2e0ada81039230089a9cd856634014c38b865c0 status=returned reason=reviewed in the single combined diff call
Peer part: path=src/frontend/stores/extensionPrefs.ts part=1/1 blob=be1661ed408009aad1ff6d7991d7f5c1b042054d status=returned reason=reviewed in the single combined diff call
Peer part: path=tests/extension-prefs.test.ts part=1/1 blob=bfde4f00f97a3c4499a0701e60c1ae505df8e31b status=returned reason=reviewed in the single combined diff call
Peer part: path=tests/m4v-ingest.test.ts part=1/1 blob=ad1b21ae6fdae9376ada3f6f1c130e2db1a55f14 status=returned reason=reviewed in the single combined diff call
Peer part: path=dist-web/133.renderer.bundle.js part=1/1 blob=deleted status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/133.renderer.bundle.js.LICENSE.txt part=1/1 blob=deleted status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/143.renderer.bundle.js part=1/1 blob=c00e2ee90920b98fb2d28144903bf6b7b52d6964 status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/237.renderer.bundle.js part=1/1 blob=deleted status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/237.renderer.bundle.js.LICENSE.txt part=1/1 blob=deleted status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/351.renderer.bundle.js part=1/1 blob=e69de29bb2d1d6434b8b29ae775ad8c2e48c5391 status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/381.renderer.bundle.js part=1/1 blob=a485c09341f82f313500bcc5cf5568eb0bd7dd2b status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/381.renderer.bundle.js.LICENSE.txt part=1/1 blob=479a8e58bf4f59733bb0101694697f4b4989a113 status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/40.renderer.bundle.js part=1/1 blob=950e3b782fcc1d161820e4c42b673970fb416d27 status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/488.renderer.bundle.js part=1/1 blob=deleted status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/525.renderer.bundle.js part=1/1 blob=726e7d3d1cfde2f51e75a34d4d8be1f8de3d87b5 status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/525.renderer.bundle.js.LICENSE.txt part=1/1 blob=479a8e58bf4f59733bb0101694697f4b4989a113 status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/671.renderer.bundle.js part=1/1 blob=0e0c06f751343aa31f96d6c9c61adbc5e2fb185b status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/736.renderer.bundle.js part=1/1 blob=deleted status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/747.renderer.bundle.js part=1/1 blob=deleted status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/882.renderer.bundle.js part=1/1 blob=60a660f466a2d63b7499eda040c821c86df8b5ac status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/899.renderer.bundle.js part=1/1 blob=deleted status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/903.renderer.bundle.js part=1/1 blob=deleted status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/917.renderer.bundle.js part=1/1 blob=f9146ed897688cc016e65b60a989fd178eec3ed8 status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/945.renderer.bundle.js part=1/1 blob=deleted status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer part: path=dist-web/renderer.bundle.js part=1/1 blob=87f14a9f744c154bfabb2e733ab06242445c3311 status=unavailable reason=generated minified webpack bundle (yarn build output), not sent to peers
Peer coverage: partial

Call 1 (discarded): the prompt carried an unexpanded `$(DIFF)` placeholder instead of the diff, so the peers reviewed nothing; it was re-issued with the literal diff. Quorum: achieved (tier 1); Certainty: 0.883; Caller Agreement: 0.1; Arbiter: ok.

Call 2 (the review of record) — one part carrying the full source and test diff; the two new test files' header doc comments were trimmed, every code line verbatim.
Quorum: achieved (weight 5/3, escalated to tier 2)
Certainty: 0.85
Caller Agreement: 0.3
Arbiter: ok
Sources:
- claude-haiku-5-5 — ok, agreement 0.9
- qLLM — ok, agreement 0.8
- models/gemini-flash-lite-latest — ok, agreement 0.2
- deepseek-flash — ok, agreement 0.4
- claude-sonnet-5-5 — ok, agreement 0.85

Low findings (no action asked):
- src/frontend/stores/extensionPrefs.ts:45 — a build older than this change re-saves the preference as `{ extensions }` only, so the next launch of this build treats it as legacy and switches mov/mkv/ts/m4v back on even if the user had switched one off. Reached only by running an older build against the same profile (downgrade or a shared portable profile). PLAUSIBLE, low.
- src/frontend/stores/LocationStore.ts:104 — init() now writes localStorage on every launch with a saved selection, outside any try/catch; a setItem quota error would abort init before locations load. No supported environment fills localStorage today. PLAUSIBLE, low.
- tests/mkv-ts-ingest.test.ts:83 — the ExifIO check is tested through a copy of isVideoFile's extraction (the method is private), so a regression in common/ExifIO.ts:117-118 would still pass; the shared predicate itself is tested. Low.
- openspec/changes/support-m4v-playback/tasks.md (task 2.1) and design.md — describe `mergeExtensionPrefs(saved, all, legacyKnown)` and an exported LEGACY_KNOWN_EXTENSIONS; the code takes only `saved` and keeps the constant module-private (src/frontend/stores/extensionPrefs.ts:21, :35). Wording drift, behavior identical. Low.
- src/frontend/workers/visualSimilarity.worker.ts:195, src/frontend/workers/VisualSimilarityManager.ts:245, src/frontend/containers/ContentView/DuplicateGallery.tsx:1153 — duplicate-detection skip lists omit m4v (and mkv/ts/ogg, pre-existing); a .m4v is hashed from its generated thumbnail like mkv/ts today. Different feature, recorded in Blast Radius item 11. Low.

NOT A DEFECT items checked:
- Peer "high": a legacy selection that switched off mov/mkv/ts gets them back once — this is the specified behavior (spec delta, "A selection saved before this requirement existed SHALL treat mov, mkv, ts, and m4v as formats that did not exist yet") and the accepted risk in design.md Risks.
- Peer: src/frontend/image/playability.ts may not know m4v — it consults only the stored ffprobe codec/container strings, never the extension (src/frontend/image/playability.ts:81).
- Peer: an unreadable selection silently falls back to defaults — specified by the spec delta ("A saved selection the app cannot read SHALL fall back to the default selection") and implemented at src/frontend/stores/extensionPrefs.ts:40-41.
- ExifIO's lastIndexOf('.') instead of path.extname — a path whose only dot is in a folder name yields an extension containing '/', which isFileExtensionVideo rejects (common/fs.ts:103), and a bare '.mp4' name stays video as the old regex did.

## Advisory rules judged

- Stage decay: no — tasks.md has no Follow-ups heading, no task added after verification, and both discovery lines name what apply hit while doing the work.
- Declined discoveries: adequate — the whole-project tsc lib.webworker.d.ts duplicates come from the shared node_modules toolchain, not project files, and webpack/ts-jest builds are unaffected.
- Split-offs: no — the live siblings add-portable-serve-mode and support-mov-playback predate this change and were not created by its apply or verify.

## Live UI pass

skipped — unavailable: no OneFolder dev, serve-mode, or staging server was already running for the gallery surface (design.md has no UX section and lists no visual claims; the change edits no UI component or style, so the design detector is not armed)
