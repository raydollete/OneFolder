/**
 * Tests for M4V ingest recognition and video-list coverage
 * (change: support-m4v-playback).
 *
 * 'm4v' must be in the ingest allowlist and the authoritative video predicate.
 * The coverage test pins every hand-kept video list to VIDEO_FILE_EXTENSIONS,
 * so a format added to one list but not the others fails here instead of
 * silently never appearing in the gallery.
 */
import { IMG_EXTENSIONS } from '../src/api/file';
import { isFileExtensionVideo, mediaTypeMatches, VIDEO_FILE_EXTENSIONS } from '../common/fs';
import { VIDEO_FORMAT_MIME } from '../src/server/routes/images';

describe('M4V ingest', () => {
  it('IMG_EXTENSIONS includes m4v', () => {
    expect(IMG_EXTENSIONS).toContain('m4v');
  });

  it('m4v is recognized as video', () => {
    expect(isFileExtensionVideo('m4v')).toBe(true);
  });

  it('the Video filter shows m4v and the Images filter hides it', () => {
    expect(mediaTypeMatches('video', 'm4v')).toBe(true);
    expect(mediaTypeMatches('images', 'm4v')).toBe(false);
  });

  it('the web gallery serves m4v as video/mp4', () => {
    expect(VIDEO_FORMAT_MIME['m4v']).toBe('video/mp4');
  });
});

describe('video extension list coverage', () => {
  it.each(VIDEO_FILE_EXTENSIONS)('%s is in the ingest allowlist', (ext) => {
    expect(IMG_EXTENSIONS as readonly string[]).toContain(ext);
  });

  it.each(VIDEO_FILE_EXTENSIONS)('%s has a web-gallery MIME type', (ext) => {
    expect(VIDEO_FORMAT_MIME[ext]).toMatch(/^video\//);
  });
});
