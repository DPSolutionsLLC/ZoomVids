import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadModule } from './extract-module.mjs';

const Engine = loadModule('Engine');

const OLD_ZIP_ONE_HEX =
  '504b030414000000000000002100b1d735ee070000000700000005000000612e776176010203fa000709' +
  '504b0102140014000000000000002100b1d735ee0700000007000000050000000000000000000000000000000000612e776176' +
  '504b05060000000001000100330000002a0000000000';

function joinPieces(pieces) {
  const total = pieces.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of pieces) { out.set(p, at); at += p.length; }
  return out;
}

function readZip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const endAt = bytes.length - 22;
  assert.equal(view.getUint32(endAt, true), 0x06054b50);
  const count = view.getUint16(endAt + 10, true);
  assert.equal(view.getUint16(endAt + 8, true), count);
  const centralSize = view.getUint32(endAt + 12, true);
  let at = view.getUint32(endAt + 16, true);
  assert.equal(at + centralSize, endAt);
  const entries = [];
  for (let i = 0; i < count; i++) {
    assert.equal(view.getUint32(at, true), 0x02014b50);
    const crc = view.getUint32(at + 16, true);
    const size = view.getUint32(at + 24, true);
    const nameLen = view.getUint16(at + 28, true);
    const localAt = view.getUint32(at + 42, true);
    const name = String.fromCharCode(...bytes.subarray(at + 46, at + 46 + nameLen));
    assert.equal(view.getUint32(localAt, true), 0x04034b50);
    assert.equal(view.getUint16(localAt + 8, true), 0);
    const localNameLen = view.getUint16(localAt + 26, true);
    const dataAt = localAt + 30 + localNameLen;
    entries.push({ name, crc, data: bytes.slice(dataAt, dataAt + size) });
    at += 46 + nameLen;
  }
  return entries;
}

describe('zipOne', () => {
  test('makes the same bytes as before', () => {
    const out = joinPieces(Engine.zipOne('a.wav', [new Uint8Array([1, 2, 3]), new Uint8Array([250, 0, 7, 9])]));
    assert.equal(Buffer.from(out).toString('hex'), OLD_ZIP_ONE_HEX);
  });
});

describe('zipFiles', () => {
  const files = [
    { name: 'empty.txt', parts: [] },
    { name: 'video.mp4', parts: [new Uint8Array([1, 2]), new Uint8Array([3]), new Uint8Array([4, 5, 6])] },
    { name: 'café.json', parts: [new TextEncoder().encode('{"a":1}')] }
  ];

  test('every file can be found, named and read back, with the right checksum', () => {
    const entries = readZip(joinPieces(Engine.zipFiles(files)));
    assert.equal(entries.length, 3);
    assert.deepEqual(entries.map((e) => e.name), ['empty.txt', 'video.mp4', 'caf_.json']);
    files.forEach((f, i) => {
      const expected = joinPieces(f.parts);
      assert.deepEqual(entries[i].data, expected);
      assert.equal(entries[i].crc, Engine.crc32(expected));
    });
  });

  test('two files with the same name throw', () => {
    const twice = [
      { name: 'vocal.wav', parts: [new Uint8Array([1])] },
      { name: 'vocal.wav', parts: [new Uint8Array([2])] }
    ];
    assert.throws(() => Engine.zipFiles(twice), /two files named vocal\.wav/);
  });

  test('a file of 4 GB or more throws', () => {
    const huge = [{ name: 'video.mp4', parts: [{ length: 0xFFFFFFFF }] }];
    assert.throws(() => Engine.zipFiles(huge), /larger than 4 GB/);
  });

  test('files that are 4 GB or more together throw', () => {
    const big = [
      { name: 'a.wav', parts: [{ length: 0x80000000 }] },
      { name: 'b.wav', parts: [{ length: 0x80000000 }] }
    ];
    assert.throws(() => Engine.zipFiles(big), /larger than 4 GB/);
  });
});
