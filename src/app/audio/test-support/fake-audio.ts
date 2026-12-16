// A fake BaseAudioContext for Node tests (A-360, A-301): records every node and every parameter automation and
// computes a parameter's value at any time, so ramps and ducking are checked without rendering sound.
type Ev = { kind: 'set' | 'target' | 'linear'; time: number; value: number; tau?: number };

export class FakeParam {
  readonly events: Ev[] = [];
  constructor(public value: number) {}
  setValueAtTime(value: number, time: number) {
    this.events.push({ kind: 'set', time, value });
    return this;
  }
  setTargetAtTime(value: number, time: number, tau: number) {
    this.events.push({ kind: 'target', time, value, tau });
    return this;
  }
  linearRampToValueAtTime(value: number, time: number) {
    this.events.push({ kind: 'linear', time, value });
    return this;
  }
  exponentialRampToValueAtTime(value: number, time: number) {
    return this.linearRampToValueAtTime(value, time); // close enough for the checks that read it
  }
  cancelScheduledValues(time: number) {
    for (let i = this.events.length - 1; i >= 0; i--) if (this.events[i]!.time >= time) this.events.splice(i, 1);
    return this;
  }
  cancelAndHoldAtTime(time: number) {
    const v = this.at(time);
    this.cancelScheduledValues(time);
    return this.setValueAtTime(v, time);
  }
  /** The value at time t, following the Web Audio automation rules this code uses. */
  at(t: number): number {
    let v = this.value;
    let t0 = 0;
    let target: Ev | null = null;
    const evs = [...this.events].sort((a, b) => a.time - b.time);
    for (const e of evs) {
      if (e.kind === 'linear') {
        const from = target ? target.value + (v - target.value) * Math.exp(-(e.time - t0) / target.tau!) : v;
        if (t < e.time) {
          const base = target ? target.value + (v - target.value) * Math.exp(-(t - t0) / target.tau!) : v;
          return target ? base : from + (e.value - from) * ((t - t0) / (e.time - t0 || 1));
        }
        v = e.value;
        t0 = e.time;
        target = null;
        continue;
      }
      if (e.time > t) break;
      if (target) v = target.value + (v - target.value) * Math.exp(-(e.time - t0) / target.tau!);
      t0 = e.time;
      if (e.kind === 'set') {
        v = e.value;
        target = null;
      } else target = e;
    }
    if (target) return target.value + (v - target.value) * Math.exp(-(t - t0) / target.tau!);
    return v;
  }
}

export class FakeNode {
  readonly outputs: FakeNode[] = [];
  readonly gain = new FakeParam(1);
  readonly frequency = new FakeParam(440);
  readonly detune = new FakeParam(0);
  readonly Q = new FakeParam(1);
  readonly playbackRate = new FakeParam(1);
  readonly pan = new FakeParam(0);
  type = '';
  buffer: unknown = null;
  loop = false;
  loopStart = 0;
  loopEnd = 0;
  startedAt: number | null = null;
  stoppedAt: number | null = null;
  onended: (() => void) | null = null;
  disconnected = false;
  constructor(readonly ctx: FakeAudioContext, readonly kind: string) {
    ctx.nodes.push(this);
  }
  connect<T>(n: T): T {
    this.outputs.push(n as unknown as FakeNode);
    return n;
  }
  disconnect() {
    this.outputs.length = 0;
    this.disconnected = true;
  }
  start(when = 0) {
    this.startedAt = when;
  }
  stop(when = 0) {
    this.stoppedAt = when;
  }
  setPeriodicWave() {}
}

export class FakeAudioContext {
  readonly nodes: FakeNode[] = [];
  currentTime = 0;
  sampleRate = 48_000;
  outputLatency = 0.01;
  state: 'suspended' | 'running' | 'closed' = 'running';
  readonly calls: string[] = [];
  readonly destination: FakeNode;
  constructor() {
    this.destination = new FakeNode(this, 'destination');
  }
  createGain() {
    return new FakeNode(this, 'gain');
  }
  createOscillator() {
    return new FakeNode(this, 'oscillator');
  }
  createBufferSource() {
    return new FakeNode(this, 'bufferSource');
  }
  createBiquadFilter() {
    return new FakeNode(this, 'biquad');
  }
  createStereoPanner() {
    return new FakeNode(this, 'panner');
  }
  createDynamicsCompressor() {
    return new FakeNode(this, 'compressor');
  }
  createBuffer(channels: number, length: number, sampleRate: number) {
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    return { numberOfChannels: channels, length, sampleRate, duration: length / sampleRate, getChannelData: (c: number) => data[c]! };
  }
  /** WI-20261216-01: a decode gives a 2 s stereo buffer of a constant 0.5, so the stored gain can be read back. */
  decoded = 0;
  decodeAudioData(_bytes: ArrayBuffer) {
    this.decoded++;
    const b = this.createBuffer(2, this.sampleRate * 2, this.sampleRate);
    for (let c = 0; c < 2; c++) b.getChannelData(c).fill(0.5);
    return Promise.resolve(b as unknown as AudioBuffer);
  }
    resume() {
    this.calls.push('resume');
    this.state = 'running';
    return Promise.resolve();
  }
  suspend() {
    this.calls.push('suspend');
    this.state = 'suspended';
    return Promise.resolve();
  }
  /** The fake as the type the module takes. */
  get asContext(): BaseAudioContext {
    return this as unknown as BaseAudioContext;
  }
  playing(): FakeNode[] {
    return this.nodes.filter((n) => n.startedAt !== null && (n.stoppedAt === null || n.stoppedAt > this.currentTime));
  }
}

/** −60 dB, the floor a mute or a cut ramps to. */
export const dB = (g: number) => 20 * Math.log10(g);
