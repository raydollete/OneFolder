# Design — support-m4v-playback

## Approach

The change does two things: it recognizes `m4v` as video, and it fixes the saved extensions preference so new formats reach existing users.

### Recognize `m4v`

1. `src/api/file.ts`: add `'m4v'` to `IMG_EXTENSIONS` beside `'mov'`.
2. `common/fs.ts`: add `'m4v'` to `VIDEO_FILE_EXTENSIONS`, then export the list (`readonly`) so tests can check other sites against it.
3. `common/ExifIO.ts`: replace the `isVideoFile` regex with `isFileExtensionVideo(path.extname(filepath).slice(1).toLowerCase())`. That removes one hand-kept copy of the list. ExifIO already imports from `./fs`.
4. `src/frontend/image/ImageLoader.ts`: add `m4v: 'web'`. The compiler enforces this once step 1 lands.
5. `src/server/routes/images.ts`: add `m4v: 'video/mp4'` to `VIDEO_FORMAT_MIME`, then export the map for a coverage test.
6. Add a coverage test: every entry in `VIDEO_FILE_EXTENSIONS` must appear in `IMG_EXTENSIONS`, in `VIDEO_FORMAT_MIME`, and pass ExifIO's video check. The next missing format then fails CI instead of disappearing silently.

Playability needs no change. ffprobe reports `.m4v` as `format_name` `mov,mp4,m4a,3gp,3g2,mj2`, and the existing codec table applies to it.

### Fix the saved preference

1. The saved preference becomes `{ extensions, knownExtensions }`. `knownExtensions` is `IMG_EXTENSIONS` at the moment of saving.
2. `init()` computes `enabled = (saved.extensions ∩ IMG_EXTENSIONS) ∪ (IMG_EXTENSIONS − known)`.
3. A legacy preference (no `knownExtensions`) uses a frozen `LEGACY_KNOWN_EXTENSIONS`: today's `IMG_EXTENSIONS` minus `mov`, `mkv`, `ts`, `m4v`.
   - Those four formats switch on once.
   - `exr`, and any other format the user switched off, stays off.
4. A preference that is malformed (`extensions` not an array) falls back to the defaults, the same as having no preference.
5. After the merge, `init()` writes the preference back in the new shape.

Pure helper: put the merge in one exported function, `mergeExtensionPrefs(saved, all, legacyKnown)`, in a new module `src/frontend/stores/extensionPrefs.ts` beside `LocationStore.ts`. No test imports `LocationStore.ts` today (its dependency graph includes the platform seam and the probe pass), so a separate module is what makes the merge unit-testable.

## Decisions

- Keep the lists where they are, and pin them with a coverage test.
  - Not chosen: one shared constant. `IMG_EXTENSIONS` lives in `src/api`, and `common/` does not import from `src/`.
  - The test delivers the single source of truth's benefit without moving the module boundary.
- Record the set of known formats, not a version number. A version number would need a hand-kept table mapping each version to its format list. A recorded set is self-describing.
- Serve `.m4v` as `video/mp4`, not `video/x-m4v`. `video/mp4` is the type every browser's `<video>` accepts. `.m4v` is an MP4 profile.

## Risks / Trade-offs

- [A user who deliberately switched off `mov`/`mkv`/`ts` gets them back once] → accepted. The legacy preference cannot tell a deliberate choice from a format that did not exist yet. After the first write-back, choices are recorded exactly.
- [A FairPlay-protected iTunes `.m4v` probes as `h264` but cannot decode] → accepted. There is no badge and the player shows its normal failure; the spec decides playability from probe facts only.
- [The web build's LocationStore reads the same preference] → the merge is pure and runs the same way in both bundles.

## Migration Plan

- No database migration. The preference upgrades itself on first launch.
- Rollback: an older build reads `extensions` and ignores `knownExtensions`, so the new shape stays backward-compatible.

## External Review

### Peer Review Verdict

Quorum: achieved (weight 2/2, escalated to tier 1)
Certainty: 0.875
Caller Agreement: 0.35
Arbiter: ok
Sources:
- anthropic-claude-haiku-5-5 (claude-haiku-5-5) — ok, agreement n/a
- local-ai-qllm (qLLM) — ok, agreement 0.9
- google-gemini-flash-lite (models/gemini-flash-lite-latest) — ok, agreement 0.85
- deepseek-flash (deepseek-flash) — ok, agreement n/a

### Review Feedback

Consensus feedback recorded verbatim:
- "Centralize the video/image extension lists into one shared source of truth that includes m4v, derive the dependent lists, MIME map, and regex from it" — ACCEPTED in part.
  - The ExifIO regex now derives from `isFileExtensionVideo`, and a coverage test pins `IMG_EXTENSIONS` and `VIDEO_FORMAT_MIME` to `VIDEO_FILE_EXTENSIONS`.
  - A literal single constant is rejected, because `common/` cannot import `src/api`.
- "use Set/Map lookups" — REJECTED. The lists hold about 25 entries and are checked once per file at ingest, so a lookup structure buys nothing measurable.
- "serve it with MIME video/mp4 for browser compatibility" — ACCEPTED. The design changed from `video/x-m4v` to `video/mp4`.
- "Version the LocationStore localStorage payload and, on load, union in default-on formats added after the saved version while preserving explicit user choices and validating malformed prefs" — ACCEPTED in substance.
  - The design records the known-format set instead of a version number (see Decisions), and adds malformed-preference fallback.
- "treat DRM/FairPlay or unsupported-codec files as unplayable when probing or decoding fails" — REJECTED. The `mov-playback` spec requires probe errors to stay unprobed and never be badged. Decode-failure detection is new behavior that nobody asked for.
- "Blast radius includes ... any hard-coded video arrays such as the visual-similarity list" — REJECTED. Those skip lists belong to visual similarity, a different feature, and already omit `mkv`/`ts`. Nothing in this request touches them.
- Caller agreement 0.35 is below the floor. The design was revised toward the consensus: it derives the ExifIO check, adds the coverage test, switches the MIME to `video/mp4`, and adds the malformed-preference fallback. The remaining gap is the rejected points above.
