import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {measureNodes,fmt6} from '../src/measure.js';
const projects=JSON.parse(readFileSync(new URL('../src/engineering-projects.json',import.meta.url)));
const [DT,PBC]=projects;
const node=(m,id)=>m.nodes.find(n=>n.id===id);
test('PBC nodes 187 and 188: distance equals hypot of raw coordinate differences',()=>{
 const r=measureNodes(PBC.model,187,188),a=node(PBC.model,187),b=node(PBC.model,188);
 assert.equal(r.ok,true);
 assert.equal(r.dx,b.x-a.x);assert.equal(r.dy,b.y-a.y);assert.equal(r.dz,b.z-a.z);
 assert.equal(r.distance,Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z));
 assert.deepEqual(r.a,{id:187,x:a.x,y:a.y,z:a.z});
});
test('sparse or missing ids and non-integers are rejected with a reason',()=>{
 const missing=measureNodes(PBC.model,1,187);assert.equal(missing.ok,false);assert.match(missing.error,/节点 1 不在当前工程中/);
 assert.equal(measureNodes(PBC.model,187,999999).ok,false);
 assert.match(measureNodes(PBC.model,'a',187).error,/整数/);
 assert.match(measureNodes(PBC.model,1.5,187).error,/整数/);
});
test('same node is rejected',()=>{assert.equal(measureNodes(PBC.model,187,187).ok,false)});
test('DT works with its own ids and measure is symmetric in distance',()=>{
 const ids=DT.model.nodes.slice(0,2).map(n=>n.id);
 const f=measureNodes(DT.model,ids[0],ids[1]),r=measureNodes(DT.model,ids[1],ids[0]);
 assert.equal(f.ok,true);assert.equal(f.distance,r.distance);assert.equal(f.dx+r.dx,0);assert.equal(f.dy+r.dy,0);assert.equal(f.dz+r.dz,0);
});
test('fmt6 trims to at most 6 decimals',()=>{assert.equal(fmt6(1.23456789),'1.234568');assert.equal(fmt6(2),'2');assert.equal(fmt6(NaN),'—')});
