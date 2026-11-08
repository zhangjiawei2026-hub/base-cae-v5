import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  classifyMaterial, classifySection, emptyMaterial, emptySection, validateRecord,
  nextSampleId, copyAsSample, materialValues, SECTION_DIM_KEYS,
} from '../src/manager-records.js';
const projects = JSON.parse(fs.readFileSync(new URL('../src/engineering-projects.json', import.meta.url)));
const dt = projects[0].model, pbc = projects[1].model;
test('real materials classify only by the file validity flags', () => {
  assert.deepEqual(classifyMaterial(dt.materialPresets[0]), ['全部', '钢材']);
  assert.deepEqual(classifyMaterial(pbc.materialPresets[4]), ['全部', '混凝土']);
  assert.deepEqual(classifyMaterial({ id: 9, isSteelValid: false, isConcreteValid: false }), ['全部']);
  assert.deepEqual(classifyMaterial({ isSteelValid: true, isConcreteValid: true }), ['全部', '钢材', '混凝土']);
});
test('PBC keeps 5 materials and 11 sections; sections follow isFromDatabase', () => {
  assert.equal(pbc.materialPresets.length, 5);
  assert.equal(pbc.sectionPresets.length, 11);
  assert.ok(pbc.sectionPresets.every((s) => classifySection(s).join() === '全部,自定义'));
  assert.deepEqual(classifySection({ isFromDatabase: true }), ['全部', '数据库截面']);
  assert.deepEqual(classifySection({ sample: true }), ['全部', '自定义']);
});
test('sample ids use an S prefix and never collide with real numeric ids', () => {
  const all = [...projects.flatMap((p) => [...p.model.materialPresets, ...p.model.sectionPresets])].map((r) => String(r.id));
  assert.equal(nextSampleId([]), 'S1');
  const id = nextSampleId([{ id: 'S1' }, { id: 'S4' }]);
  assert.equal(id, 'S5');
  assert.ok(!all.includes(id));
});
test('validation rejects empty or duplicate names and negative or non-finite numbers', () => {
  const m = emptyMaterial();
  assert.equal(validateRecord('materialPresets', m, []), '');
  assert.notEqual(validateRecord('materialPresets', { ...m, name: '  ' }, []), '');
  assert.notEqual(validateRecord('materialPresets', m, [{ id: 'S1', name: '新材料' }]), '');
  assert.equal(validateRecord('materialPresets', m, [{ id: 'S1', name: '新材料' }], 'S1'), '');
  assert.notEqual(validateRecord('materialPresets', { ...m, E: -1 }, []), '');
  assert.notEqual(validateRecord('materialPresets', { ...m, E: NaN }, []), '');
  assert.notEqual(validateRecord('materialPresets', { ...m, E: null }, []), '');
  assert.notEqual(validateRecord('materialPresets', { ...m, poissonsRatio: 0.6 }, []), '');
  const s = emptySection();
  assert.equal(validateRecord('sectionPresets', s, []), '');
  assert.notEqual(validateRecord('sectionPresets', { ...s, dimensions: { ...s.dimensions, H: -2 } }, []), '');
  assert.notEqual(validateRecord('sectionPresets', { ...s, dimensions: { ...s.dimensions, tw: undefined } }, []), '');
});
test('copyAsSample builds an independent sample and leaves the source untouched', () => {
  const src = pbc.sectionPresets[0], before = JSON.stringify(src);
  const copy = copyAsSample('sectionPresets', src, []);
  assert.equal(JSON.stringify(src), before);
  assert.equal(copy.sample, true);
  assert.match(copy.id, /^S\d+$/);
  assert.equal(copy.name, `${src.name} 副本`);
  assert.deepEqual(Object.keys(copy.dimensions), SECTION_DIM_KEYS);
  copy.dimensions.H = 999;
  assert.notEqual(src.dimensions.H, 999);
  const mat = pbc.materialPresets[0], mBefore = JSON.stringify(mat);
  const mc = copyAsSample('materialPresets', mat, [copy]);
  assert.equal(JSON.stringify(mat), mBefore);
  assert.equal(mc.category, '钢材');
  assert.equal(mc.E, materialValues(mat).E);
  assert.equal(copyAsSample('materialPresets', mat, [mc]).name, `${mat.name} 副本 2`);
});
