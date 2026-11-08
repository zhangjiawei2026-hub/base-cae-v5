import React,{useState,useEffect,useRef} from 'react';
import {Modal,Button,Table,Tag,Input,Select,Alert,Tooltip} from 'antd';
import {parseBridgeText} from './project-import';
import {measureNodes,fmt6} from './measure';

export function ProjectOpenDialog({open,projects=[],activeIndex=0,onSwitch,onImport,onClose}){
 const [error,setError]=useState('');
 const input=useRef(null);
 useEffect(()=>{if(open)setError('')},[open]);
 const pick=async e=>{
  const f=e.target.files?.[0];e.target.value='';
  if(!f)return;
  try{
   const parsed=parseBridgeText(await f.text(),f.name);
   setError('');onImport?.(parsed);onClose?.();
  }catch(err){setError(err.message||'文件无法读取')}
 };
 const columns=[
  {title:'工程文件',dataIndex:'name',render:(v,r,i)=><span>{v}{i===activeIndex&&<Tag color="blue" style={{marginLeft:8}}>当前</Tag>}</span>},
  {title:'版本',dataIndex:'version',width:70,render:v=>v??'—'},
  {title:'来源',width:80,render:(_,p)=><Tag>{p.imported?'已导入':'内置'}</Tag>},
  {title:'节点',width:80,render:(_,p)=>p.model.nodes.length},
  {title:'单元',width:80,render:(_,p)=>p.model.elements.length},
  {title:'操作',width:90,render:(_,p,i)=><Button size="small" type={i===activeIndex?'default':'primary'} disabled={i===activeIndex} onClick={()=>{onSwitch?.(i);onClose?.()}}>打开</Button>},
 ];
 return <Modal centered open={open} title="打开工程" width={760} onCancel={onClose} footer={<Button onClick={onClose}>关闭</Button>}>
  <div className="open-dialog-section"><b>已接入的工程</b>
   <Table size="small" rowKey={(p,i)=>`${p.name}-${i}`} pagination={false} dataSource={projects} columns={columns}/>
  </div>
  <div className="open-dialog-section"><b>从文件导入</b>
   <div className="open-dialog-import">
    <Button onClick={()=>input.current?.click()}>选择 .bridge 文件</Button>
    <input ref={input} type="file" accept=".bridge,.json" aria-label="选择工程文件" hidden onChange={pick}/>
   </div>
   {error&&<div role="alert" className="open-dialog-error">{error}</div>}
   <p className="open-dialog-note">文件仅在本页内读取，不会上传，也不会覆盖原文件；单位与未识别字段保留原值。</p>
  </div>
 </Modal>;
}

export function ProjectNewDialog({open,onClose,onOpenExisting}){
 return <Modal centered open={open} title="新建工程" width={560} onCancel={onClose}
  footer={<>
   <Button onClick={onOpenExisting}>打开已有工程</Button>
   <Tooltip title="暂不支持"><Button type="primary" disabled>创建</Button></Tooltip>
   <Button onClick={onClose}>关闭</Button>
  </>}>
  <div className="uniform-form">
   <label>工程名称<Input disabled placeholder="未命名工程"/></label>
   <label>结构类型<Select disabled placeholder="请选择" options={['梁格体系','框架体系','桁架体系'].map(v=>({value:v,label:`${v}（示例选项）`}))}/></label>
   <label>单位体系<Select disabled value="待确认" options={[{value:'待确认',label:'待确认'}]}/></label>
   <label>坐标系<Select disabled value="全局坐标系" options={[{value:'全局坐标系',label:'全局坐标系'}]}/></label>
  </div>
  <Alert style={{marginTop:14}} type="info" showIcon title="新建工程的建模流程由研发确定，本原型暂不支持创建空白工程；此窗口仅用于评审表单样式。"/>
 </Modal>;
}

export function MeasureDialog({open,model,nodeIds=[],onClose}){
 const [a,setA]=useState(''),[b,setB]=useState('');
 useEffect(()=>{if(open){setA(nodeIds[0]!=null?String(nodeIds[0]):'');setB(nodeIds[1]!=null?String(nodeIds[1]):'')}},[open]);
 const known=new Set(model?.nodes?.map(n=>n.id)||[]);
 const missing=v=>{const n=Number(v);return v!==''&&Number.isSafeInteger(n)&&!known.has(n)?`节点 ${n} 不在当前工程中`:''};
 const fieldError=v=>v!==''&&!/^\d+$/.test(v.trim())?'节点编号需为整数':missing(v.trim());
 const ready=a.trim()!==''&&b.trim()!=='';
 const r=ready&&model?measureNodes(model,a.trim(),b.trim()):null;
 const ea=fieldError(a),eb=fieldError(b);
 return <Modal centered open={open} title="测量" width={460} onCancel={onClose} footer={<Button onClick={onClose}>关闭</Button>}>
  <div className="uniform-form">
   <label>节点 A<Input aria-label="节点 A" value={a} status={ea?'error':undefined} onChange={e=>setA(e.target.value)}/></label>
   {ea&&<div role="alert" className="open-dialog-error">{ea}</div>}
   <label>节点 B<Input aria-label="节点 B" value={b} status={eb?'error':undefined} onChange={e=>setB(e.target.value)}/></label>
   {eb&&<div role="alert" className="open-dialog-error">{eb}</div>}
  </div>
  <div className="measure-result">
   {!ready&&<span className="muted">输入两个节点编号，或先在画布中选择两个节点。</span>}
   {ready&&r&&!r.ok&&!ea&&!eb&&<div role="alert" className="open-dialog-error">{r.error}</div>}
   {r?.ok&&<dl>
    <dt>ΔX</dt><dd>{fmt6(r.dx)}</dd><dt>ΔY</dt><dd>{fmt6(r.dy)}</dd><dt>ΔZ</dt><dd>{fmt6(r.dz)}</dd>
    <dt>距离</dt><dd><b>{fmt6(r.distance)}</b></dd>
   </dl>}
   <p className="open-dialog-note">源单位（工程文件未提供统一单位，未做换算）</p>
  </div>
 </Modal>;
}
