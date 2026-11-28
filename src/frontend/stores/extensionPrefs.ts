import { IMG_EXTENSIONS, IMG_EXTENSIONS_TYPE } from '../../api/file';

/**
 * Saved file-format selection (change: support-m4v-playback).
 *
 * `knownExtensions` records which formats existed when the selection was saved,
 * so a format added to IMG_EXTENSIONS later can be told apart from one the user
 * switched off. Older builds read only `extensions` and ignore the new field.
 */
export type ExtensionPrefs = {
  extensions: IMG_EXTENSIONS_TYPE[];
  knownExtensions: IMG_EXTENSIONS_TYPE[];
};

/**
 * The formats a selection saved before `knownExtensions` existed is assumed to
 * have known: every format except the video containers added since (mov, mkv,
 * ts, m4v), so those switch on once and any other format the user switched off
 * (EXR, off by default) stays off.
 */
const LEGACY_KNOWN_EXTENSIONS: readonly IMG_EXTENSIONS_TYPE[] = IMG_EXTENSIONS.filter(
  (ext) => !['mov', 'mkv', 'ts', 'm4v'].includes(ext),
);

/** The selection used when none is saved: everything except experimental EXR. */
export function defaultEnabledExtensions(): IMG_EXTENSIONS_TYPE[] {
  return IMG_EXTENSIONS.filter((ext) => ext !== 'exr');
}

/**
 * Resolve the enabled formats from a saved selection of unknown shape:
 * the saved formats still recognized, plus every recognized format the
 * selection never knew about. An unreadable selection yields the defaults.
 */
export function mergeExtensionPrefs(saved: unknown): IMG_EXTENSIONS_TYPE[] {
  const prefs = (typeof saved === 'object' && saved !== null ? saved : {}) as Record<
    string,
    unknown
  >;
  if (!Array.isArray(prefs.extensions)) {
    return defaultEnabledExtensions();
  }
  const enabled = new Set<unknown>(prefs.extensions);
  const known = new Set<unknown>(
    Array.isArray(prefs.knownExtensions) ? prefs.knownExtensions : LEGACY_KNOWN_EXTENSIONS,
  );
  return IMG_EXTENSIONS.filter((ext) => enabled.has(ext) || !known.has(ext));
}
