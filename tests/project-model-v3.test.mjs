import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {editProjectCell,visibleProject,referenceIssues,elementsInPositionRange,projectTableEmptyText} from '../src/project-model.js';
import {validProjectSelection} from '../src/project-selection.js';
const projects=JSON.parse(readFileSync(new URL('../src/engineering-projects.json',import.meta.url)));
test('PBC: hiding every element removes all associated loads, support candidates and nodes',()=>{const m=projects[1].model;const v=visibleProject(m,m.elements.map(e=>e.id));assert.equal(v.elements.length+v.nodes.length+v.beamLoads.length+v.nodalLoads.length,0);assert.deepEqual(referenceIssues(m),{connections:0,beam:261,node:46});});
test('visible shared node survives partial hide and case filter never revives hidden beam loads',()=>{const m={nodes:[{id:1},{id:2},{id:3}],elements:[{id:7,nodeId1:1,nodeId2:2},{id:9,nodeId1:2,nodeId2:3}],elementBeamLoads:[{elementId:7,loadCaseId:1},{elementId:9,loadCaseId:1}],nodalLoads:[{nodeId:1,loadCaseId:1},{nodeId:2,loadCaseId:1}]};const v=visibleProject(m,[7],1);assert.deepEqual(v.nodes.map(n=>n.id),[2,3]);assert.deepEqual(v.beamLoads.map(l=>l.elementId),[9]);assert.deepEqual(v.nodalLoads.map(l=>l.nodeId),[2]);});
test('position selection validates ranges and excludes elements with missing or nonnumeric coordinates',()=>{
 const model={nodes:[{id:1,x:0,y:0,z:0},{id:2,x:2,y:0,z:0},{id:3,x:3,y:0,z:0},{id:4,x:'bad',y:0,z:0}],elements:[{id:11,nodeId1:1,nodeId2:2},{id:12,nodeId1:2,nodeId2:3},{id:13,nodeId1:1,nodeId2:4},{id:14,nodeId1:1,nodeId2:99}]};
 assert.deepEqual(elementsInPositionRange(model,'x',0,2),[11]);
 assert.deepEqual(elementsInPositionRange(model,'x',0,3,[12,13,14]),[12]);
 assert.deepEqual(elementsInPositionRange(model,'x',2,3),[12]);
 assert.throws(()=>elementsInPositionRange(model,'q',0,2),/坐标轴/);
 assert.throws(()=>elementsInPositionRange(model,'x',3,2),/坐标范围/);
 assert.throws(()=>elementsInPositionRange(model,'x',null,2),/坐标范围/);
});
test('table empty state distinguishes an empty supplied dataset from an absent dataset',()=>{
 assert.equal(projectTableEmptyText({elements:[]},'elements'),'当前工程没有此类记录');
 assert.equal(projectTableEmptyText({},'elasticLinks'),'源文件未提供此数据集');
 assert.equal(projectTableEmptyText({supports:[]},'supports'),'当前工程没有此类记录');
});
test('coordinate edits create immutable snapshots for canvas and undo, retain unknown fields',()=>{const m=projects[0].model,n=m.nodes[0];const next=editProjectCell(m,'nodes',n.id,'x',123);assert.equal(next.nodes[0].x,123);assert.equal(m.nodes[0].x,n.x);assert.equal(next.nodes[0].offsetX,n.offsetX);assert.equal(next.elements,m.elements);assert.throws(()=>editProjectCell(m,'nodes',n.id,'x',''));assert.throws(()=>editProjectCell(m,'nodes',n.id,'x','Infinity'));});
test('sparse endpoint edits accept only real nodes and reject collapsed connection',()=>{const m=projects[1].model,e=m.elements[0];assert.throws(()=>editProjectCell(m,'elements',e.id,'nodeId1',1));assert.throws(()=>editProjectCell(m,'elements',e.id,'nodeId1',e.nodeId2));const id=m.nodes.find(n=>n.id!==e.nodeId1&&n.id!==e.nodeId2).id;assert.equal(editProjectCell(m,'elements',e.id,'nodeId1',id).elements[0].nodeId1,id);assert.throws(()=>editProjectCell(m,'elements',e.id,'elementType',9));});
test('every supplied project keeps sparse range selection and visibility membership',()=>{for(const p of projects){const ids=p.model.elements.map(e=>e.id);assert.deepEqual(validProjectSelection('1to100000',ids),[...ids].sort((a,b)=>a-b));assert.equal(visibleProject(p.model,[]).elements.length,ids.length)}});
