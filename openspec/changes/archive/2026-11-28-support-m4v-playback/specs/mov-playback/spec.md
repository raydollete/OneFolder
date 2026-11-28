## ADDED Requirements

### Requirement: M4V files are ingested as video

The system SHALL treat files with the `m4v` extension as recognized video files. They SHALL be watched, ingested, listed, filtered, probed, and opened like `mp4`/`webm`/`ogg`/`mov`/`mkv`/`ts`, with `m4v` added to the extension allowlist and to the single authoritative video-extension predicate. Extension matching SHALL follow the existing path-identity policy: case-insensitive on Windows, case-preserving on Linux/macOS. Extension recognition is a file-discovery trigger only and SHALL NOT be a playability test. The read-only web gallery SHALL stream an `.m4v` original with content type `video/mp4`.

#### Scenario: M4V file appears in the gallery

- **WHEN** a folder containing `clip.m4v` is added as a library location
- **THEN** the file is ingested as a video file and shown in the gallery
- **AND** selecting "Video Only" shows it and "Images Only" hides it

#### Scenario: H.264 M4V plays with no badge

- **WHEN** an ingested `.m4v` file has been probed with `h264` video and `aac` audio
- **THEN** its thumbnail carries no "Not playable" lozenge and it plays in slide mode

#### Scenario: Web gallery streams an M4V original

- **WHEN** the read-only web gallery requests the original of an ingested `.m4v` file
- **THEN** the server streams it with content type `video/mp4` instead of refusing it with 415

### Requirement: Formats added after a saved format selection are switched on

When the user has saved a file-format selection in Settings, the system SHALL keep every format the user switched off as off. Any format the app recognizes that did not exist when that selection was saved SHALL be switched on. A selection saved before this requirement existed SHALL treat `mov`, `mkv`, `ts`, and `m4v` as formats that did not exist yet. A saved selection the app cannot read SHALL fall back to the default selection, the same as having none.

#### Scenario: Existing user sees M4V without visiting Settings

- **WHEN** a user's saved selection predates `m4v` and does not list it
- **THEN** on the next launch `m4v` is switched on and `.m4v` files are ingested

#### Scenario: Deliberately switched-off format stays off

- **WHEN** a user's saved selection was recorded after `m4v` existed and the user switched `m4v` off
- **THEN** on the next launch `m4v` stays switched off

#### Scenario: Experimental EXR stays off for an older selection

- **WHEN** a user's selection saved before this requirement does not list `exr`
- **THEN** on the next launch `exr` stays switched off
