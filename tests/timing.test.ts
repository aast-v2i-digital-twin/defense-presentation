import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { beginSection, formatTime, initialClock, readClock, toggleClock } from '../src/engine/Timing';

test('pause and resume preserve elapsed time without counting idle time', () => {
  const running = toggleClock(initialClock, 1000);
  const paused = toggleClock(running, 3500);
  assert.deepEqual(readClock(paused, 9000), { overallMs: 2500, sectionMs: 2500 });
  assert.deepEqual(readClock(toggleClock(paused, 9000), 10000), { overallMs: 3500, sectionMs: 3500 });
});

test('section handover resets section time and preserves overall time', () => {
  const running = toggleClock(initialClock, 1000);
  const next = beginSection(running, 361000);
  const elapsed = readClock(next, 365000);
  assert.equal(formatTime(elapsed.overallMs), '06:04');
  assert.equal(formatTime(elapsed.sectionMs), '00:04');
  assert.equal(beginSection(initialClock, 500).runningSince, null);
});
