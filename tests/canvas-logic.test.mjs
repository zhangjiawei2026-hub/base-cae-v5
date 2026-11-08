import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { planLabels } from '../src/label-plan.js';
import { colorAt, legendTicks, elementValues, resultRange, RESULT_STOPS, valueToT } from '../src/result-scale.js';
const projects = JSON.parse(fs.readFileSync(new URL('../src/engineering-projects.json', import.meta.url)));
const item = (key, sx, sy, extra = {}) => ({ key, sx, sy, selected: false, inView: true, ...extra });

test('labels: at or below the cap every in-view item is shown, off-screen items are not counted', () => {
  const items = Array.from({ length: 10 }, (_, i) => item(`n${i}`, 50 * i, 40));
  items.push(item('far', 9999, 40, { inView: false }));
  const r = planLabels({ items, cap: 120 });
  assert.equal(r.shown.length, 10);
  assert.equal(r.total, 10);
  assert.equal(r.dense, false);
  assert.ok(!r.shown.includes('far'));
});

test('labels: above the cap only selected in-view items remain and dense is flagged', () => {
  const items = Array.from({ length: 200 }, (_, i) => item(`n${i}`, 30 * (i % 20), 30 * Math.floor(i / 20)));
  items[7].selected = true;
  items[150].selected = true;
  const r = planLabels({ items, cap: 120 });
  assert.equal(r.dense, true);
  assert.equal(r.total, 200);
  assert.deepEqual([...r.shown].sort(), ['n150', 'n7']);
});

test('labels: non-selected overlap is culled, selected is always shown and wins placement', () => {
  const r1 = planLabels({ items: [item('a', 100, 100), item('b', 105, 104), item('c', 140, 100)] });
  assert.deepEqual(r1.shown, ['a', 'c']);
  const r2 = planLabels({ items: [item('a', 100, 100), item('s', 103, 102, { selected: true })] });
  assert.deepEqual(r2.shown, ['s']);
  const r3 = planLabels({ items: [item('s1', 100, 100, { selected: true }), item('s2', 101, 101, { selected: true })] });
  assert.equal(r3.shown.length, 2);
});

test('labels: a huge selection stays bounded by selectedCap', () => {
  const items = Array.from({ length: 400 }, (_, i) => item(`s${i}`, 50, 50, { selected: true }));
  assert.equal(planLabels({ items, cap: 120 }).shown.length, 300);
});

test('colorAt: endpoints match the ramp, bands quantize, continuous mode does not', () => {
  assert.equal(colorAt(0), RESULT_STOPS[0]);
  assert.equal(colorAt(1), RESULT_STOPS.at(-1));
  assert.equal(colorAt(0, { bands: 9 }), RESULT_STOPS[0]);
  assert.equal(colorAt(1, { bands: 9 }), RESULT_STOPS.at(-1));
  const sweep = Array.from({ length: 1000 }, (_, i) => i / 999);
  assert.ok(new Set(sweep.map((t) => colorAt(t, { bands: 9 }))).size <= 9);
  assert.ok(new Set(sweep.map((t) => colorAt(t))).size > 50);
  assert.ok(/^#[0-9a-f]{6}$/.test(colorAt(Number.NaN)));
});

test('legend ticks and ranges are finite, ordered max to min for every result type', () => {
  for (const type of ['内力', '位移', '应力', '应变']) {
    const { min, max } = resultRange(type);
    assert.ok(Number.isFinite(min) && Number.isFinite(max) && min < max, type);
    const ticks = legendTicks(type, 9);
    assert.equal(ticks.length, 9);
    for (let i = 1; i < ticks.length; i++) assert.ok(ticks[i] < ticks[i - 1], `${type} tick ${i}`);
    assert.equal(valueToT(max, type), 1);
    assert.equal(valueToT(min, type), 0);
  }
});

test('elementValues keys equal the real element ids, including sparse PBC ids', () => {
  for (const p of projects) {
    const ids = p.model.elements.map((e) => e.id);
    const values = elementValues(p.model.elements, '内力');
    assert.deepEqual([...values.keys()], ids);
    assert.ok([...values.values()].every(Number.isFinite));
  }
  assert.ok(elementValues(projects[1].model.elements, '位移').has(187));
});
