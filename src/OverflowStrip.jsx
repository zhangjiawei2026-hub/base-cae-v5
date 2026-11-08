import React,{useEffect,useRef,useState} from 'react';
import {Chevron} from './Chevron';

// Keep arrows in reserved tracks when content overflows; no content is covered.
export function OverflowStrip({children,className='',label='菜单'}){
 const track=useRef(null);
 const [state,setState]=useState({overflow:false,start:true,end:true});
 useEffect(()=>{
  const el=track.current;
  const update=()=>setState({overflow:el.scrollWidth>el.clientWidth+2,start:el.scrollLeft<=2,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-2});
  const ro=new ResizeObserver(update);ro.observe(el);
  for(const child of el.children)ro.observe(child);
  el.addEventListener('scroll',update,{passive:true});update();
  return()=>{ro.disconnect();el.removeEventListener('scroll',update)};
 },[children]);
 const move=direction=>{
  const el=track.current;
  el.scrollBy({left:direction*Math.max(100,el.clientWidth*.72),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 };
 return <div className={`overflow-strip ${className} ${state.overflow?'has-overflow':''}`} data-overflow={state.overflow}>
  {state.overflow&&<button type="button" className="overflow-step" aria-label={`${label}向左翻页`} title="向左查看更多" disabled={state.start} onClick={()=>move(-1)}><Chevron dir="left"/></button>}
  <div className="overflow-track" ref={track} role="group" aria-label={label} onFocusCapture={e=>{
   const el=track.current,r=e.target.getBoundingClientRect(),box=el.getBoundingClientRect();
   if(r.left<box.left)el.scrollBy({left:r.left-box.left});
   else if(r.right>box.right)el.scrollBy({left:r.right-box.right});
  }}>{children}</div>
  {state.overflow&&<button type="button" className="overflow-step" aria-label={`${label}向右翻页`} title="向右查看更多" disabled={state.end} onClick={()=>move(1)}><Chevron dir="right"/></button>}
 </div>;
}
