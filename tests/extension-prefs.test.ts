/**
 * Saved file-format selection merge (change: support-m4v-playback).
 *
 * Formats added after a selection was saved switch on; formats the user
 * switched off stay off; an unreadable selection yields the defaults.
 */
import { IMG_EXTENSIONS, IMG_EXTENSIONS_TYPE } from '../src/api/file';
import {
  defaultEnabledExtensions,
  mergeExtensionPrefs,
} from '../src/frontend/stores/extensionPrefs';

const NEW_VIDEO: IMG_EXTENSIONS_TYPE[] = ['mov', 'mkv', 'ts', 'm4v'];

describe('mergeExtensionPrefs', () => {
  it('switches on the video formats a legacy selection never knew, and keeps EXR off', () => {
    const legacy = {
      extensions: IMG_EXTENSIONS.filter((ext) => !NEW_VIDEO.includes(ext) && ext !== 'exr'),
    };
    const enabled = mergeExtensionPrefs(legacy);
    for (const ext of NEW_VIDEO) {
      expect(enabled).toContain(ext);
    }
    expect(enabled).not.toContain('exr');
  });

  it('keeps m4v off when the user switched it off after it existed', () => {
    const saved = {
      extensions: IMG_EXTENSIONS.filter((ext) => ext !== 'm4v'),
      knownExtensions: [...IMG_EXTENSIONS],
    };
    const enabled = mergeExtensionPrefs(saved);
    expect(enabled).not.toContain('m4v');
    expect(enabled).toContain('mov');
  });

  it('falls back to the defaults for an unreadable selection', () => {
    expect(mergeExtensionPrefs({ extensions: 5 })).toEqual(defaultEnabledExtensions());
    expect(mergeExtensionPrefs(null)).toEqual(defaultEnabledExtensions());
  });

  it('drops a saved format the app no longer recognizes', () => {
    const saved = { extensions: ['jpg', 'xcf'], knownExtensions: [...IMG_EXTENSIONS, 'xcf'] };
    expect(mergeExtensionPrefs(saved)).toEqual(['jpg']);
  });
});
