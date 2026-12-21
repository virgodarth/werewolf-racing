// A file track's voice (R-024, A-513): the decoded buffer, gained and faded once, looped by a buffer source. Moved
// unchanged from synth.ts when the synthesised cues went (WI-20261221-01).
import type { Voice } from './mixer';
import type { FileTrack } from './tunes';

const dbToGain = (db: number) => 10 ** (db / 20);

/** C4 from a decoded file track (R-024): the prepared buffer itself, never copied, looped between its loop points. */
export const fileVoice = (ctx: BaseAudioContext, buf: AudioBuffer, f: FileTrack, out: AudioNode, at: number): Voice => bufferVoice(ctx, buf, true, out, at, f);

/** Applies a file track's fixed gain and a 10 ms fade at both ends, once, to a freshly decoded buffer (AC-FE-11). */
export function prepareFile(buf: AudioBuffer, f: FileTrack): AudioBuffer {
  const k = dbToGain(f.gainDb);
  const fade = Math.round(buf.sampleRate * 0.01);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const x = buf.getChannelData(c);
    for (let i = 0; i < x.length; i++) x[i]! *= k * Math.min(1, i / fade, (x.length - 1 - i) / fade);
  }
  return buf;
}

function bufferVoice(ctx: BaseAudioContext, buf: AudioBuffer, loop: boolean, out: AudioNode, at: number, points?: FileTrack): Voice {
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = loop;
  if (points) [src.loopStart, src.loopEnd] = [points.loopStart, points.loopEnd];
  src.connect(out);
  src.start(at);
  const voice: Voice = {
    duration: loop ? Infinity : buf.length / buf.sampleRate,
    stop: (t) => {
      try {
        src.stop(t);
      } catch {
        // already stopped
      }
    },
    onended: null,
  };
  src.onended = () => {
    src.disconnect();
    voice.onended?.();
  };
  return voice;
}
