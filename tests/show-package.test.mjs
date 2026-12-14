import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadModule } from './extract-module.mjs';

const ShowPackage = loadModule('ShowPackage');

const LIBRARY = {
  'rock.wav': { video: false, silent: false, name: 'Jingle Bell Rock' },
  'drums.mp4': { video: true, silent: false, name: 'JingleBell Drum YouT' },
  'quiet.mp4': { video: true, silent: true, name: 'Quiet clip' },
  'voice.wav': { video: false, silent: false, name: 'Welcome' },
  'other.wav': { video: false, silent: false, name: 'Bells' },
  'sing.wav': { video: false, silent: false, name: 'Singer' }
};
const look = (key) => LIBRARY[key] || null;

const source = (ref, role, muted, key, name) => ({ ref, role, muted: !!muted, key: key || ref + '.wav', name: name || ref });

function seededNoise(n, amp, seed) {
  const out = new Float32Array(n);
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    out[i] = (s / 4294967296 * 2 - 1) * amp;
  }
  return out;
}

function shifted(ref, by) {
  const out = new Float32Array(ref.length + by);
  out.set(ref, by);
  return out;
}

describe('sources', () => {
  test('Jingle Bell: a tagged .wav main track and a video Track 2 tagged Vocal', () => {
    const items = [{ id: 'a', key: 'rock.wav', role: 'instrumental', pair: { key: 'drums.mp4', role: 'vocal', offset: 0.5 } }];
    assert.deepEqual(ShowPackage.sources(items, [], look), [
      { ref: 'i0', role: 'instrumental', muted: false, name: 'Jingle Bell Rock', key: 'rock.wav' },
      { ref: 'p0', role: 'video', muted: false, name: 'JingleBell Drum YouT', key: 'drums.mp4' }
    ]);
  });

  test('a vocal-tagged audio track keeps its role and an untagged one is other', () => {
    const items = [{ key: 'sing.wav', role: 'vocal' }, { key: 'other.wav' }];
    assert.deepEqual(ShowPackage.sources(items, [], look).map((s) => s.role), ['vocal', 'other']);
  });

  test('spoken audio clips are other even when tagged, spoken video clips are video', () => {
    const spoken = [{ key: 'voice.wav', role: 'vocal' }, { key: 'drums.mp4' }];
    assert.deepEqual(ShowPackage.sources([], spoken, look).map((s) => [s.ref, s.role]), [['s0', 'other'], ['s1', 'video']]);
  });

  test('a silent video and a key not in the library are left out', () => {
    const items = [{ key: 'quiet.mp4' }, { key: 'gone.wav' }, { key: 'rock.wav', role: 'instrumental' }];
    assert.deepEqual(ShowPackage.sources(items, [{ key: 'gone.mp4' }], look).map((s) => s.ref), ['i2']);
  });

  test('muted follows the source\'s own mute', () => {
    const items = [{ key: 'rock.wav', mute: true, pair: { key: 'drums.mp4' } }];
    assert.deepEqual(ShowPackage.sources(items, [{ key: 'voice.wav', mute: true }], look).map((s) => s.muted), [true, false, true]);
  });

  test('refs run items (main then Track 2) and then spoken clips', () => {
    const items = [{ key: 'rock.wav', pair: { key: 'drums.mp4' } }, { key: 'sing.wav' }];
    assert.deepEqual(ShowPackage.sources(items, [{ key: 'voice.wav' }], look).map((s) => s.ref), ['i0', 'p0', 'i1', 's0']);
  });

  test('a pair with no key is not a source', () => {
    assert.deepEqual(ShowPackage.sources([{ key: 'rock.wav', pair: { offset: 1 } }], [], look).map((s) => s.ref), ['i0']);
  });
});

describe('tracks', () => {
  test('Jingle Bell shape: instrumental and video sound, both on', () => {
    const srcs = [source('i0', 'instrumental'), source('p0', 'video', false, 'drums.mp4')];
    assert.deepEqual(ShowPackage.tracks(srcs, 'm4a'), [
      { role: 'instrumental', file: 'instrumental.m4a', label: 'Instrumental', refs: ['i0'], startsOn: true, defaultOn: true },
      { role: 'video', file: 'video-sound.m4a', label: 'Video sound', refs: ['p0'], startsOn: true, defaultOn: true }
    ]);
  });

  test('order is instrumental, vocal, other, video whatever the source order', () => {
    const srcs = [source('s0', 'video'), source('i1', 'other'), source('i0', 'vocal'), source('p0', 'instrumental')];
    const out = ShowPackage.tracks(srcs, 'wav');
    assert.deepEqual(out.map((t) => t.role), ['instrumental', 'vocal', 'other', 'video']);
    assert.deepEqual(out.map((t) => t.file), ['instrumental.wav', 'vocal.wav', 'other.wav', 'video-sound.wav']);
    assert.equal(out[1].label, 'Vocal');
  });

  test('every source of a role goes in that one track', () => {
    const srcs = [source('i0', 'video', false, 'a.mp4'), source('p0', 'video', false, 'b.mp4'), source('s0', 'video', false, 'c.mp4')];
    assert.deepEqual(ShowPackage.tracks(srcs, 'm4a')[0].refs, ['i0', 'p0', 's0']);
  });

  test('other sources from the same file take that file\'s name', () => {
    const srcs = [source('i0', 'other', false, 'other.wav', 'Bells'), source('s0', 'other', false, 'other.wav', 'Bells')];
    assert.equal(ShowPackage.tracks(srcs, 'm4a')[0].label, 'Bells');
  });

  test('other sources from different files are Other sound', () => {
    const srcs = [source('i0', 'other', false, 'other.wav', 'Bells'), source('s0', 'other', false, 'voice.wav', 'Welcome')];
    assert.equal(ShowPackage.tracks(srcs, 'm4a')[0].label, 'Other sound');
  });

  test('all sources of a role muted: starts off, still in the package', () => {
    const out = ShowPackage.tracks([source('i0', 'instrumental'), source('p0', 'video', true), source('s0', 'video', true)], 'm4a');
    assert.equal(out.length, 2);
    assert.equal(out[1].startsOn, false);
    assert.equal(out[1].defaultOn, false);
  });

  test('one muted and one playing: starts on', () => {
    const out = ShowPackage.tracks([source('p0', 'video', true), source('s0', 'video', false)], 'm4a');
    assert.equal(out[0].startsOn, true);
  });

  test('a remembered choice wins over the default, but defaultOn still shows the default', () => {
    const srcs = [source('i0', 'instrumental'), source('p0', 'video', true)];
    const out = ShowPackage.tracks(srcs, 'm4a', { instrumental: false, video: true });
    assert.deepEqual(out.map((t) => [t.startsOn, t.defaultOn]), [[false, true], [true, false]]);
  });

  test('a choice for a role that is not there is ignored, and so is a non-boolean one', () => {
    const out = ShowPackage.tracks([source('i0', 'instrumental', true)], 'm4a', { vocal: true, instrumental: 'yes' });
    assert.equal(out.length, 1);
    assert.equal(out[0].startsOn, false);
  });

  test('no sources throws, never an empty package', () => {
    assert.throws(() => ShowPackage.tracks([], 'm4a'), /nothing in this project has sound/);
  });

  test('an unknown sound file type throws', () => {
    assert.throws(() => ShowPackage.tracks([source('i0', 'instrumental')], 'opus'), /unknown sound file type opus/);
  });
});

describe('isolate', () => {
  const items = () => [
    { id: 'a', key: 'rock.wav', in: 2, out: 90, gainDb: -3, role: 'instrumental', mute: true,
      pair: { key: 'drums.mp4', offset: 0.25, gainDb: 1, role: 'vocal' } },
    { id: 'b', key: 'sing.wav', role: 'vocal' }
  ];
  const spoken = () => [{ id: 'c', key: 'voice.wav', at: 10, mute: true }];

  test('only the given refs play; a muted source in refs is turned on', () => {
    const out = ShowPackage.isolate(items(), spoken(), ['i0', 's0']);
    assert.equal('mute' in out.items[0], false);
    assert.equal(out.items[0].pair.mute, true);
    assert.equal(out.items[1].mute, true);
    assert.equal('mute' in out.spoken[0], false);
  });

  test('main track and Track 2 are separate', () => {
    const out = ShowPackage.isolate(items(), spoken(), ['p0']);
    assert.equal(out.items[0].mute, true);
    assert.equal('mute' in out.items[0].pair, false);
  });

  test('keeps offset, gain and trim untouched', () => {
    const out = ShowPackage.isolate(items(), spoken(), ['p0']);
    assert.equal(out.items[0].pair.offset, 0.25);
    assert.equal(out.items[0].pair.gainDb, 1);
    assert.equal(out.items[0].gainDb, -3);
    assert.deepEqual([out.items[0].in, out.items[0].out], [2, 90]);
    assert.equal(out.spoken[0].at, 10);
  });

  test('never changes its inputs', () => {
    const inItems = items(), inSpoken = spoken();
    const before = JSON.stringify([inItems, inSpoken]);
    const out = ShowPackage.isolate(inItems, inSpoken, ['i1']);
    assert.equal(JSON.stringify([inItems, inSpoken]), before);
    assert.notEqual(out.items, inItems);
    assert.notEqual(out.items[0], inItems[0]);
    assert.notEqual(out.spoken[0], inSpoken[0]);
  });
});

describe('titleFor', () => {
  test('trims the name and adds the speed and key', () => {
    assert.equal(ShowPackage.titleFor('  My Song ', ' (90%, -3 key)'), 'My Song (90%, -3 key)');
    assert.equal(ShowPackage.titleFor('My Song', ''), 'My Song');
  });

  test('a blank name gives null, never an empty string', () => {
    for (const name of ['', '   ', undefined, null]) assert.equal(ShowPackage.titleFor(name, ' (90%)'), null);
  });
});

describe('durationSeconds', () => {
  test('rounds to 2 decimals', () => {
    assert.equal(ShowPackage.durationSeconds(183.4249), 183.42);
    assert.equal(ShowPackage.durationSeconds(183.425001), 183.43);
  });

  test('throws on zero, NaN and negative lengths', () => {
    for (const bad of [0, NaN, -5, Infinity]) assert.throws(() => ShowPackage.durationSeconds(bad), /length above zero/);
  });
});

describe('manifest', () => {
  const good = () => ({
    title: 'My Song (90%, -3 key)', durationSeconds: 183.42,
    tracks: [
      { role: 'instrumental', file: 'instrumental.m4a', label: 'Instrumental', refs: ['i0'], startsOn: true, defaultOn: true },
      { role: 'other', file: 'other.m4a', label: 'Bells', refs: ['s0'], startsOn: true, defaultOn: true },
      { role: 'video', file: 'video-sound.m4a', label: 'Video sound', refs: ['p0'], startsOn: false, defaultOn: false }
    ],
    createdAt: '2026-12-12T21:30:00Z'
  });

  test('the exact format 2, in order, with no refs or defaults in the tracks', () => {
    const out = ShowPackage.manifest(good());
    assert.deepEqual(out, {
      format: 'showsong', formatVersion: 2, title: 'My Song (90%, -3 key)', durationSeconds: 183.42,
      video: 'video.mp4',
      tracks: [
        { file: 'instrumental.m4a', role: 'instrumental', label: 'Instrumental', startsOn: true },
        { file: 'other.m4a', role: 'other', label: 'Bells', startsOn: true },
        { file: 'video-sound.m4a', role: 'video', label: 'Video sound', startsOn: false }
      ],
      createdBy: 'ZoomMedia', createdAt: '2026-12-12T21:30:00Z'
    });
    assert.deepEqual(Object.keys(out), ['format', 'formatVersion', 'title', 'durationSeconds', 'video', 'tracks', 'createdBy', 'createdAt']);
    for (const t of out.tracks) assert.deepEqual(Object.keys(t), ['file', 'role', 'label', 'startsOn']);
  });

  test('accepts every role', () => {
    for (const role of ShowPackage.ROLES) {
      const input = good();
      input.tracks = [Object.assign({}, input.tracks[0], { role })];
      assert.equal(ShowPackage.manifest(input).tracks[0].role, role);
    }
  });

  const broken = [
    ['an empty title', (o) => { o.title = ''; }, /missing its title/],
    ['a blank title', (o) => { o.title = '   '; }, /missing its title/],
    ['a zero length', (o) => { o.durationSeconds = 0; }, /missing its length/],
    ['no tracks', (o) => { o.tracks = []; }, /missing its sound files/],
    ['a blank file name', (o) => { o.tracks[1].file = ''; }, /missing its sound file name/],
    ['a bad role', (o) => { o.tracks[1].role = 'drums'; }, /missing its sound file role/],
    ['a blank label', (o) => { o.tracks[0].label = ' '; }, /missing its sound file label/],
    ['no starts-on setting', (o) => { delete o.tracks[2].startsOn; }, /missing its starts-on setting/],
    ['a starts-on setting that is not true or false', (o) => { o.tracks[0].startsOn = 'yes'; }, /missing its starts-on setting/],
    ['a date without Z', (o) => { o.createdAt = '2026-12-12T21:30:00'; }, /missing its date/],
    ['a date with milliseconds', (o) => { o.createdAt = '2026-12-12T21:30:00.123Z'; }, /missing its date/]
  ];
  for (const [what, change, message] of broken) {
    test('throws on ' + what, () => {
      const input = good();
      change(input);
      assert.throws(() => ShowPackage.manifest(input), message);
    });
  }
});

describe('tolerance and lengthCheck', () => {
  test('one frame plus a little, at least 0.1 s', () => {
    assert.equal(ShowPackage.tolerance(10), 0.11);
    assert.equal(ShowPackage.tolerance(30), 0.1);
  });

  test('all files within the tolerance are fine', () => {
    const files = [{ name: 'video.mp4', seconds: 183.5 }, { name: 'vocal.m4a', seconds: 183.42 }, { name: 'instrumental.m4a', seconds: 183.4 }];
    const chk = ShowPackage.lengthCheck(183.42, files, 0.11);
    assert.equal(chk.ok, true);
    assert.equal(chk.worst.name, 'video.mp4');
  });

  test('a file 0.42 s too long is named as the worst', () => {
    const files = [{ name: 'video.mp4', seconds: 183.5 }, { name: 'vocal.m4a', seconds: 183.84 }];
    const chk = ShowPackage.lengthCheck(183.42, files, 0.11);
    assert.equal(chk.ok, false);
    assert.equal(chk.worst.name, 'vocal.m4a');
    assert.ok(Math.abs(chk.worst.diff - 0.42) < 1e-9);
  });
});

describe('mismatchText', () => {
  test('longer, with the WAV hint only for m4a', () => {
    const chk = { ok: false, worst: { name: 'vocal.m4a', diff: 0.4213 } };
    assert.equal(ShowPackage.mismatchText(chk, 'm4a'),
      'vocal.m4a runs 0.42 s longer than the video. Small differences are normal, but this one isn\'t. Try exporting again or choose WAV. If it keeps happening, it\'s a ZoomMedia bug.');
    assert.doesNotMatch(ShowPackage.mismatchText(chk, 'wav'), /WAV/);
  });

  test('a negative difference reads as shorter', () => {
    const text = ShowPackage.mismatchText({ ok: false, worst: { name: 'instrumental.wav', diff: -1.5 } }, 'wav');
    assert.match(text, /^instrumental\.wav runs 1\.50 s shorter than the video\./);
  });
});

describe('probeSignal', () => {
  test('the same on every call, a burst at a quarter second and silence elsewhere', () => {
    const sr = 48000;
    const a = ShowPackage.probeSignal(sr), b = ShowPackage.probeSignal(sr);
    assert.equal(a.length, sr);
    assert.deepEqual(a, b);
    const start = 0.25 * sr, end = start + 0.1 * sr;
    let inside = 0;
    for (let i = 0; i < a.length; i++) {
      if (i < start || i >= end) assert.equal(a[i], 0, 'sample ' + i + ' should be silent');
      else { assert.ok(Math.abs(a[i]) <= 0.5); if (a[i] !== 0) inside++; }
    }
    assert.ok(inside > 0.09 * sr);
  });
});

describe('findLead', () => {
  const sr = 48000, ref = ShowPackage.probeSignal(sr), maxLag = Math.round(0.2 * sr);

  test('finds a 2112-sample delay', () => {
    const r = ShowPackage.findLead(ref, shifted(ref, 2112), maxLag);
    assert.equal(r.lag, 2112);
    assert.ok(r.score > 0.9);
  });

  test('finds no delay', () => {
    const r = ShowPackage.findLead(ref, ref, maxLag);
    assert.equal(r.lag, 0);
    assert.ok(r.score > 0.99);
  });

  test('still finds the delay under low noise', () => {
    const got = shifted(ref, 1024), noise = seededNoise(got.length, 0.02, 7);
    for (let i = 0; i < got.length; i++) got[i] += noise[i];
    const r = ShowPackage.findLead(ref, got, maxLag);
    assert.equal(r.lag, 1024);
    assert.ok(r.score > 0.9);
  });

  test('silence scores below 0.5', () => {
    assert.ok(ShowPackage.findLead(ref, new Float32Array(sr), maxLag).score < 0.5);
  });
});
