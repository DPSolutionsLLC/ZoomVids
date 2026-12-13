import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadModule } from './extract-module.mjs';

const ShowPackage = loadModule('ShowPackage');

const instrumental = (audio) => ({ version: 'music', file: 'instrumental.' + audio, role: 'instrumental', label: 'Instrumental' });
const vocal = (audio) => ({ version: 'vocals', file: 'vocal.' + audio, role: 'vocal', label: 'With vocals' });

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

describe('tracksFor', () => {
  for (const audio of ['wav', 'm4a']) {
    test('vocal and music both sound: two tracks, music first (' + audio + ')', () => {
      assert.deepEqual(ShowPackage.tracksFor({ hasVocal: true, musicHasSound: true, audio }),
        { tracks: [instrumental(audio), vocal(audio)], warning: null });
    });

    test('music would be silent: only the vocal track, with a warning (' + audio + ')', () => {
      assert.deepEqual(ShowPackage.tracksFor({ hasVocal: true, musicHasSound: false, audio }),
        { tracks: [vocal(audio)], warning: 'onlyVocal' });
    });

    test('no track marked Vocal: only instrumental, with a warning (' + audio + ')', () => {
      for (const musicHasSound of [true, false]) {
        assert.deepEqual(ShowPackage.tracksFor({ hasVocal: false, musicHasSound, audio }),
          { tracks: [instrumental(audio)], warning: 'noVocal' });
      }
    });
  }

  test('an unknown sound file type throws', () => {
    assert.throws(() => ShowPackage.tracksFor({ hasVocal: true, musicHasSound: true, audio: 'opus' }), /unknown sound file type opus/);
  });
});

describe('warningText', () => {
  test('a sentence for each warning, null for none', () => {
    assert.match(ShowPackage.warningText('noVocal'), /mark the vocal track as Vocal in Tracks/);
    assert.match(ShowPackage.warningText('onlyVocal'), /one sound file, With vocals/);
    assert.equal(ShowPackage.warningText(null), null);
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
    tracks: [instrumental('m4a'), vocal('m4a')], createdAt: '2026-12-12T21:30:00Z'
  });

  test('the exact format, in order, with no version in the tracks', () => {
    const out = ShowPackage.manifest(good());
    assert.deepEqual(out, {
      format: 'showsong', formatVersion: 1, title: 'My Song (90%, -3 key)', durationSeconds: 183.42,
      video: 'video.mp4',
      tracks: [
        { file: 'instrumental.m4a', role: 'instrumental', label: 'Instrumental' },
        { file: 'vocal.m4a', role: 'vocal', label: 'With vocals' }
      ],
      createdBy: 'ZoomMedia', createdAt: '2026-12-12T21:30:00Z'
    });
    assert.deepEqual(Object.keys(out), ['format', 'formatVersion', 'title', 'durationSeconds', 'video', 'tracks', 'createdBy', 'createdAt']);
    assert.deepEqual(Object.keys(out.tracks[0]), ['file', 'role', 'label']);
    assert.equal(out.tracks.some((t) => 'version' in t), false);
  });

  const broken = [
    ['an empty title', (o) => { o.title = ''; }, /missing its title/],
    ['a blank title', (o) => { o.title = '   '; }, /missing its title/],
    ['a zero length', (o) => { o.durationSeconds = 0; }, /missing its length/],
    ['no tracks', (o) => { o.tracks = []; }, /missing its sound files/],
    ['a blank file name', (o) => { o.tracks[1].file = ''; }, /missing its sound file name/],
    ['a bad role', (o) => { o.tracks[1].role = 'backing'; }, /missing its sound file role/],
    ['a blank label', (o) => { o.tracks[0].label = ' '; }, /missing its sound file label/],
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
