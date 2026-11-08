import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {schemaFor,defaultsFor,validateValues,parseNodePair,mergeSelectedGravityRow} from '../src/ledger/schemas.js';

const projects=JSON.parse(readFileSync(new URL('../src/engineering-projects.json',import.meta.url)));
const [DT,PBC]=projects;
const ctxOf=(p,objects='',nodesText='')=>({
 projectName:p.name,objects,nodesText,
 cases:p.model.loadCases.map(c=>c.name),
 groups:p.model.loadGroups.map(g=>g.name),
});
const beam={profile:'beamLoad'};
const nodeLoad={profile:'nodeLoad'};
const SAMPLES=['恒载','活载','温度作用','默认荷载组','恒载组','活载组','单元 21–40'];

test('item 02: PBC beam load defaults come from the current project and selection',()=>{
 const ctx=ctxOf(PBC,'187to190');
 const d=defaultsFor(beam,ctx);
 assert.equal(d.objects,'187to190');
 assert.equal(d.case,PBC.model.loadCases[0].name);
 assert.equal(d.group,PBC.model.loadGroups[0].name);
 assert.ok(PBC.model.loadGroups.some(g=>g.name==='二期荷载'));
 const fields=schemaFor(beam,ctx);
 assert.deepEqual(fields.find(f=>f.key==='case').options,PBC.model.loadCases.map(c=>c.name));
 assert.deepEqual(fields.find(f=>f.key==='group').options,PBC.model.loadGroups.map(g=>g.name));
});

test('item 02: no hardcoded sample object, case or group leaks into a project context',()=>{
 for(const p of [DT,PBC])for(const cmd of [beam,nodeLoad,{profile:'bodyForce'},{profile:'temperature'},{profile:'gravity'},{profile:'displacementLoad'}]){
  const ctx=ctxOf(p,'12','7');
  const d=defaultsFor(cmd,ctx);
  const text=JSON.stringify(d)+JSON.stringify(schemaFor(cmd,ctx).map(f=>f.options||[]));
  for(const s of SAMPLES)assert.ok(!text.includes(s),`${p.name}/${cmd.profile} leaked ${s}`);
 }
});

test('item 02: DT and PBC contexts differ; switching project does not carry the other project context',()=>{
 const a=defaultsFor(beam,ctxOf(DT,'57'));
 const b=defaultsFor(beam,ctxOf(PBC,'187to190'));
 assert.notEqual(a.objects,b.objects);
 assert.notEqual(a.case,b.case);
 assert.notEqual(a.group,b.group);
 assert.ok(!JSON.stringify(a).includes('187to190'));
 assert.ok(!JSON.stringify(b).includes('57'));
});

test('item 02: node loads use the node selection text, element loads use the element selection',()=>{
 const ctx=ctxOf(PBC,'187to190','187');
 assert.equal(defaultsFor(nodeLoad,ctx).objects,'187');
 assert.equal(defaultsFor(beam,ctx).objects,'187to190');
});

test('item 02: nothing selected stays empty and fails validation instead of falling back to a sample',()=>{
 const ctx=ctxOf(PBC,'','');
 const d=defaultsFor(beam,ctx);
 assert.equal(d.objects,'');
 assert.match(validateValues(beam,d,ctx),/请填写作用对象/);
 assert.equal(validateValues(beam,{...d,objects:'187to190'},ctx),'');
});

test('item 02: empty or invalid case/group is rejected with a clear reason',()=>{
 const ctx=ctxOf(PBC,'187to190');
 const d=defaultsFor(beam,ctx);
 assert.match(validateValues(beam,{...d,case:''},ctx),/请选择荷载工况/);
 assert.match(validateValues(beam,{...d,group:undefined},ctx),/请选择荷载组/);
 assert.match(validateValues(beam,{...d,case:'恒载'},ctx),/请选择荷载工况/);
 const empty={...ctx,cases:[],groups:[]};
 const e=defaultsFor(beam,empty);
 assert.equal(e.case,'');assert.equal(e.group,'');
 assert.match(validateValues(beam,{...e,objects:'1'},empty),/当前工程没有可用的荷载工况/);
});

test('item 02: load forms follow 工况 → 荷载组 → 作用对象 → parameters, keys unchanged',()=>{
 const ctx=ctxOf(PBC,'187to190','187');
 for(const cmd of [beam,{profile:'bodyForce'},{profile:'temperature'},{profile:'gravity'},nodeLoad,{profile:'displacementLoad'}]){
  const keys=schemaFor(cmd,ctx).map(f=>f.key);
  const plain=schemaFor(cmd).map(f=>f.key);
  assert.deepEqual([...keys].sort(),[...plain].sort(),`${cmd.profile} keys changed`);
  const pos=k=>keys.indexOf(k);
  if(keys.includes('case')&&keys.includes('group'))assert.ok(pos('case')<pos('group'),cmd.profile);
  if(keys.includes('group')&&keys.includes('objects'))assert.ok(pos('group')<pos('objects'),cmd.profile);
  if(keys.includes('case')&&keys.includes('objects'))assert.ok(pos('case')<pos('objects'),cmd.profile);
 }
 assert.deepEqual(schemaFor(beam,ctx).map(f=>f.key),['case','group','objects','loadType','direction','eccentric','projected','positionMode','value','x1','w1','x2','w2','x3','w3','x4','w4']);
});

test('item 02: without a context the schema output is unchanged',()=>{
 const d=defaultsFor(beam);
 assert.equal(d.objects,'单元 21–40');
 assert.equal(d.case,'恒载');
 assert.equal(d.group,'默认荷载组');
 assert.deepEqual(schemaFor(beam).map(f=>f.key),['objects','case','group','loadType','direction','eccentric','projected','positionMode','value','x1','w1','x2','w2','x3','w3','x4','w4']);
 assert.equal(validateValues(beam,d),'');
 assert.equal(validateValues(beam,{...d,case:''}),'');
});

test('focused beam load validation checks only the position/value slots used by its type',()=>{
 const c={profile:'beamLoad'};const d=defaultsFor(c);
 const point={...d,loadType:'集中荷载',x1:.4,w1:12,x2:NaN,w2:undefined,x3:NaN,w3:undefined,x4:NaN,w4:undefined};
 assert.equal(validateValues(c,point),'');
 assert.notEqual(validateValues(c,{...point,x1:1.2}), '');
 const uniform={...d,loadType:'均布荷载',x1:0,x2:1,w1:-2,w2:-3,x3:NaN,w3:undefined,x4:NaN,w4:undefined};
 assert.equal(validateValues(c,uniform),'');
 assert.notEqual(validateValues(c,{...uniform,x2:NaN}), '');
 assert.notEqual(validateValues(c,{...d,loadType:'梯形荷载',x4:undefined}), '');
});

test('element node-pair parsing and validation agree on comma and whitespace syntax',()=>{
 assert.deepEqual(parseNodePair(' 12,  35 '),[12,35]);
 assert.deepEqual(parseNodePair('12　35'),[12,35]);
 assert.deepEqual(parseNodePair('12 35'),[12,35]);
 for(const connection of ['12,,35','12, 2.5','-1 35','1e2, 35'])assert.equal(parseNodePair(connection),null);
 const c={profile:'element'},d=defaultsFor(c);
 assert.equal(validateValues(c,{...d,connection:'12 35',start:1,end:2}), '');
 assert.notEqual(validateValues(c,{...d,start:1.5}), '');
 assert.match(validateValues(c,{...d,numbering:true,nodeStart:0}),/节点起始编号/);
});

test('released rigid links do not require a master node, but still require a DOF',()=>{
 const c={profile:'rigid'},d=defaultsFor(c);
 assert.equal(validateValues(c,{...d,releaseSlaves:true,master:null}), '');
 assert.match(validateValues(c,{...d,releaseSlaves:true,master:null,DX:false,DY:false,DZ:false,RX:false,RY:false,RZ:false}),/至少选择一个约束自由度/);
 assert.match(validateValues(c,{...d,master:null}),/主节点/);
});

test('rigid boundary groups are project-scoped and reject unavailable or stale selections',()=>{
 const c={profile:'rigid'};const ctx={boundaryGroups:['永久边界','临时边界']};
 const fields=schemaFor(c,ctx).find(f=>f.key==='boundaryGroup');
 assert.equal(fields.type,'select');assert.deepEqual(fields.options,ctx.boundaryGroups);
 assert.equal(defaultsFor(c,ctx).boundaryGroup,'永久边界');
 assert.match(validateValues(c,{...defaultsFor(c,ctx),boundaryGroup:'不存在'},ctx),/请选择边界组/);
 assert.match(validateValues(c,defaultsFor(c,{boundaryGroups:[]}),{boundaryGroups:[]}),/没有可用的边界组/);
});

test('saving gravity rows merges edits into the selected staged row',()=>{
 const rows=[{id:'g1',name:'旧名称',values:{case:'恒载',gz:-1}},{id:'g2',name:'另一行',values:{case:'活载',gz:-.5}}];
 const updated=mergeSelectedGravityRow(rows,'g1','新名称',{case:'恒载',gz:-2});
 assert.equal(updated[0].name,'新名称');assert.equal(updated[0].values.gz,-2);
 assert.equal(updated[1],rows[1]);assert.equal(rows[0].values.gz,-1);
 assert.equal(mergeSelectedGravityRow(rows,null,'编辑中',{gz:1}),rows);
});

 test('October 15: beam positions reject reversed and out-of-range relative locations',()=>{
 const c={profile:'beamLoad'},v={...defaultsFor(c),loadType:'梯形荷载'};
 assert.notEqual(validateValues(c,{...v,x4:2}),'');
 assert.notEqual(validateValues(c,{...v,x2:.9,x3:.2}),'');
 assert.equal(validateValues(c,{...v,positionMode:'绝对距离',x4:2}),'');
 });
 test('October 15: rigid connection requires a constrained freedom',()=>{
 const c={profile:'rigid'},v=defaultsFor(c);
 assert.notEqual(validateValues(c,{...v,...Object.fromEntries(['DX','DY','DZ','RX','RY','RZ'].map(k=>[k,false]))}),'');
 });
