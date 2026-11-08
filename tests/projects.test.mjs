import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validProjectSelection} from '../src/project-selection.js';
const projects=JSON.parse(fs.readFileSync(new URL('../src/engineering-projects.json',import.meta.url)));
test('supplied projects retain unique finite nodes and valid element endpoints',()=>{
 assert.equal(projects.length,5);
 for(const {model:m} of projects){const ns=new Set(m.nodes.map(n=>n.id));assert.equal(ns.size,m.nodes.length);assert.equal(new Set(m.elements.map(e=>e.id)).size,m.elements.length);assert.ok(m.nodes.every(n=>[n.x,n.y,n.z].every(Number.isFinite)));assert.ok(m.elements.every(e=>ns.has(e.nodeId1)&&ns.has(e.nodeId2)));}
});
test('noncontiguous engineering IDs are intersected rather than renumbered',()=>{
 const ids=projects[1].model.elements.map(e=>e.id);assert.throws(()=>validProjectSelection('1to20',ids));assert.equal(validProjectSelection('187to206',ids).length,20);assert.deepEqual(validProjectSelection('1to999999999',ids),ids.toSorted((a,b)=>a-b));assert.throws(()=>validProjectSelection('2to1',ids));
});
test('unresolved PBC load references remain available for table review',()=>{
 const m=projects[1].model,ns=new Set(m.nodes.map(n=>n.id)),es=new Set(m.elements.map(e=>e.id));assert.equal(m.elementBeamLoads.length,897);assert.equal(m.elementBeamLoads.filter(l=>!es.has(l.elementId)).length,261);assert.equal(m.nodalLoads.filter(l=>!ns.has(l.nodeId)).length,46);
});
