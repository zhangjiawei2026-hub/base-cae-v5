import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeIds,formatIds,sameSelection,resolveAiTargets,createDemandRenderer} from '../src/interaction.js';

test('AI preserves an entire noncontiguous selection without filling gaps',()=>{
 const ids=resolveAiTargets('为选中的梁单元施加均布活载',[9,2,3,3,7]);
 assert.deepEqual(ids,[2,3,7,9]);assert.equal(formatIds(ids),'2–3、7、9');
 assert.equal(resolveAiTargets('为选中的梁单元施加均布活载',Array.from({length:100},(_,i)=>i+1)).length,100);
});
test('explicit AI targets validate bounds, ordering and single-element requests',()=>{
 assert.deepEqual(resolveAiTargets('为单元 21–23 施加均布活载',[45]),[21,22,23]);
 assert.deepEqual(resolveAiTargets('为单元 7 施加均布活载',[]),[7]);
 for(const text of ['单元 0–3','单元 90–101','单元 90–2','单元 101'])assert.throws(()=>resolveAiTargets(text,[45]));
 assert.throws(()=>resolveAiTargets('施加均布活载',[]));
});
test('stale AI context compares the full selection, regardless of order',()=>{
 assert.equal(sameSelection([21,22],[21,22,23]),false);
 assert.equal(sameSelection([21,22],[22,21]),true);
 assert.equal(sameSelection([],[21]),false);
 assert.deepEqual(normalizeIds([1,1,0,101,2.5,3]),[1,3]);
});
function fixture(update=()=>{}){
 let id=0,renders=0;const queue=new Map();
 const renderer=createDemandRenderer({request:cb=>{queue.set(++id,cb);return id;},cancel:key=>queue.delete(key),update,render:()=>renders++});
 return {renderer,queue,frames:()=>renders,tick(){const batch=[...queue.values()];queue.clear();batch.forEach(cb=>cb());}};
}
test('stationary scene stops scheduling and concurrent changes coalesce',()=>{
 const f=fixture();f.renderer.invalidate();f.renderer.invalidate();assert.equal(f.queue.size,1);
 f.tick();assert.equal(f.frames(),1);assert.equal(f.queue.size,0);
 f.tick();assert.equal(f.frames(),1);
 f.renderer.invalidate();f.tick();assert.equal(f.frames(),2);
});
test('damping change events can schedule another frame; disposal cancels it',()=>{
 let remaining=2;const f=fixture(()=>{if(remaining-->0)f.renderer.invalidate();});
 f.renderer.invalidate();f.tick();f.tick();f.tick();assert.equal(f.frames(),3);assert.equal(f.queue.size,0);
 f.renderer.invalidate();f.renderer.dispose();assert.equal(f.queue.size,0);
 f.renderer.invalidate();f.tick();assert.equal(f.frames(),3);
});

import {sampleValue,resultLegend,resultColor} from '../src/model.js';
test('result legend bounds include every sample and displacements do not show positive values',()=>{
 for(const type of ['位移','内力','应力','应变'])for(const load of ['恒载','组合 01','温度作用']){
  const legend=resultLegend(type,load);assert.equal(legend.length,9);
  for(let i=0;i<100;i++){const value=sampleValue(i/99,type,load);assert.ok(value<=legend[0]+1e-8&&value>=legend.at(-1)-1e-8);assert.match(resultColor(value,type),/^hsl\(/);}
  if(type==='位移')assert.equal(legend[0],0);
 }
});
test('explicit lists and multiple ranges are complete; malformed IDs never fall back to selection',()=>{
 assert.deepEqual(resolveAiTargets('单元 2、3、7',[45]),[2,3,7]);
 assert.deepEqual(resolveAiTargets('单元 1~3 和单元 7',[45]),[1,2,3,7]);
 assert.deepEqual(resolveAiTargets('单元 2, 3, 7–9',[45]),[2,3,7,8,9]);
 for(const text of ['单元 -1','单元 2.5','单元 1–3–7'])assert.throws(()=>resolveAiTargets(text,[45]));
});
