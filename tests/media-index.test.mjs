import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadModule } from './extract-module.mjs';

const Media = loadModule('Media');

function header(size, type, largeSize) {
  const bytes = new Uint8Array(16);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, size);
  for (let i = 0; i < 4; i++) bytes[4 + i] = type.charCodeAt(i);
  if (largeSize != null) { view.setUint32(8, Math.floor(largeSize / 4294967296)); view.setUint32(12, largeSize % 4294967296); }
  return bytes;
}

describe('boxHeader', () => {
  test('reads a normal 32-bit box', () => {
    assert.deepEqual(Media.boxHeader(header(391487, 'moov'), 0), { type: 'moov', size: 391487, header: 8 });
  });

  test('a size of 1 reads the 64-bit size that follows', () => {
    const big = 6 * 4294967296 + 12345; // a 24 GB mdat
    assert.deepEqual(Media.boxHeader(header(1, 'mdat', big), 0), { type: 'mdat', size: big, header: 16 });
  });

  test('a size of 0 means the box runs to the end of the file', () => {
    assert.equal(Media.boxHeader(header(0, 'mdat'), 0).size, 0);
  });

  test('fewer than 8 bytes gives null', () => {
    assert.equal(Media.boxHeader(new Uint8Array(5), 0), null);
  });

  test('reads from a position inside the bytes', () => {
    const bytes = new Uint8Array(24);
    bytes.set(header(28, 'ftyp'), 8);
    assert.deepEqual(Media.boxHeader(bytes, 8), { type: 'ftyp', size: 28, header: 8 });
  });
});

const samples = [
  { offset: 100, size: 50, ts: 0, key: true },
  { offset: 150, size: 10, ts: 33333, key: false },
  { offset: 160, size: 10, ts: 66667, key: false },
  { offset: 170, size: 40, ts: 100000, key: true },
  { offset: 210, size: 10, ts: 133333, key: false }
];

describe('keyIndexBefore', () => {
  test('picks the last key frame at or before the time', () => {
    assert.equal(Media.keyIndexBefore(samples, 120000), 3);
    assert.equal(Media.keyIndexBefore(samples, 100000), 3);
    assert.equal(Media.keyIndexBefore(samples, 99999), 0);
  });

  test('a time before the first sample gives 0', () => {
    assert.equal(Media.keyIndexBefore(samples, -5), 0);
  });
});

describe('readRuns', () => {
  test('stops before the run grows past maxBytes', () => {
    assert.equal(Media.readRuns(samples, 0, 70, 60), 3); // three samples span 100..170 = 70 bytes; the fourth makes 110
    assert.equal(Media.readRuns(samples, 0, 69, 60), 2); // 70 > 69, so only 100..160 = 60 bytes
    assert.equal(Media.readRuns(samples, 0, 110, 60), 4); // 100..210 is exactly 110
  });

  test('stops at maxCount samples', () => {
    assert.equal(Media.readRuns(samples, 1, 1e6, 2), 3);
  });

  test('always takes at least one sample, even one larger than maxBytes', () => {
    assert.equal(Media.readRuns(samples, 0, 10, 60), 1);
  });

  test('runs to the end of the list', () => {
    assert.equal(Media.readRuns(samples, 2, 1e6, 60), 5);
  });
});

function bytesOf(parts) {
  const list = parts.map((p) => (p instanceof Uint8Array ? p : Uint8Array.from(p)));
  const out = new Uint8Array(list.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of list) { out.set(p, at); at += p.length; }
  return out;
}
function u32(n) { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n >>> 0); return b; }
function i32(n) { const b = new Uint8Array(4); new DataView(b.buffer).setInt32(0, n); return b; }
function u64(n) { return bytesOf([u32(Math.floor(n / 4294967296)), u32(n % 4294967296)]); }
function box(type, ...parts) {
  const body = bytesOf(parts);
  return bytesOf([u32(body.length + 8), [...type].map((c) => c.charCodeAt(0)), body]);
}
function fullBox(type, version, flags, ...parts) { return box(type, [version, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255], ...parts); }

const SYNC = 0x02000000;
const NON_SYNC = 0x01010000;
const BASE_IS_MOOF = 0x020000;

function moofWith(...trafs) { return box('moof', fullBox('mfhd', 0, 0, u32(1)), ...trafs); }
// The moof's own length is needed for data_offset, and it does not depend on the offset's value.
function sizedMoof(build) { return build(moofWith(...build(null).trafs).length); }

describe('readTrex', () => {
  test('reads each track’s defaults from mvex', () => {
    const moov = box('moov', fullBox('mvhd', 0, 0, new Uint8Array(96)), box('mvex',
      fullBox('trex', 0, 0, u32(1), u32(1), u32(1001), u32(0), u32(0x10000)),
      fullBox('trex', 0, 0, u32(2), u32(1), u32(1024), u32(4), u32(0))));
    assert.deepEqual(Media.readTrex(moov), { 1: { dur: 1001, size: 0, flags: 0x10000 }, 2: { dur: 1024, size: 4, flags: 0 } });
  });

  test('a moov without mvex gives no defaults', () => {
    assert.deepEqual(Media.readTrex(box('moov', fullBox('mvhd', 0, 0, new Uint8Array(96)))), {});
  });
});

describe('fragmentSamples', () => {
  const MOOF_AT = 1000;

  test('per-sample sizes, durations and flags give offsets, times and key frames', () => {
    const make = (moofLen) => {
      const trun = fullBox('trun', 0, 0x01 | 0x100 | 0x200 | 0x400, u32(3), i32((moofLen || 0) + 8),
        u32(3000), u32(500), u32(SYNC), u32(3000), u32(200), u32(NON_SYNC), u32(3000), u32(100), u32(NON_SYNC));
      const trafs = [box('traf', fullBox('tfhd', 0, BASE_IS_MOOF, u32(1)), fullBox('tfdt', 1, 0, u64(90000)), trun)];
      return moofLen == null ? { trafs } : { moof: moofWith(...trafs), offset: moofLen + 8 };
    };
    const { moof, offset } = sizedMoof(make);
    const got = Media.fragmentSamples(moof, MOOF_AT, 1, {}, 0);
    assert.deepEqual(got, [
      { offset: MOOF_AT + offset, size: 500, dts: 90000, cts: 90000, dur: 3000, key: true },
      { offset: MOOF_AT + offset + 500, size: 200, dts: 93000, cts: 93000, dur: 3000, key: false },
      { offset: MOOF_AT + offset + 700, size: 100, dts: 96000, cts: 96000, dur: 3000, key: false }
    ]);
  });

  test('tfhd defaults win over trex, and first_sample_flags makes only sample 0 a key frame', () => {
    const tfhd = fullBox('tfhd', 0, BASE_IS_MOOF | 0x08 | 0x10 | 0x20, u32(1), u32(1001), u32(50), u32(0x10000));
    const trun = fullBox('trun', 0, 0x01 | 0x04, u32(3), i32(200), u32(SYNC));
    const moof = moofWith(box('traf', tfhd, fullBox('tfdt', 0, 0, u32(0)), trun));
    const got = Media.fragmentSamples(moof, MOOF_AT, 1, { 1: { dur: 9, size: 9, flags: 0 } }, 0);
    assert.deepEqual(got.map((s) => [s.offset, s.size, s.dur, s.key]), [[1200, 50, 1001, true], [1250, 50, 1001, false], [1300, 50, 1001, false]]);
  });

  test('with no defaults in tfhd, the trex defaults are used', () => {
    const trun = fullBox('trun', 0, 0x01 | 0x04, u32(2), i32(100), u32(SYNC));
    const moof = moofWith(box('traf', fullBox('tfhd', 0, BASE_IS_MOOF, u32(1)), fullBox('tfdt', 0, 0, u32(0)), trun));
    const got = Media.fragmentSamples(moof, 0, 1, { 1: { dur: 512, size: 64, flags: 0x10000 } }, 0);
    assert.deepEqual(got.map((s) => [s.offset, s.size, s.dts, s.dur, s.key]), [[100, 64, 0, 512, true], [164, 64, 512, 512, false]]);
  });

  test('a traf for another track is left out', () => {
    const other = box('traf', fullBox('tfhd', 0, BASE_IS_MOOF, u32(2)), fullBox('tfdt', 0, 0, u32(0)),
      fullBox('trun', 0, 0x01 | 0x100 | 0x200, u32(2), i32(100), u32(1024), u32(7), u32(1024), u32(7)));
    const mine = box('traf', fullBox('tfhd', 0, BASE_IS_MOOF, u32(1)), fullBox('tfdt', 0, 0, u32(0)),
      fullBox('trun', 0, 0x01 | 0x100 | 0x200 | 0x400, u32(1), i32(114), u32(3000), u32(900), u32(SYNC)));
    const got = Media.fragmentSamples(moofWith(other, mine), 0, 1, {}, 0);
    assert.deepEqual(got, [{ offset: 114, size: 900, dts: 0, cts: 0, dur: 3000, key: true }]);
  });

  test('a version 0 tfdt (32-bit) gives the start time', () => {
    const moof = moofWith(box('traf', fullBox('tfhd', 0, BASE_IS_MOOF | 0x08 | 0x10, u32(1), u32(1000), u32(10)), fullBox('tfdt', 0, 0, u32(123456)),
      fullBox('trun', 0, 0x01, u32(2), i32(0))));
    assert.deepEqual(Media.fragmentSamples(moof, 0, 1, {}, 0).map((s) => s.dts), [123456, 124456]);
  });

  test('a version 1 trun with negative composition offsets gives cts before dts', () => {
    const moof = moofWith(box('traf', fullBox('tfhd', 0, BASE_IS_MOOF | 0x10, u32(1), u32(10)), fullBox('tfdt', 1, 0, u64(6000)),
      fullBox('trun', 1, 0x01 | 0x100 | 0x800, u32(2), i32(0), u32(3000), i32(0), u32(3000), i32(-3000))));
    const got = Media.fragmentSamples(moof, 0, 1, {}, 0);
    assert.deepEqual(got.map((s) => [s.dts, s.cts]), [[6000, 6000], [9000, 6000]]);
    assert.ok(got[1].cts < got[1].dts);
  });

  test('a fragment with no tfdt starts where the last one ended', () => {
    const moof = moofWith(box('traf', fullBox('tfhd', 0, BASE_IS_MOOF | 0x08 | 0x10, u32(1), u32(1000), u32(10)), fullBox('trun', 0, 0x01, u32(2), i32(0))));
    assert.deepEqual(Media.fragmentSamples(moof, 0, 1, {}, 77000).map((s) => s.dts), [77000, 78000]);
  });

  test('a trun whose sample count runs past its box keeps only the entries inside it', () => {
    // Says 5 samples but holds entries for 2; everything else about the box is valid.
    const trun = fullBox('trun', 0, 0x01 | 0x100 | 0x200, u32(5), i32(0), u32(1000), u32(10), u32(1000), u32(20));
    const moof = moofWith(box('traf', fullBox('tfhd', 0, BASE_IS_MOOF, u32(1)), fullBox('tfdt', 0, 0, u32(0)), trun));
    const got = Media.fragmentSamples(moof, 0, 1, {}, 0);
    assert.deepEqual(got.map((s) => [s.offset, s.size, s.dts]), [[0, 10, 0], [10, 20, 1000]]);
  });
});

describe('samplesToClip', () => {
  // The mapping indexVideo used before it moved into samplesToClip, kept here to prove nothing changed.
  function oldMapping(raw, edits) {
    const scale = raw[0].timescale;
    let shift = null;
    if (edits) for (const e of edits) if (e.media_time >= 0) { shift = e.media_time * 1e6 / scale; break; }
    if (shift == null) { shift = Infinity; raw.forEach((s) => { shift = Math.min(shift, s.cts * 1e6 / s.timescale); }); }
    let end = 0;
    const samples = raw.map((s) => {
      const ts = Math.round(s.cts * 1e6 / s.timescale - shift), dur = Math.round(s.duration * 1e6 / s.timescale);
      if (ts + dur > end) end = ts + dur;
      return { offset: s.offset, size: s.size, ts, dur, key: !!s.is_sync };
    });
    return { samples, duration: end / 1e6 };
  }
  const mp4box = [
    { offset: 48, size: 900, cts: 2002, duration: 1001, timescale: 30000, is_sync: true },
    { offset: 948, size: 120, cts: 5005, duration: 1001, timescale: 30000, is_sync: false },
    { offset: 1068, size: 80, cts: 3003, duration: 1001, timescale: 30000, is_sync: false },
    { offset: 1148, size: 85, cts: 4004, duration: 1001, timescale: 30000, is_sync: false }
  ];
  const raw = mp4box.map((s) => ({ offset: s.offset, size: s.size, cts: s.cts, dur: s.duration, key: s.is_sync }));

  test('gives the same numbers as the old mapping, with and without an edit list', () => {
    assert.deepEqual(Media.samplesToClip(raw, 30000, null), oldMapping(mp4box, null));
    const edits = [{ media_time: -1 }, { media_time: 1001 }];
    assert.deepEqual(Media.samplesToClip(raw, 30000, edits), oldMapping(mp4box, edits));
  });

  test('without an edit list the first shown frame lands at zero', () => {
    const clip = Media.samplesToClip(raw, 30000, null);
    assert.deepEqual(clip.samples.map((s) => s.ts), [0, 100100, 33367, 66733]);
    assert.equal(clip.duration, (100100 + 33367) / 1e6);
  });

  test('the edit list media time sets the shift', () => {
    const clip = Media.samplesToClip(raw, 30000, [{ media_time: 1001 }]);
    assert.equal(clip.samples[0].ts, 33367);
    assert.equal(clip.duration, Math.max(...clip.samples.map((s) => s.ts + s.dur)) / 1e6);
  });
});

/* ---------- the end-of-video flush ---------- */
// A model of a hardware decoder: it keeps PIPELINE frames inside until flush(), and can
// only hand out a frame while fewer than POOL frames are still open. flush() resolves once
// every frame is out, so holding frames while awaiting it never finishes.
const PIPELINE = 8;
const POOL = 6;
let openFrames = 0;
const liveDecoders = new Set();
class FakeFrame {
  constructor(timestamp) { this.timestamp = timestamp; this.displayWidth = 4; this.displayHeight = 4; this.closed = false; openFrames++; }
  close() { if (this.closed) return; this.closed = true; openFrames--; liveDecoders.forEach((d) => d.pump()); }
}
class FakeDecoder {
  constructor(init) { this.output = init.output; this.error = init.error; this.pending = []; this.flushes = []; this.flushing = false; this.state = 'unconfigured'; this.decodeQueueSize = 0; this.busy = false; liveDecoders.add(this); }
  configure() { this.state = 'configured'; }
  decode(chunk) { this.pending.push(chunk.timestamp); this.pump(); }
  flush() {
    return new Promise((resolve, reject) => { this.flushing = true; this.flushes.push({ resolve, reject }); this.pump(); });
  }
  close() {
    this.state = 'closed'; this.pending = []; liveDecoders.delete(this);
    const waiting = this.flushes; this.flushes = [];
    waiting.forEach((f) => f.reject(new Error('closed')));
  }
  pump() {
    if (this.busy || this.state === 'closed') return;
    this.busy = true;
    setImmediate(() => {
      this.busy = false;
      if (this.state === 'closed') return;
      while (this.pending.length > (this.flushing ? 0 : PIPELINE) && openFrames < POOL) this.output(new FakeFrame(this.pending.shift()));
      if (this.flushing && !this.pending.length) {
        this.flushing = false;
        const done = this.flushes; this.flushes = [];
        done.forEach((f) => f.resolve());
      }
    });
  }
}
class FakeChunk { constructor(init) { Object.assign(this, init); } }

function installFakes() {
  const saved = { VideoDecoder: globalThis.VideoDecoder, EncodedVideoChunk: globalThis.EncodedVideoChunk };
  globalThis.VideoDecoder = FakeDecoder;
  globalThis.EncodedVideoChunk = FakeChunk;
  return () => { globalThis.VideoDecoder = saved.VideoDecoder; globalThis.EncodedVideoChunk = saved.EncodedVideoChunk; };
}
function withGuard(promise, ms) {
  let timer;
  const guard = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timed out')), ms); });
  return Promise.race([promise, guard]).finally(() => clearTimeout(timer));
}
const FRAME_US = 33333;
function clipSource(count) {
  const samples = [];
  for (let i = 0; i < count; i++) samples.push({ offset: i * 10, size: 10, ts: i * FRAME_US, dur: FRAME_US, key: i % 10 === 0, data: new Uint8Array(10) });
  const blob = { slice: (a, b) => ({ arrayBuffer: async () => new ArrayBuffer(b - a) }) };
  return { cfg: { codec: 'fake' }, samples, duration: count * FRAME_US / 1e6, blob };
}

// The frameAt loop as it was, awaiting the flush: the control that shows the model deadlocks.
async function oldFrameAt(t) {
  const us = Math.min(Math.max(0, t), this.src.duration) * 1e6, S = this.src.samples, self = this;
  if (!this.dec || this.err || this.dec.state === 'closed' || us < this.lastUs - 1 || us - this.lastUs > 3e6) this.reset(us);
  this.lastUs = us;
  for (let guard = 0; guard < 200000; guard++) {
    while (this.queue.length && this.queue[0].timestamp <= us + 500) { if (this.cur) this.cur.close(); this.cur = this.queue.shift(); }
    if (this.queue.length) { if (!this.cur) this.cur = this.queue.shift(); break; }
    if (this.err) throw this.err;
    if (this.next < S.length) {
      while (this.next < S.length && this.dec.decodeQueueSize < 4) {
        const s = S[this.next], data = await this.sampleData(this.next);
        this.next++;
        this.dec.decode(new EncodedVideoChunk({ type: s.key ? 'key' : 'delta', timestamp: s.ts, duration: s.dur, data }));
      }
    } else if (!this.ended) {
      await this.dec.flush();
      this.ended = true;
      continue;
    } else break;
    await new Promise((r) => { self.wake = r; setTimeout(r, 4); });
    this.wake = null;
  }
  return this.cur;
}

describe('the end-of-video flush', () => {
  test('ClipPlayer reaches the last frame while the decoder holds frames back', async () => {
    const restore = installFakes();
    const player = new Media.ClipPlayer(clipSource(20));
    try {
      for (let i = 0; i < 20; i++) {
        const frame = await withGuard(player.frameAt(i * FRAME_US / 1e6), 1000);
        assert.equal(frame.timestamp, i * FRAME_US);
      }
      const last = await withGuard(player.frameAt(player.src.duration), 1000);
      assert.equal(last.timestamp, 19 * FRAME_US);
      assert.equal(player.ended, true);
    } finally { player.close(); restore(); }
    assert.equal(openFrames, 0);
  });

  test('control: the old awaited flush never finishes on the same decoder', async () => {
    const restore = installFakes();
    const player = new Media.ClipPlayer(clipSource(20));
    player.frameAt = oldFrameAt;
    let stuck = false;
    try {
      for (let i = 0; i < 20; i++) await withGuard(player.frameAt(i * FRAME_US / 1e6), 300);
    } catch (err) { stuck = err.message === 'timed out'; }
    finally { player.close(); restore(); }
    assert.equal(stuck, true);
  });

  test('Player (motion background) gets past its loop point', async () => {
    const restore = installFakes();
    const src = clipSource(20);
    const player = new Media.Player(src);
    try {
      for (let i = 0; i < 26; i++) {
        const t = i * FRAME_US / 1e6 + 0.0001;
        const frame = await withGuard(player.frameAt(t), 1000);
        assert.equal(frame.timestamp, (i % 20) * FRAME_US);
      }
    } finally { player.close(); restore(); }
    assert.equal(openFrames, 0);
  });

  test('closing the player while a flush is waiting causes no unhandled rejection', async () => {
    const restore = installFakes();
    const player = new Media.ClipPlayer(clipSource(20));
    let unhandled = null;
    const onUnhandled = (err) => { unhandled = err; };
    process.on('unhandledRejection', onUnhandled);
    try {
      for (let i = 0; i < 12; i++) await withGuard(player.frameAt(i * FRAME_US / 1e6), 1000);
      assert.ok(player.flushing, 'the flush has started');
      player.close();
      await new Promise((r) => setTimeout(r, 20));
      assert.equal(unhandled, null);
      assert.equal(player.ended, false);
    } finally { process.off('unhandledRejection', onUnhandled); restore(); }
  });
});
