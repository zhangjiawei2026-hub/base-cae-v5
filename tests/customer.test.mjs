import test from 'node:test';
import assert from 'node:assert/strict';
import {parseIdExpression,formatIdExpression} from '../src/interaction.js';
test('customer ID syntax preserves disjoint ranges and node 101',()=>{
 const ids=parseIdExpression('35to42,44to53');assert.equal(ids.length,18);assert.ok(!ids.includes(43));assert.equal(formatIdExpression(ids),'35to42,44to53');
 assert.deepEqual(parseIdExpression('101，1to3,2',101),[1,2,3,101]);assert.deepEqual(parseIdExpression(''),[]);
});
test('malformed and out-of-range IDs are rejected instead of partially applied',()=>{
 for(const text of ['0','101','3to1','1,','1to2oops','1.5','-3','1,,3','1 3'])assert.throws(()=>parseIdExpression(text));
 assert.throws(()=>parseIdExpression('102',101));
});
test('ID display roundtrips arbitrary disjoint selection',()=>{
 for(const max of [100,101])for(let offset=0;offset<7;offset++){const ids=Array.from({length:max},(_,i)=>i+1).filter(id=>(id+offset)%7<3);assert.deepEqual(parseIdExpression(formatIdExpression(ids),max),ids);}
});

test("video example intersects a valid range with existing node IDs",()=>{assert.equal(parseIdExpression("1to100",85).length,85);assert.deepEqual(parseIdExpression("84to100,2",85),[2,84,85]);assert.throws(()=>parseIdExpression("100to1",85));});
