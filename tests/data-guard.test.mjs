import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadModule } from './extract-module.mjs';

const DataGuard = loadModule('DataGuard');

const WORK = ['saved', 'libmeta', 'folders', 'scriptures', 'scriptureUses', 'fonts', 'projFolders', 'hymnSkip', 'hymnFolders'];

function keysFor(prefix) {
  return { saved: prefix + 'saved', libmeta: prefix + 'libmeta', work: WORK.map((k) => prefix + k) };
}

function data(saved, extras = {}, prefix = 'hp.') {
  const map = {};
  if (saved) map[prefix + 'saved'] = JSON.stringify(saved);
  for (const [k, v] of Object.entries(extras)) map[prefix + k] = JSON.stringify(v);
  return map;
}

function sum(map, prefix = 'hp.') {
  return DataGuard.summary(map, keysFor(prefix));
}

const SAMPLE = sum(data(null, { work: { name: '', items: [1, 2] }, libmeta: { 'sample:a': { title: 'Tone' } } }));
const REAL_A = sum(data({ Sunday: {}, Easter: {} }, { libmeta: { 'a.mp3|10': { title: 'A' } } }));
const REAL_B = sum(data({ Sunday: {}, Christmas: {} }, { libmeta: { 'a.mp3|10': { title: 'A' } } }));

function situation(changes = {}) {
  return {
    file: { state: 'ok', savedAt: 1000, writer: 'bOther', sum: REAL_A, ...changes.file },
    browser: { savedAt: 2000, sum: REAL_B, ...changes.browser },
    browserId: 'bMe',
    resumed: false,
    ...changes.top
  };
}

test('a sample-only browser that saved more recently takes the real file (the bug)', () => {
  assert.equal(DataGuard.isReal(SAMPLE), false);
  const s = situation({ browser: { sum: SAMPLE, savedAt: 9000 }, file: { savedAt: 1000, writer: 'bOther' } });
  assert.equal(DataGuard.decide(s).action, 'import');
});

test('an unreadable file is left alone, whatever the browser holds', () => {
  assert.equal(DataGuard.decide(situation({ file: { state: 'unreadable', sum: null } })).action, 'blocked');
  assert.equal(DataGuard.decide(situation({ file: { state: 'unreadable', sum: null }, browser: { sum: SAMPLE } })).action, 'blocked');
});

test('a missing file is written from the browser', () => {
  assert.equal(DataGuard.decide(situation({ file: { state: 'missing', sum: null } })).action, 'write');
  assert.equal(DataGuard.decide(situation({ file: { state: 'missing', sum: null }, browser: { sum: SAMPLE } })).action, 'write');
});

test('both real, different and not paired asks, whichever is newer', () => {
  assert.equal(DataGuard.decide(situation({ file: { savedAt: 1000 }, browser: { savedAt: 2000 } })).action, 'ask');
  assert.equal(DataGuard.decide(situation({ file: { savedAt: 3000 }, browser: { savedAt: 2000 } })).action, 'ask');
});

test('the same work on both sides needs no question, ignoring view settings and the working copy', () => {
  const browser = sum(data({ Sunday: {}, Easter: {} }, { libmeta: { 'a.mp3|10': { title: 'A' } }, work: { name: 'x' }, collapsed: { song: true } }));
  const file = sum(data({ Easter: {}, Sunday: {} }, { libmeta: { 'a.mp3|10': { title: 'A' } }, work: { name: 'y' }, collapsed: {} }));
  const s = situation({ file: { sum: file, savedAt: 1 }, browser: { sum: browser, savedAt: 99999 } });
  assert.equal(DataGuard.decide(s).action, 'same');
});

test('a paired browser and folder keep the newer copy', () => {
  assert.notEqual(REAL_A.fingerprint, REAL_B.fingerprint);
  const paired = { writer: 'bMe' };
  assert.equal(DataGuard.decide(situation({ file: { ...paired, savedAt: 1000 }, browser: { savedAt: 2000 } })).action, 'write');
  assert.equal(DataGuard.decide(situation({ file: { ...paired, savedAt: 3000 }, browser: { savedAt: 2000 } })).action, 'import');
});

test('a file with no writer counts as paired only when the remembered folder is reopened', () => {
  const legacy = { writer: null, savedAt: 3000 };
  assert.equal(DataGuard.decide(situation({ file: legacy, top: { resumed: true } })).action, 'import');
  assert.equal(DataGuard.decide(situation({ file: { ...legacy, savedAt: 1000 }, top: { resumed: true } })).action, 'write');
  assert.equal(DataGuard.decide(situation({ file: legacy, top: { resumed: false } })).action, 'ask');
});

test('a file written by another browser is not paired even when reopened', () => {
  assert.equal(DataGuard.decide(situation({ file: { writer: 'bOther' }, top: { resumed: true } })).action, 'ask');
});

test('a file with no projects is replaced by a browser that has some', () => {
  const noProjects = sum(data(null, { libmeta: { 'a.mp3|10': { title: 'A' } } }));
  assert.equal(DataGuard.decide(situation({ file: { sum: noProjects, savedAt: 5000 } })).action, 'write');
});

test('summary ignores sample library entries and key order', () => {
  const withSample = sum(data({ A: {} }, { libmeta: { 'x.mp3|1': { t: 1 }, 'sample:tone': { t: 2 } } }));
  const without = sum(data({ A: {} }, { libmeta: { 'x.mp3|1': { t: 1 } } }));
  assert.equal(withSample.fingerprint, without.fingerprint);
  const ordered = sum(data({ A: { a: 1, b: 2 } }, { folders: ['x'] }));
  const reordered = sum(data({ A: { b: 2, a: 1 } }, { folders: ['x'] }));
  assert.equal(ordered.fingerprint, reordered.fingerprint);
});

test('summary lists the raw saved keys, sorted, for either page', () => {
  assert.deepEqual(sum(data({ Zebra: {}, 'f1\u001FApple': {}, Mango: {} })).projects, ['Mango', 'Zebra', 'f1\u001FApple']);
  assert.deepEqual(sum(data({ Song: {}, Alpha: {} }, {}, 'kp.'), 'kp.').projects, ['Alpha', 'Song']);
  assert.deepEqual(sum(data({ Song: {} }, {}, 'kp.'), 'hp.').projects, []);
});

test('summary treats a damaged value as missing', () => {
  assert.deepEqual(DataGuard.summary({ 'hp.saved': '{oops' }, keysFor('hp.')).projects, []);
});

test('isEmpty is true for an empty or sample-only browser, false with a real library entry', () => {
  assert.equal(DataGuard.isEmpty(sum({})), true);
  assert.equal(DataGuard.isEmpty(sum(data(null, { libmeta: { 'sample:a': {} }, folders: [], hymnSkip: {} }))), true);
  assert.equal(DataGuard.isEmpty(SAMPLE), true);
  assert.equal(DataGuard.isEmpty(sum(data(null, { libmeta: { 'a.mp3|10': { title: 'A' } } }))), false);
});

test('backupName dates the data file name', () => {
  assert.equal(DataGuard.backupName('hymn-playlist-data.json', '2026-12-12', []), 'hymn-playlist-data.backup-2026-12-12.json');
  assert.equal(DataGuard.backupName('karaoke-data.json', '2026-12-12', ['song.mp3']), 'karaoke-data.backup-2026-12-12.json');
});

test('backupName adds a number when the date is taken', () => {
  const taken = ['hymn-playlist-data.backup-2026-12-12.json'];
  assert.equal(DataGuard.backupName('hymn-playlist-data.json', '2026-12-12', taken), 'hymn-playlist-data.backup-2026-12-12-2.json');
  assert.equal(DataGuard.backupName('hymn-playlist-data.json', '2026-12-12', taken.concat(['hymn-playlist-data.backup-2026-12-12-2.json'])), 'hymn-playlist-data.backup-2026-12-12-3.json');
});

test('isBackupName accepts only this page’s backups', () => {
  const file = 'hymn-playlist-data.json';
  assert.equal(DataGuard.isBackupName(file, 'hymn-playlist-data.backup-2026-12-12.json'), true);
  assert.equal(DataGuard.isBackupName(file, 'hymn-playlist-data.backup-2026-12-12-4.json'), true);
  assert.equal(DataGuard.isBackupName(file, 'hymn-playlist-data.json'), false);
  assert.equal(DataGuard.isBackupName(file, 'karaoke-data.backup-2026-12-12.json'), false);
  assert.equal(DataGuard.isBackupName(file, 'hymn-playlist-data.backup-2026-12-12.json.tmp'), false);
  assert.equal(DataGuard.isBackupName(file, 'hymn 1.mp3'), false);
  assert.equal(DataGuard.isBackupName(file, 'hymn-playlist-dataXbackup-2026-12-12.json'), false);
  assert.equal(DataGuard.isBackupName('karaoke-data.json', 'karaoke-data.backup-2026-12-12.json'), true);
});

test('backupsToDrop keeps the newest five and drops the rest', () => {
  const file = 'hymn-playlist-data.json';
  const names = [
    'hymn-playlist-data.backup-2026-12-10.json',
    'hymn-playlist-data.backup-2026-12-12-2.json',
    'hymn-playlist-data.backup-2026-11-30.json',
    'hymn-playlist-data.backup-2026-12-12.json',
    'hymn-playlist-data.backup-2026-12-11.json',
    'hymn-playlist-data.backup-2026-12-10-2.json',
    'hymn-playlist-data.backup-2026-12-12-3.json',
    'hymn-playlist-data.json',
    'song.mp3',
    'karaoke-data.backup-2020-01-01.json'
  ];
  assert.deepEqual(DataGuard.backupsToDrop(file, names, 5), [
    'hymn-playlist-data.backup-2026-12-10.json',
    'hymn-playlist-data.backup-2026-11-30.json'
  ]);
});

test('backupsToDrop drops nothing with five or fewer backups', () => {
  const names = ['hymn-playlist-data.backup-2026-12-12.json', 'hymn-playlist-data.backup-2026-12-11.json', 'hymn-playlist-data.json', 'old.mp3'];
  assert.deepEqual(DataGuard.backupsToDrop('hymn-playlist-data.json', names, DataGuard.KEEP_BACKUPS), []);
  assert.equal(DataGuard.KEEP_BACKUPS, 5);
});

test('describe shows up to eight names and counts the rest', () => {
  const three = sum(data({ A: {}, B: {}, C: {} }));
  assert.deepEqual(DataGuard.describe(three, 123, (k) => k.toLowerCase()), { when: 123, count: 3, names: ['a', 'b', 'c'], more: 0 });
  const eleven = {};
  'ABCDEFGHIJK'.split('').forEach((letter) => { eleven[letter] = {}; });
  const info = DataGuard.describe(sum(data(eleven)), 0, (k) => k);
  assert.equal(info.count, 11);
  assert.deepEqual(info.names, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
  assert.equal(info.more, 3);
  assert.equal(info.when, 0);
});

test('newBrowserId starts with b and changes with its inputs', () => {
  const one = DataGuard.newBrowserId(1700000000000, 0.123456789);
  const two = DataGuard.newBrowserId(1700000000001, 0.987654321);
  assert.match(one, /^b[0-9a-z]+$/);
  assert.notEqual(one, two);
});

test('the browser ID key is a logical key', () => {
  assert.equal(DataGuard.BROWSER_KEY, 'hp.browserId');
});

test('parse returns null for text that is not JSON', () => {
  assert.equal(DataGuard.parse('{'), null);
  assert.equal(DataGuard.parse(undefined), null);
  assert.deepEqual(DataGuard.parse('{"a":1}'), { a: 1 });
});
