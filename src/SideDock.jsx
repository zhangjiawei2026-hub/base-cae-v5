import {OverflowStrip} from "./OverflowStrip";
import React from 'react';
import {Button,Select} from 'antd';
import {CommandIcon} from './CommandIcon';
import {Chevron} from './Chevron';
import {ProjectTree,ProjectObjectEditor} from './ProjectData';
import './docks.css';

const DEFAULT_KINDS=['节点','单元','质量','荷载','边界','截面'];

export function SideDock({
 side='left',pane='project',onPane,projectTab,onProjectTab,onClose,closeLabel,
 model,projectName,selectedIds=[],nodeIds=[],definitions=[],empty=false,material,
 onItem,onTable,kind,onKind,kinds=DEFAULT_KINDS,
 engineeringId,engineeringOption,editCommands=[],onRunCommand,
 setTarget,formOpen=false,onEditCell,onOpenSectionManager,onActivate,footerText,
}){
 const activate=()=>onActivate?.();
 const options=(engineeringOption&&!editCommands.some(c=>c.id===engineeringOption.id)?[engineeringOption,...editCommands]:editCommands)
  .map(c=>({value:c.id,label:c.label}));
 const showObjectEditor=['节点','单元'].includes(kind)&&!formOpen&&!engineeringId;
 return <div className="left-dock customer-left" data-dock={side} data-side={side}>
  <div className="primary-pane-tabs">
   <button className={pane==='project'?'active':''} onClick={()=>{activate();onPane?.('project')}}>项目菜单</button>
   <button className={pane==='edit'?'active':''} onClick={()=>{activate();onPane?.('edit')}}>编辑菜单</button>
   <span className="dock-caption" aria-hidden="true">{side==='right'?'目录树二':'目录树一'}</span>
   <button className="pane-close" aria-label={closeLabel} onClick={onClose}><Chevron dir="left"/></button>
  </div>
  <div className="project-content" hidden={pane!=='project'}>
   <ProjectTree model={model} name={projectName} value={projectTab} onChange={t=>{activate();onProjectTab?.(t)}}
    onItem={key=>{activate();onItem?.(key)}} onTable={key=>{activate();onTable?.(key)}}
    selectedIds={selectedIds} nodeIds={nodeIds} definitions={definitions} empty={empty} material={material}/>
  </div>
  <div className="editor-content" hidden={pane!=='edit'}>
   <OverflowStrip className="editor-categories" label="编辑分类">
    {kinds.map(k=><button key={k} className={kind===k?'active':''} onClick={()=>{activate();onKind?.(k)}}>{k}</button>)}
   </OverflowStrip>
   <Select className="editor-command-select" aria-label="选择编辑功能" placeholder="选择编辑功能"
    value={engineeringId} showSearch optionFilterProp="label" options={options}
    onFocus={activate} onChange={id=>{activate();onRunCommand?.(id)}}/>
   <div className="editor-scroll">
    {showObjectEditor&&<ProjectObjectEditor kind={kind} model={model} nodeIds={nodeIds} selectedIds={selectedIds} onEdit={onEditCell} onTable={onTable}/>}
    <div ref={setTarget}/>
    {!engineeringId&&!formOpen&&(kind==='截面'
     ?<>
       <p>当前工程的截面参数请在截面管理器查看，尚未应用实体几何。</p>
       <Button className="section-module-button" onClick={()=>{activate();onOpenSectionManager?.('sectionPresets')}}>查看工程截面管理器</Button>
       <Button className="section-module-button" onClick={()=>{activate();onOpenSectionManager?.('materialPresets')}}>查看工程材料管理器</Button>
      </>
     :<div className="edit-command-list">
       <p>选择功能，在此填写和管理参数。</p>
       {editCommands.map(c=><button key={c.id} onClick={()=>{activate();onRunCommand?.(c.id)}}>
        <CommandIcon name={c.icon}/><span>{c.label}</span><small><Chevron dir="right"/></small>
       </button>)}
      </div>)}
   </div>
  </div>
  <div className="left-footer">{footerText}</div>
 </div>;
}
