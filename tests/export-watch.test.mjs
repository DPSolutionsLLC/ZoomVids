import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadModule } from './extract-module.mjs';

const ExportWatch = loadModule('ExportWatch');
const MINUTE = ExportWatch.STUCK_AFTER;

function withGuard(promise, ms = 1000) {
  let timer;
  const guard = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timed out')), ms); });
  return Promise.race([promise, guard]).finally(() => clearTimeout(timer));
}

describe('isStuck', () => {
  test('turns true after a minute without a beat', () => {
    const run = ExportWatch.create(1000);
    assert.equal(MINUTE, 60000);
    assert.equal(ExportWatch.isStuck(run, 1000 + MINUTE - 1), false);
    assert.equal(ExportWatch.isStuck(run, 1000 + MINUTE), true);
  });

  test('a beat restarts the minute and clears the shown flag', () => {
    const run = ExportWatch.create(0);
    run.stuckShown = true;
    ExportWatch.beat(run, 50000, 'Building the video 1:00 of 2:00…');
    assert.equal(run.stuckShown, false);
    assert.equal(run.stage, 'Building the video 1:00 of 2:00…');
    assert.equal(ExportWatch.isStuck(run, 50000 + MINUTE - 1), false);
    assert.equal(ExportWatch.isStuck(run, 50000 + MINUTE), true);
  });

  test('a beat without a stage keeps the last stage', () => {
    const run = ExportWatch.create(0);
    ExportWatch.beat(run, 10, 'Mixing 0:10 of 3:00…');
    ExportWatch.beat(run, 20, '');
    assert.equal(run.stage, 'Mixing 0:10 of 3:00…');
  });

  test('never stuck while paused, and nested pauses need two resumes', () => {
    const run = ExportWatch.create(0);
    ExportWatch.pause(run);
    ExportWatch.pause(run);
    assert.equal(ExportWatch.isStuck(run, 10 * MINUTE), false);
    ExportWatch.resume(run, 10 * MINUTE);
    assert.equal(ExportWatch.isStuck(run, 12 * MINUTE), false);
    ExportWatch.resume(run, 12 * MINUTE);
    assert.equal(ExportWatch.isStuck(run, 12 * MINUTE + 1), false);
  });

  test('resume restarts the clock, so time in a dialog does not count', () => {
    const run = ExportWatch.create(0);
    ExportWatch.pause(run);
    ExportWatch.resume(run, 5 * MINUTE);
    assert.equal(ExportWatch.isStuck(run, 6 * MINUTE - 1), false);
    assert.equal(ExportWatch.isStuck(run, 6 * MINUTE), true);
  });

  test('a stopped run is never stuck', () => {
    const run = ExportWatch.create(0);
    ExportWatch.stop(run);
    assert.equal(ExportWatch.isStuck(run, 10 * MINUTE), false);
  });
});

describe('stuckText', () => {
  test('names the last step without its trailing …', () => {
    assert.equal(ExportWatch.stuckText('Building the video 2:08 of 2:09…'), 'The export seems stuck at: Building the video 2:08 of 2:09. Press Stop, then try again.');
  });

  test('without a step it still asks for Stop', () => {
    assert.equal(ExportWatch.stuckText(''), 'The export seems stuck. Press Stop, then try again.');
    assert.equal(ExportWatch.stuckText(undefined), 'The export seems stuck. Press Stop, then try again.');
  });
});

describe('stop and check', () => {
  test('check does nothing until Stop, then throws an error isStop recognizes', () => {
    const run = ExportWatch.create(0);
    ExportWatch.check(run);
    ExportWatch.stop(run);
    assert.throws(() => ExportWatch.check(run), (err) => ExportWatch.isStop(err) && err.code === 'stopped');
  });

  test('isStop is false for an ordinary error and for nothing', () => {
    assert.equal(ExportWatch.isStop(new Error('stopped')), false);
    assert.equal(ExportWatch.isStop(null), false);
    assert.equal(ExportWatch.isStop(ExportWatch.stopError()), true);
  });
});

describe('race', () => {
  test('resolves with the job’s value when nobody presses Stop', async () => {
    const run = ExportWatch.create(0);
    assert.equal(await withGuard(ExportWatch.race(Promise.resolve(42), run)), 42);
  });

  test('rejects with the job’s own error', async () => {
    const run = ExportWatch.create(0);
    await assert.rejects(withGuard(ExportWatch.race(Promise.reject(new Error('no disk space')), run)), /no disk space/);
  });

  test('rejects with a stop error when Stop is pressed while the job never settles', async () => {
    const run = ExportWatch.create(0);
    const raced = ExportWatch.race(new Promise(() => {}), run);
    setTimeout(() => ExportWatch.stop(run), 10);
    await assert.rejects(withGuard(raced), (err) => ExportWatch.isStop(err));
  });

  test('Stop after the job resolved changes nothing', async () => {
    const run = ExportWatch.create(0);
    const raced = ExportWatch.race(Promise.resolve('file'), run);
    assert.equal(await withGuard(raced), 'file');
    ExportWatch.stop(run);
    assert.equal(await raced, 'file');
  });

  test('a run already stopped rejects at once', async () => {
    const run = ExportWatch.create(0);
    ExportWatch.stop(run);
    await assert.rejects(withGuard(ExportWatch.race(new Promise(() => {}), run)), (err) => ExportWatch.isStop(err));
  });
});
