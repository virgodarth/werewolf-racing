// R-024, AC-FE-09 c: the audio module's one request. It fetches a file track's fixed path under music/, resolved
// against the app's base URL (A-453), with no query, no body and no other input (R-016, Q-14): the default at load, any other track once picked (FR-149).
import { FILES, type FileTrackId } from './tunes';

/** The file's bytes; the caller decodes them with its own context's decodeAudioData. Rejects on a non-2xx answer. */
export async function loadFile(track: FileTrackId): Promise<ArrayBuffer> {
  if (!FILES[track]) throw new Error(`music: no file track ${track}`);
  const res = await fetch(FILES[track].file);
  if (!res.ok) throw new Error(`music: HTTP ${res.status}`);
  return res.arrayBuffer();
}
