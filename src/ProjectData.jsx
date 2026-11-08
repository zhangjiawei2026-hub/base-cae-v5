import {OverflowStrip} from "./OverflowStrip";
import React,{useState,useEffect,useRef} from 'react';
import {Button,Input,Modal,Select,Table,Tree,Empty,message} from 'antd';
import {TABLE_NAMES,projectRows,referenceIssues,rowState,cellCommitAction,projectTableEmptyText} from './project-model';
const text=v=>v==null?'—':typeof v==='object'?JSON.stringify(v):String(v);
const labels={boundaryGroupId:'边界组',dx:'DX',dy:'DY',dz:'DZ',rx:'RX',ry:'RY',rz:'RZ',rw:'RW',id:'ID',x:'X · 源单位',y:'Y · 源单位',z:'Z · 源单位',nodeId1:'起点节点',nodeId2:'终点节点',elementType:'类型编码 · 待确认',materialPresetId:'材料',sectionPresetId:'截面',rotationAngle:'旋转角 · 源值',offsetX:'偏移 X · 源值',offsetY:'偏移 Y · 源值',offsetZ:'偏移 Z · 源值',defineSupport:'约束原始定义',name:'名称',elementId:'单元 ID',nodeId:'节点 ID',loadCaseId:'工况',loadGroupId:'荷载组',direction:'方向编码 · 待确认',sectionType:'截面类型 · 原值',materialType:'材料类型 · 原值'};
export function ProjectTree({model,name,value,onChange,onItem,onTable,selectedIds,nodeIds}){
 const [query,setQuery]=useState('');
 const leaves=Object.entries(TABLE_NAMES).map(([key,title])=>({key,title:`${title}（${key==='supports'||Array.isArray(model[key])?projectRows(model,key).length:'未提供'}）`}));
 const trees={表格:[{key:'tables',title:'工程数据表格',children:leaves}],工作:[{key:'project',title:name,children:[{key:'structure',title:'结构',children:leaves.slice(0,2)},{key:'properties',title:'属性',children:leaves.slice(2,4)},{key:'loads',title:'荷载与边界',children:leaves.slice(4)}]}],分组:['structureGroups','boundaryGroups','loadGroups'].map((key,i)=>({key,title:['结构组','边界组','荷载组'][i],children:(model[key]||[]).map(g=>({key:`${key}:${g.id}`,title:g.name||String(g.id)}))}))};
 const filter=xs=>xs.flatMap(x=>{const children=x.children?filter(x.children):undefined;return !query||x.title.includes(query)||children?.length?[{...x,children}]:[]});
 return <div className="project-browser"><OverflowStrip className="project-subtabs" label="项目分类">{['表格','工作','分组','计算书'].map(t=><button key={t} className={t===value?'active':''} onClick={()=>onChange(t)}>{t}</button>)}</OverflowStrip>{value!=='计算书'&&<><Input.Search aria-label="搜索项目菜单" placeholder="搜索工程记录" value={query} onChange={e=>setQuery(e.target.value)}/><Tree key={name+value+query} defaultExpandAll blockNode showLine treeData={filter(trees[value]||[])} onDoubleClick={(_,n)=>{if(value==='表格'&&TABLE_NAMES[n.key])onTable(n.key)}} onSelect={ks=>{if(value!=='表格')onItem(ks[0])}}/></>}<div className="project-selection"><b>当前选择</b><span>节点 {nodeIds.length} · 单元 {selectedIds.length}</span><small>{(nodeIds.length?nodeIds:selectedIds).slice(0,20).join(', ')||'未选择对象'}</small></div></div>
}
function Cell({value,label,onSave}){
 const [draft,setDraft]=useState(String(value));useEffect(()=>setDraft(String(value)),[value]);
 const cancelled=useRef(false);
 const commit=()=>{
  const action=cellCommitAction({draft,value,cancelled:cancelled.current});
  cancelled.current=false;
  if(action==='save'){if(onSave(draft)===false)setDraft(String(value))}else setDraft(String(value));
 };
 return <Input aria-label={label} value={draft} onChange={e=>setDraft(e.target.value)} onBlur={commit} onPressEnter={e=>e.currentTarget.blur()} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();cancelled.current=true;setDraft(String(value));e.currentTarget.blur()}}}/>;
}
export function ProjectTable({kind,model,onEdit,onSelect,selectedIds=[],nodeIds=[],activeRow=null}){
 const [detail,setDetail]=useState(null);const [page,setPage]=useState(1);
 const preferred={supports:['nodeId','boundaryGroupId','dx','dy','dz','rx','ry','rz','rw'],elasticLinks:['id','nodeId1','nodeId2'],nodes:['id','x','y','z','offsetX','offsetY','offsetZ','defineSupport'],elements:['id','nodeId1','nodeId2','materialPresetId','sectionPresetId','elementType','rotationAngle'],materialPresets:['id','name','materialType','steel','concrete'],sectionPresets:['id','name','sectionType','dimensions','generalProperties'],elementBeamLoads:['id','elementId','loadCaseId','loadGroupId','direction','w','x1','x2'],nodalLoads:['id','nodeId','loadCaseId','fx','fy','fz','mx','my','mz']};
 const rows=projectRows(model,kind),keys=preferred[kind]||[...new Set(rows.flatMap(Object.keys))];useEffect(()=>{setPage(1);setDetail(null)},[kind,rows.length]); const nodeSet=new Set(model.nodes.map(n=>n.id)),elementSet=new Set(model.elements.map(e=>e.id)); const known={nodes:nodeSet,elements:elementSet};const unmatched=r=>(r.nodeId!=null&&!nodeSet.has(r.nodeId))||(r.elementId!=null&&!elementSet.has(r.elementId));
 const refs={materialPresetId:'materialPresets',sectionPresetId:'sectionPresets',loadCaseId:'loadCases',loadGroupId:'loadGroups'};
 const render=(v,r,k)=>{if((kind==='nodes'&&['x','y','z'].includes(k))||(kind==='elements'&&['nodeId1','nodeId2'].includes(k)))return <Cell label={`${TABLE_NAMES[kind]} ${r.id} ${k}`} value={v} onSave={n=>onEdit(kind,r.id,k,n)}/>;if(refs[k])return `${v??'—'} · ${(model[refs[k]]||[]).find(x=>x.id===v)?.name||'未匹配'}`;return <span title={text(v)}>{text(v)}</span>};
 const emptyText=projectTableEmptyText(model,kind);
 return <section className="central-table project-data-table"><header><div><b>{TABLE_NAMES[kind]}表</b><span>{['nodes','elements'].includes(kind)?'坐标／两端连接可编辑：Enter 或离开输入框应用，Esc 取消；其余字段只读':'源数据只读'} · 点击行同步选择</span></div></header><Table size="small" rowKey="id" dataSource={rows} locale={{emptyText}} pagination={{current:page,onChange:setPage,pageSize:30,showSizeChanger:false,showTotal:n=>`共 ${n} 条`}} scroll={{x:1100,y:'calc(100vh - 410px)'}} columns={[{title:'详情',width:85,render:(_,r)=><Button size="small" onClick={()=>setDetail(r)}>原字段</Button>},...keys.map(k=>({title:labels[k]||`${k} · 源值`,dataIndex:k,width:k==='id'?70:180,ellipsis:true,render:(v,r)=>render(v,r,k)}))]} rowClassName={r=>{const st=rowState({kind,row:r,activeRow,selectedIds,nodeIds,known});return [unmatched(r)?'unmatched-record':'',st==='active'?'project-selected-row':st==='related'?'project-related-row':''].filter(Boolean).join(' ')}} onRow={r=>({onClick:()=>onSelect(kind,r),'data-row-id':r.id})}/><Modal centered open={!!detail} title={`${TABLE_NAMES[kind]} ${detail?.id} · 原始字段`} onCancel={()=>setDetail(null)} footer={<Button onClick={()=>setDetail(null)}>关闭</Button>}><pre className="raw-record">{JSON.stringify(detail,null,2)}</pre></Modal></section>
}
export function SourceDialog({type,model,name,stage,onClose}){
 if(!type)return null;
 const issues=referenceIssues(model);
 const stageRow=model.constructionStages?.[stage];
 return <Modal centered width={820} open title={type==='stages'?'施工阶段定义':'工程导入详情'} onCancel={onClose} footer={<Button onClick={onClose}>关闭</Button>}><div className="source-dialog-body">{type==='stages'?<><p>仅查看工程中的阶段定义。切换阶段不执行激活／钝化规则，不改变模型显示，不运行求解。</p>{stageRow?<><h3>{stageRow.name}</h3><p>持续时间（源值）：{stageRow.duration??'未定义'} · 时间单位待确认</p>{Object.entries(stageRow).filter(([k])=>!['name','duration'].includes(k)).map(([k,v])=><div className="stage-definition" key={k}><b>{{elementActivations:'单元激活组',elementDeactivations:'单元钝化组',boundaryActivations:'边界激活组',boundaryDeactivations:'边界钝化组',loadActivations:'荷载激活组',loadDeactivations:'荷载钝化组',nodeActivations:'节点激活组',nodeDeactivations:'节点钝化组'}[k]||k}</b><pre>{Array.isArray(v)&&!v.length?'无':JSON.stringify(v,null,2)}</pre></div>)}</>:<Empty description="工程未定义施工阶段"/>}</>:<><p>{name} · {model.nodes.length} 个节点 · {model.elements.length} 个单元</p><p>未匹配：连接 {issues.connections} 项、梁荷载 {issues.beam} 条、节点荷载 {issues.node} 条。保留原数据，不重编号。</p><p>文件未提供已确认的统一单位元数据。坐标、力、时间保留源值；未做单位转换。</p><p>画布显示两节点连接线；偏移、旋转角、截面实体和特殊单元编码尚未应用。梁荷载圆点仅表示位置；节点力箭头依据 fx/fy/fz，等长显示方向，不代表大小。支承菱形只表示存在约束，具体约束查看节点表。</p><p>显示规则：节点、支承与节点荷载随相连可见单元显示；全部单元隐藏后所有关联标记消失。工程本来孤立的节点在有可见单元时保留。</p><p>九视图采用标明方向的设计提案，待原程序对应关系确认。未接入求解、AI 或 Python 执行后端。</p></>}</div></Modal>
}
export function ProjectObjectEditor({kind,model,nodeIds,selectedIds,onEdit,onTable}){
 const nodes=kind==='节点',type=nodes?'nodes':'elements',id=(nodes?nodeIds:selectedIds)[0],row=model[type].find(r=>r.id===id),fields=nodes?['x','y','z']:['nodeId1','nodeId2'];
 return <section className="project-object-editor"><h4>{kind}数据编辑</h4>{row?<><p>当前{kind} ID {row.id} · 源数据</p>{fields.map(k=><label key={k}>{labels[k]}<Cell value={row[k]} label={`侧栏 ${kind} ${row.id} ${k}`} onSave={v=>onEdit(type,row.id,k,v)}/></label>)}<p>Enter 或离开输入框应用；支持撤销。</p></>:<p>请在画布或编号栏选择一个{kind}，查看并修改坐标或连接关系。</p>}<Button onClick={()=>onTable(type)}>打开{kind}表</Button></section>
}
