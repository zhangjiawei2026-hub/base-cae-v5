import React,{useLayoutEffect,useRef} from 'react';
import {Select,Radio,Checkbox,Button} from 'antd';
import './docks.css';

export function PostPanel({value,onChange,onExit,onExport}){
 const panel=useRef(null);
 useLayoutEffect(()=>{
  const element=panel.current,viewport=element?.closest('.viewport');
  if(!element||!viewport)return;
  const update=()=>viewport.style.setProperty('--post-panel-height',`${Math.ceil(element.getBoundingClientRect().height)}px`);
  update();
  const observer=new ResizeObserver(update);observer.observe(element);
  return()=>{observer.disconnect();viewport.style.removeProperty('--post-panel-height')};
 },[]);
 const set=patch=>onChange?.({...value,...patch});
 return <div ref={panel} className="post-panel" role="region" aria-label="示例后处理控制">
  <div className="post-panel-controls">
  <label>结果类型
   <Select classNames={{popup:{root:"post-panel-select-dropdown"}}} size="small" aria-label="结果类型" value={value.type} onChange={type=>set({type})}
    options={['位移','应力','应变','内力'].map(v=>({value:v,label:v}))}/>
  </label>
  <label>表现
   <Radio.Group size="small" optionType="button" value={value.style} onChange={e=>set({style:e.target.value})}
    options={[{value:'line',label:'线图'},{value:'fill',label:'填充'}]}/>
  </label>
  <label>图例
   <Radio.Group size="small" optionType="button" value={value.legendStyle} onChange={e=>set({legendStyle:e.target.value})}
    options={[{value:'band',label:'色带'},{value:'gradient',label:'渐变'}]}/>
  </label>
  <label>字号
   <Select classNames={{popup:{root:"post-panel-select-dropdown"}}} className="post-font-select" size="small" aria-label="图例字号" value={value.fontSize} onChange={fontSize=>set({fontSize})}
    options={[12,13,14].map(v=>({value:v,label:`${v} px`}))}/>
  </label>
  <Checkbox checked={value.legend} onChange={e=>set({legend:e.target.checked})}>显示图例</Checkbox>
  </div>
  <div className="post-panel-actions">
  <Button size="small" onClick={onExport}>导出示例 CSV</Button>
  <Button size="small" danger type="text" onClick={onExit}>退出示例</Button>
  </div>
 </div>;
}
