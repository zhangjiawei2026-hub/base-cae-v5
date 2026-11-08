import test from 'node:test';
import assert from 'node:assert/strict';
import {ribbonDropdownState} from '../src/ribbon-state.js';
const tables=[['boundary','支承数据表','boundary-table:supports'],['spring','弹性连接数据表','boundary-table:elasticLinks']];
test('table dropdown returns the picked icon and label after closing',()=>{
 const result=ribbonDropdownState(tables,'boundary-table:elasticLinks',()=>false);
 assert.deepEqual(result.item,['spring','弹性连接数据表','boundary-table:elasticLinks']);
 assert.deepEqual(result.selectedKeys,['boundary-table:elasticLinks']);
});
test('external state changes supersede stale dropdown choices',()=>{
 const result=ribbonDropdownState(tables,'boundary-table:elasticLinks',a=>a==='boundary-table:supports');
 assert.equal(result.item[0],'boundary');assert.equal(result.item[1],'支承数据表');
});
test('foreign remembered commands do not leak into another dropdown',()=>{
 assert.deepEqual(ribbonDropdownState(tables,'select-element',()=>false),{item:null,selectedKeys:[]});
 assert.deepEqual(ribbonDropdownState(undefined,undefined,()=>false),{item:null,selectedKeys:[]});
});
