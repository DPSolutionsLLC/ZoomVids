import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadModule } from './extract-module.mjs';

const WebmIndex = loadModule('WebmIndex');

function bytesOf(parts) {
  const list = parts.map((p) => (p instanceof Uint8Array ? p : Uint8Array.from(p)));
  const out = new Uint8Array(list.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of list) { out.set(p, at); at += p.length; }
  return out;
}
function idBytes(hex) { return hex.match(/../g).map((h) => parseInt(h, 16)); }
function sizeBytes(n) {
  for (let len = 1; len <= 8; len++) {
    if (n < 2 ** (7 * len) - 1) {
      const out = [];
      let v = n;
      for (let i = len - 1; i >= 0; i--) { out[i] = v % 256; v = Math.floor(v / 256); }
      out[0] |= 0x80 >> (len - 1);
      return out;
    }
  }
  throw new Error('too big');
}
function el(id, ...parts) { const body = bytesOf(parts); return bytesOf([idBytes(id), sizeBytes(body.length), body]); }
function unknownSize(id) { return bytesOf([idBytes(id), [0x01, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]]); }
function uint(n, len = 4) { const out = []; for (let i = len - 1; i >= 0; i--) { out[i] = n % 256; n = Math.floor(n / 256); } return out; }
function str(s) { return [...s].map((c) => c.charCodeAt(0)); }
function blockBody(track, rel, flags, frame) { return bytesOf([sizeBytes(track), [(rel >> 8) & 255, rel & 255, flags], frame]); }
function simpleBlock(track, rel, flags, frame) { return el('a3', blockBody(track, rel, flags, frame)); }
function frame(first, length, fill) { return [first].concat(new Array(length - 1).fill(fill)); }
function indexOf(haystack, needle) {
  outer: for (let i = 0; i <= haystack.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) if (haystack[i + j] !== needle[j]) continue outer;
    return i;
  }
  return -1;
}

const ebmlHeader = el('1a45dfa3', el('4282', str('webm')));
const info = el('1549a966', el('2ad7b1', uint(1000000)));
function tracks(videoExtra = []) {
  return el('1654ae6b',
    el('ae', el('d7', [1]), el('83', [1]), el('86', str('V_VP9')), ...videoExtra, el('e0', el('b0', uint(320, 2)), el('ba', uint(240, 2)))),
    el('ae', el('d7', [2]), el('83', [2]), el('86', str('A_OPUS'))));
}
const frames = [frame(0x82, 10, 0xa1), frame(0x11, 6, 0xa2), frame(0x12, 7, 0xa3), frame(0x83, 8, 0xa4)];
function recorderFile(videoExtra) {
  return bytesOf([
    ebmlHeader, unknownSize('18538067'), info, tracks(videoExtra),
    unknownSize('1f43b675'), el('e7', [0]),
    simpleBlock(1, 0, 0x80, frames[0]), simpleBlock(2, 0, 0x80, [0xee, 0xee, 0xee, 0xee, 0xee]), simpleBlock(1, 33, 0x00, frames[1]),
    unknownSize('1f43b675'), el('e7', [66]),
    simpleBlock(1, 0, 0x00, frames[2]), simpleBlock(2, 5, 0x80, [0xee, 0xee, 0xee]), simpleBlock(1, 40, 0x80, frames[3]),
    el('1c53bb6b', el('bb', el('b3', [0])))
  ]);
}
function scanAll(file, chunk = file.length) {
  const scan = WebmIndex.createScanner();
  for (let pos = 0; pos < file.length; pos += chunk) scan.push(file.subarray(pos, pos + chunk), pos);
  return scan.result();
}

describe('readId', () => {
  test('reads 1-, 2-, 3- and 4-byte ids', () => {
    assert.deepEqual(WebmIndex.readId(Uint8Array.from([0xa3, 0x00]), 0), { id: 'a3', len: 1 });
    assert.deepEqual(WebmIndex.readId(Uint8Array.from([0x42, 0x86]), 0), { id: '4286', len: 2 });
    assert.deepEqual(WebmIndex.readId(Uint8Array.from([0x2a, 0xd7, 0xb1]), 0), { id: '2ad7b1', len: 3 });
    assert.deepEqual(WebmIndex.readId(Uint8Array.from([0x00, 0x1a, 0x45, 0xdf, 0xa3]), 1), { id: '1a45dfa3', len: 4 });
  });

  test('gives null when the bytes run out', () => {
    assert.equal(WebmIndex.readId(Uint8Array.from([0x1a, 0x45]), 0), null);
    assert.equal(WebmIndex.readId(new Uint8Array(0), 0), null);
  });
});

describe('readSize', () => {
  test('reads sizes 1 to 8 bytes long', () => {
    assert.deepEqual(WebmIndex.readSize(Uint8Array.from([0x81]), 0), { size: 1, len: 1, unknown: false });
    assert.deepEqual(WebmIndex.readSize(Uint8Array.from([0x40, 0x02]), 0), { size: 2, len: 2, unknown: false });
    assert.deepEqual(WebmIndex.readSize(Uint8Array.from([0x20, 0x01, 0x00]), 0), { size: 256, len: 3, unknown: false });
    assert.deepEqual(WebmIndex.readSize(Uint8Array.from([0x10, 0, 0, 4]), 0), { size: 4, len: 4, unknown: false });
    assert.deepEqual(WebmIndex.readSize(Uint8Array.from([0x08, 0, 0, 0, 5]), 0), { size: 5, len: 5, unknown: false });
    assert.deepEqual(WebmIndex.readSize(Uint8Array.from([0x04, 0, 0, 0, 0, 6]), 0), { size: 6, len: 6, unknown: false });
    assert.deepEqual(WebmIndex.readSize(Uint8Array.from([0x02, 0, 0, 0, 0, 0, 7]), 0), { size: 7, len: 7, unknown: false });
    assert.deepEqual(WebmIndex.readSize(Uint8Array.from([0x01, 0, 0, 0, 0, 0, 1, 0]), 0), { size: 256, len: 8, unknown: false });
  });

  test('all value bits set means the size is unknown', () => {
    assert.equal(WebmIndex.readSize(Uint8Array.from([0xff]), 0).unknown, true);
    assert.equal(WebmIndex.readSize(Uint8Array.from([0x7f, 0xff]), 0).unknown, true);
    assert.equal(WebmIndex.readSize(Uint8Array.from([0x01, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]), 0).unknown, true);
    assert.equal(WebmIndex.readSize(Uint8Array.from([0x7f, 0xfe]), 0).unknown, false);
  });

  test('gives null when the bytes run out', () => {
    assert.equal(WebmIndex.readSize(Uint8Array.from([0x40]), 0), null);
    assert.equal(WebmIndex.readSize(Uint8Array.from([0x01, 0, 0]), 0), null);
  });
});

describe('createScanner', () => {
  test('a recorder-style file gives only the video frames, with offsets, times, key frames and durations', () => {
    const file = recorderFile();
    const r = scanAll(file);
    assert.equal(r.timestampScale, 1000000);
    assert.deepEqual(r.track, { number: 1, codecId: 'V_VP9', codecPrivate: null, width: 320, height: 240, defaultDuration: 0 });
    assert.deepEqual(r.samples, [
      { offset: indexOf(file, frames[0]), size: 10, ts: 0, dur: 33000, key: true },
      { offset: indexOf(file, frames[1]), size: 6, ts: 33000, dur: 33000, key: false },
      { offset: indexOf(file, frames[2]), size: 7, ts: 66000, dur: 40000, key: false },
      { offset: indexOf(file, frames[3]), size: 8, ts: 106000, dur: Math.round((33000 + 33000 + 40000) / 3), key: true }
    ]);
    assert.equal(r.firstFrameByte, 0x82);
    assert.equal(r.laced, false);
    assert.equal(r.broken, false);
  });

  test('the last frame takes DefaultDuration when the track has one', () => {
    const r = scanAll(recorderFile([el('23e383', uint(33333000))]));
    assert.equal(r.samples[3].dur, 33333);
  });

  test('pushed in 7-byte chunks it gives the same result', () => {
    const file = recorderFile();
    assert.deepEqual(scanAll(file, 7), scanAll(file));
    assert.deepEqual(scanAll(file, 1), scanAll(file));
  });

  test('a block group is a key frame without a ReferenceBlock, and BlockDuration sets the last frame', () => {
    const groupA = el('a0', el('a1', blockBody(1, 0, 0, frame(0x82, 5, 0xb1))));
    const groupB = el('a0', el('a1', blockBody(1, 20, 0, frame(0x01, 5, 0xb2))), el('fb', [0xec]));
    const groupC = el('a0', el('a1', blockBody(1, 45, 0, frame(0x02, 5, 0xb3))), el('fb', [0xe7]), el('9b', [50]));
    const file = bytesOf([ebmlHeader, unknownSize('18538067'), info, tracks(), el('1f43b675', el('e7', [0]), groupA, groupB, groupC)]);
    const r = scanAll(file);
    assert.deepEqual(r.samples.map((s) => [s.ts, s.dur, s.key]), [[0, 20000, true], [20000, 25000, false], [45000, 50000, false]]);
    assert.equal(r.samples[1].offset, indexOf(file, frame(0x01, 5, 0xb2)));
    assert.equal(r.firstFrameByte, 0x82);
    assert.deepEqual(scanAll(file, 3), r);
  });

  test('a laced video block is flagged', () => {
    const file = bytesOf([ebmlHeader, unknownSize('18538067'), info, tracks(), unknownSize('1f43b675'), el('e7', [0]), simpleBlock(1, 0, 0x80 | 0x02, frame(0x82, 6, 0xc1))]);
    assert.equal(scanAll(file).laced, true);
  });

  test('needsBody reports the element it is waiting to see whole', () => {
    const file = recorderFile();
    const scan = WebmIndex.createScanner();
    const tracksAt = indexOf(file, idBytes('1654ae6b'));
    scan.push(file.subarray(0, tracksAt + 6), 0);
    assert.equal(scan.needsBody(), tracks().length);
    scan.push(file.subarray(tracksAt + 6), tracksAt + 6);
    assert.equal(scan.needsBody(), 0);
  });

  test('chunks pushed out of order are refused', () => {
    const scan = WebmIndex.createScanner();
    scan.push(new Uint8Array(4), 0);
    assert.throws(() => scan.push(new Uint8Array(4), 10), /in order/);
  });
});

describe('codecConfig', () => {
  const track = (codecId, codecPrivate = null) => ({ number: 1, codecId, codecPrivate, width: 320, height: 240, defaultDuration: 0 });

  test('VP8', () => {
    assert.deepEqual(WebmIndex.codecConfig(track('V_VP8'), 0x9d), { codec: 'vp8' });
  });

  test('VP9 takes its profile from the first key frame', () => {
    assert.deepEqual(WebmIndex.codecConfig(track('V_VP9'), 0x82), { codec: 'vp09.00.10.08' });
    assert.deepEqual(WebmIndex.codecConfig(track('V_VP9'), 0x90), { codec: 'vp09.02.10.10' });
    assert.deepEqual(WebmIndex.codecConfig(track('V_VP9'), 0xa0), { codec: 'vp09.01.10.08' });
  });

  test('AV1 reads profile, level, tier and bit depth from av1C', () => {
    const main = Uint8Array.from([0x81, 0x08, 0x00, 0x00]);
    assert.deepEqual(WebmIndex.codecConfig(track('V_AV1', main), null), { codec: 'av01.0.08M.08', description: main });
    const high = Uint8Array.from([0x81, 0x4d, 0xc0, 0x00]);
    assert.equal(WebmIndex.codecConfig(track('V_AV1', high), null).codec, 'av01.2.13H.10');
  });

  test('AVC builds avc1 from avcC and passes it as the description', () => {
    const avcC = Uint8Array.from([0x01, 0x64, 0x00, 0x1f, 0xff, 0xe1]);
    assert.deepEqual(WebmIndex.codecConfig(track('V_MPEG4/ISO/AVC', avcC), null), { codec: 'avc1.64001f', description: avcC });
  });

  test('other codecs give null', () => {
    assert.equal(WebmIndex.codecConfig(track('V_MPEGH/ISO/HEVC', Uint8Array.from([1, 2, 3, 4])), null), null);
    assert.equal(WebmIndex.codecConfig(track('V_MPEG4/ISO/AVC'), null), null);
  });
});
