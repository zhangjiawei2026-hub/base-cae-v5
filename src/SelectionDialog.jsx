import React,{useState,useEffect} from 'react';
import {Modal,Select,InputNumber,Button,Alert} from 'antd';
import {elementsInPositionRange} from './project-model';

export function SelectionDialog({mode,model,onApply,onClose,visibleElementIds}){
 const [field,setField]=useState('materialPresetId'),[value,setValue]=useState(null),[axis,setAxis]=useState('x'),[min,setMin]=useState(null),[max,setMax]=useState(null);
 useEffect(()=>{setValue(null);if(mode==='position'){setMin(null);setMax(null)}},[mode,field,model]);
 const visibleSet=visibleElementIds==null?null:new Set(visibleElementIds);
 const elements=visibleSet?model.elements.filter(e=>visibleSet.has(e.id)):model.elements;
 const options=[...new Set(elements.map(e=>e[field]).filter(v=>v!=null))].map(v=>({value:v,label:String(v)}));
 const valid=mode==='property'?value!==null:['x','y','z'].includes(axis)&&Number.isFinite(min)&&Number.isFinite(max)&&min<=max;
 const ids=valid?(mode==='property'?elements.filter(e=>e[field]===value).map(e=>e.id):elementsInPositionRange(model,axis,min,max,visibleElementIds)):[];
 return <Modal centered open={!!mode} title={mode==='property'?'按属性选择单元':'按位置选择单元'} onCancel={onClose} footer={<><Button onClick={onClose}>取消</Button><Button type="primary" disabled={!valid} onClick={()=>{onApply(ids);onClose()}}>选择 {ids.length} 个单元</Button></>}>
  <div className="uniform-form">
   {mode==='property'?<>
    <label>属性<Select value={field} onChange={setField} options={ [['materialPresetId','材料 ID'],['sectionPresetId','截面 ID'],['elementType','单元类型编码']].map(([value,label])=>({value,label}))}/></label>
    <label>属性值<Select value={value} onChange={setValue} options={options} placeholder="选择当前可见单元中的属性值"/></label>
    <p>只筛选当前画布可见单元。</p>
   </>:<>
    <label>全局坐标轴<Select value={axis} onChange={setAxis} options={['x','y','z'].map(value=>({value,label:value.toUpperCase()}))}/></label>
    <label>下限<InputNumber aria-label="位置选择下限" placeholder="输入下限" value={min} onChange={setMin}/></label>
    <label>上限<InputNumber aria-label="位置选择上限" placeholder="输入上限" value={max} onChange={setMax}/></label>
    <p>按单元两端节点均位于范围内筛选，使用工程源单位；只筛选当前画布可见单元。坐标字段缺失或非数值的节点不参与筛选。</p>
   </>}
  </div>
  {!valid&&<Alert type="info" title={mode==='property'?'请选择属性值':'请输入有效且下限不高于上限的坐标范围'}/>}
 </Modal>;
}
