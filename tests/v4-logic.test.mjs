import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rowState,cellCommitAction,editProjectCell} from '../src/project-model.js';
import {bridgeExportName,bridgeExportText,draftExportText} from '../src/export-files.js';
import {parseBridgeText} from '../src/project-import.js';
const projects=JSON.parse(readFileSync(new URL('../src/engineering-projects.json',import.meta.url)));
const [DT,PBC]=projects;
test('item 09: DT load record 1 (element 57) highlights the load row, not an element-table row with id 1',()=>{
 const load=DT.model.elementBeamLoads.find(l=>l.id===1);assert.equal(load.elementId,57);
 const known={elements:new Set(DT.model.elements.map(e=>e.id)),nodes:new Set(DT.model.nodes.map(n=>n.id))};
 assert.equal(rowState({kind:'elementBeamLoads',row:load,activeRow:{kind:'elementBeamLoads',id:1},selectedIds:[57],nodeIds:[],known}),'active');
 const el1=DT.model.elements.find(e=>e.id===1);
 assert.equal(rowState({kind:'elements',row:el1,activeRow:{kind:'elementBeamLoads',id:1},selectedIds:[57],nodeIds:[],known}),'');
 assert.equal(rowState({kind:'elements',row:{id:57},selectedIds:[57],nodeIds:[]}),'active');
});
test('item 09: other loads on the same element are related (lighter), unrelated tables never match by record id',()=>{
 const known={elements:new Set([57,58]),nodes:new Set()};
 assert.equal(rowState({kind:'elementBeamLoads',row:{id:9,elementId:57},activeRow:{kind:'elementBeamLoads',id:1},selectedIds:[57],known}),'related');
 assert.equal(rowState({kind:'materialPresets',row:{id:1},activeRow:{kind:'elementBeamLoads',id:1},selectedIds:[1],known}),'');
 assert.equal(rowState({kind:'materialPresets',row:{id:1},activeRow:{kind:'materialPresets',id:1},selectedIds:[],known}),'active');
});
test('item 09: stale click stops highlighting once the selection moves away; unmatched PBC loads stay highlighted when clicked',()=>{
 const known={elements:new Set([57]),nodes:new Set()};
 assert.equal(rowState({kind:'elementBeamLoads',row:{id:1,elementId:57},activeRow:{kind:'elementBeamLoads',id:1},selectedIds:[58],known}),'');
 const ghost={id:5,elementId:999999};
 assert.equal(rowState({kind:'elementBeamLoads',row:ghost,activeRow:{kind:'elementBeamLoads',id:5},selectedIds:[],known}),'active');
});
test('item 05: Escape cancels (never saves); Enter/blur save once only when changed',()=>{
 assert.equal(cellCommitAction({draft:'99',value:71.6522,cancelled:true}),'skip');
 assert.equal(cellCommitAction({draft:'99',value:71.6522,cancelled:false}),'save');
 assert.equal(cellCommitAction({draft:'71.6522',value:71.6522,cancelled:false}),'skip');
});
test('item 05: invalid values are rejected without changing the model; valid edits are immutable and undoable by snapshot',()=>{
 const m=PBC.model;const before=JSON.stringify(m.nodes.find(n=>n.id===187));
 for(const bad of ['','abc','Infinity',' ','1e999'])assert.throws(()=>editProjectCell(m,'nodes',187,'z',bad));
 const next=editProjectCell(m,'nodes',187,'z',99);
 assert.equal(next.nodes.find(n=>n.id===187).z,99);assert.equal(JSON.stringify(m.nodes.find(n=>n.id===187)),before);
 assert.equal(m.nodes.find(n=>n.id===187).z,71.6522);
 const e=m.elements.find(e=>e.id===187);
 assert.throws(()=>editProjectCell(m,'elements',187,'nodeId1',e.nodeId2));
 assert.throws(()=>editProjectCell(m,'elements',187,'nodeId2','abc'));
});
test('item 06: project export keeps exactly {model,version}; draft export is separate and never leaks into the project file',()=>{
 const text=bridgeExportText(PBC,PBC.model);const obj=JSON.parse(text);
 assert.deepEqual(Object.keys(obj).sort(),['model','version']);assert.equal(obj.version,PBC.version);assert.equal(obj.model.nodes.length,823);
 assert.ok(!('definitions' in obj)&&!('definitions' in obj.model));
 const draft=JSON.parse(draftExportText([{id:'x',commandId:'m-beam-load',name:'a',values:{}}]));
 assert.deepEqual(Object.keys(draft).sort(),['definitions','illustrative']);assert.equal(draft.definitions.length,1);
 assert.equal(bridgeExportName('PBC导出(1)(1).bridge'),'PBC导出(1)(1)-v4.bridge');
});
test('item 06/07: an exported project re-imports with identical model; malformed files are rejected with a reason',()=>{
 for(const p of projects){const back=parseBridgeText(bridgeExportText(p,p.model),'x.bridge');assert.deepEqual(back.model,p.model);assert.equal(back.version,p.version)}
 assert.throws(()=>parseBridgeText('not json'),/JSON/);
 assert.throws(()=>parseBridgeText('{"model":{"nodes":[],"elements":[]}}'),/没有节点/);
 assert.throws(()=>parseBridgeText('{"nodes":[{"id":1,"x":0,"y":0,"z":"a"}],"elements":[]}'),/有效的/);
 assert.throws(()=>parseBridgeText('{"nodes":[{"id":1,"x":0,"y":0,"z":0},{"id":1,"x":1,"y":0,"z":0}],"elements":[]}'),/重复/);
 assert.throws(()=>parseBridgeText('{"hello":1}'),/nodes/);
});
