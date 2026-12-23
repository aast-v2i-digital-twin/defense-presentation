import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { scenes, validateRegistry } from '../src/engine/SceneRegistry';
import { sections } from '../src/engine/Sections';
import { fromHash, move } from '../src/engine/Navigation';
import { forecastResults, forecastSummary, imuResults, imuSummary } from '../src/sections/evaluation-omar/results';

test('registry validates IDs, completeness and all approved allocations', () => {
  assert.deepEqual(validateRegistry(scenes, sections, (asset) => existsSync('public/' + asset)), []);
  assert.equal(scenes.reduce((total, scene) => total + scene.seconds, 0), 2160);
  assert.deepEqual(scenes.filter((scene) => scene.section === 'dashboard').map((scene) => scene.seconds), [55, 65, 60, 55, 5]);
  assert.deepEqual(scenes.filter((scene) => scene.section === 'evaluation' && scene.owner === 'Omar').map((scene) => scene.seconds), [55, 55, 10]);
});

test('Mahmoud scenes keep one step per highlighted group', () => {
  const byId = (id: string) => scenes.find((scene) => scene.id === id)!;
  assert.equal(byId('hardware-link').steps.length, 3);
  assert.equal(byId('future-work').content.length, (byId('future-work').steps.length + 1) * 2);
});

test('duplicate, incomplete, missing and mistimed scenes fail validation', () => {
  const invalid = { ...scenes[0], title: '', assets: [{ path: 'images/absent.png', status: 'required' as const }] };
  const errors = validateRegistry([...scenes, invalid], sections, () => false);
  for (const problem of ['Duplicate scene', 'Incomplete scene', 'Missing asset', 'Section timing', 'Speaker timing']) {
    assert.ok(errors.some((error) => error.startsWith(problem)), problem);
  }
});

test('scene step navigation reverses across scene boundaries', () => {
  const road = fromHash(scenes, 'road-story/2');
  const afterRoad = move(scenes, road, 1);
  assert.equal(scenes[afterRoad.index].id, 'reporting-problem');
  assert.deepEqual(move(scenes, afterRoad, -1), road);
  assert.deepEqual(move(scenes, afterRoad, -1, true), { index: road.index, step: 0 });
  assert.deepEqual(fromHash(scenes, 'missing/4'), { index: 0, step: 0 });
});

test('measured result values match the checked-in content lock tables', () => {
  const lock = readFileSync('docs/CONTENT_LOCK.md', 'utf8');
  for (const { model, mae } of forecastResults) assert.ok(lock.includes(`| ${model} | ${mae.toFixed(3)} |`));
  for (const { measure, v1, v2, unit } of imuResults) {
    assert.ok(lock.includes(`| ${measure} | ${v1.toFixed(unit ? 2 : 0)}${unit} | ${v2.toFixed(unit ? 2 : 0)}${unit} |`));
  }
  for (const value of [...Object.values(forecastSummary), ...Object.values(imuSummary)]) {
    assert.ok(lock.includes(value.toLocaleString('en-US')), String(value));
  }
});
