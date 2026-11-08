export const TABLE_NAMES = {nodes:'节点',elements:'单元',materialPresets:'材料',sectionPresets:'截面',elementBeamLoads:'梁单元荷载',nodalLoads:'节点荷载',elementTemperatureLoads:'温度荷载',specifiedDisplacements:'指定位移',rigidLinks:'刚性连接',supports:'支承',elasticLinks:'弹性连接'};
export function editProjectCell(model,kind,id,field,value){
 const allowed={nodes:['x','y','z'],elements:['nodeId1','nodeId2']};
 if(!allowed[kind]?.includes(field))throw Error('此字段尚未支持编辑');
 if(value===null||String(value).trim()===''||!Number.isFinite(Number(value)))throw Error('请输入有效数值');
 const n=Number(value), row=model[kind].find(r=>r.id===id);if(!row)throw Error('记录不存在');
 if(kind==='elements'){
  if(!Number.isSafeInteger(n)||!model.nodes.some(r=>r.id===n))throw Error('连接节点必须是当前工程中的有效 ID');
  if(n===row[field==='nodeId1'?'nodeId2':'nodeId1'])throw Error('起点与终点不能相同');
 }
 return {...model,[kind]:model[kind].map(r=>r.id===id?{...r,[field]:n}:r)};
}
export function visibleProject(model,hidden=[],caseId='all'){
 const hiddenSet=new Set(hidden),nodes=new Set(model.nodes.map(n=>n.id));
 const elements=model.elements.filter(e=>!hiddenSet.has(e.id)&&nodes.has(e.nodeId1)&&nodes.has(e.nodeId2));
 const ids=new Set(elements.map(e=>e.id));const linked=new Set(elements.flatMap(e=>[e.nodeId1,e.nodeId2]));
 const allLinked=new Set(model.elements.flatMap(e=>[e.nodeId1,e.nodeId2]));
 const visibleNodes=model.nodes.filter(n=>linked.has(n.id)||(!allLinked.has(n.id)&&(elements.length>0||!model.elements.length)));
 const nodeIds=new Set(visibleNodes.map(n=>n.id));const inCase=l=>caseId==='all'||l.loadCaseId===caseId;
 return {elements,nodes:visibleNodes,beamLoads:(model.elementBeamLoads||[]).filter(l=>ids.has(l.elementId)&&inCase(l)),nodalLoads:(model.nodalLoads||[]).filter(l=>nodeIds.has(l.nodeId)&&inCase(l))};
}
export function elementsInPositionRange(model,axis,min,max,visibleIds){
 if(!['x','y','z'].includes(axis))throw Error('请选择有效的全局坐标轴');
 if(!Number.isFinite(min)||!Number.isFinite(max)||min>max)throw Error('请输入有效的坐标范围');
 const nodes=new Map(model.nodes.map(n=>[n.id,n])),visible=visibleIds==null?null:new Set(visibleIds);
 return model.elements.filter(e=>!visible||visible.has(e.id)).filter(e=>{
  const a=nodes.get(e.nodeId1)?.[axis],b=nodes.get(e.nodeId2)?.[axis];
  return Number.isFinite(a)&&Number.isFinite(b)&&a>=min&&a<=max&&b>=min&&b<=max;
 }).map(e=>e.id);
}
export function referenceIssues(model){
 const ns=new Set(model.nodes.map(n=>n.id)),es=new Set(model.elements.map(e=>e.id));
 return {connections:model.elements.filter(e=>!ns.has(e.nodeId1)||!ns.has(e.nodeId2)).length,beam:(model.elementBeamLoads||[]).filter(l=>!es.has(l.elementId)).length,node:(model.nodalLoads||[]).filter(l=>!ns.has(l.nodeId)).length};
}
export function rowState({kind,row,activeRow,selectedIds=[],nodeIds=[],known}){
 if(kind==='nodes')return nodeIds.includes(row.id)?'active':'';
 if(kind==='elements')return selectedIds.includes(row.id)?'active':'';
 const related=(row.elementId!=null&&selectedIds.includes(row.elementId))||(row.nodeId!=null&&nodeIds.includes(row.nodeId));
 const missing=(row.elementId!=null&&known&&!known.elements.has(row.elementId))||(row.nodeId!=null&&known&&!known.nodes.has(row.nodeId));
 const linked=row.elementId!=null||row.nodeId!=null;
 const clicked=!!activeRow&&activeRow.kind===kind&&activeRow.id===row.id;
 if(clicked&&(related||missing||!linked))return 'active';
 return related?'related':'';
}
export function cellCommitAction({draft,value,cancelled}){
 if(cancelled)return 'skip';
 return String(draft)===String(value)?'skip':'save';
}

export function projectRows(model,kind){
 if(kind==='supports')return model.nodes.filter(n=>Object.entries(n.defineSupport||{}).some(([k,v])=>k!=='boundaryGroupId'&&v===true)).map(n=>({id:n.id,nodeId:n.id,...n.defineSupport}));
 return model[kind]||[];
}

export function projectTableEmptyText(model,kind){
 return kind!=='supports'&&!Array.isArray(model?.[kind])?'源文件未提供此数据集':'当前工程没有此类记录';
}
