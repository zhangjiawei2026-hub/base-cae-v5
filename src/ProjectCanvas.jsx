import {VIEWPORT_BACKGROUND} from "./view-navigation";
import React,{forwardRef,useRef,useEffect,useImperativeHandle,useState} from 'react';
import * as THREE from 'three';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {visibleProject,referenceIssues} from './project-model';
import {planLabels} from './label-plan';
import {colorAt,valueToT,elementValues,resultRange} from './result-scale';
const AXES=[[1,0,0],[0,1,0],[0,0,1]],AXIS_COLORS=['#bb6868','#529777','#4989c2'],AXIS_NAMES=['X','Y','Z'];
const CORNER={c:36,len:24,text:31,head:6,wing:3};
/* 九个标准视角的视线方向（与 NineViews 的 id 一一对应；阈值见 detectView） */
const VIEW_DIRS={'iso-left':[-1,-1,.7],top:[0,0,1],'iso-right':[1,1,.7],'left-view':[-1,0,0],iso:[1,-1,.65],'right-view':[1,0,0],front:[0,-1,0],bottom:[0,0,-1],back:[0,1,0]};
// Test finite screen segments, including endpoint touches and collinear overlap.
function crossesSegment(a, b, c, d) {
  if (c[2] < -1 || c[2] > 1 || d[2] < -1 || d[2] > 1) return false;
  for (const axis of [0, 1]) {
    if (Math.max(a[axis], b[axis]) < Math.min(c[axis], d[axis]) ||
        Math.max(c[axis], d[axis]) < Math.min(a[axis], b[axis])) return false;
  }
  const side = (u, v, p) => (v[0]-u[0])*(p[1]-u[1]) - (v[1]-u[1])*(p[0]-u[0]);
  return side(a,b,c)*side(a,b,d) <= 0 && side(c,d,a)*side(c,d,b) <= 0;
}

export const ProjectCanvas=forwardRef(function ProjectCanvas({model,selectedIds,nodeIds,hiddenIds,display,onSelectRange,onSelectNodes,selectionTarget,opacity,caseId,grid,resultView,onViewChange},ref){
 const host=useRef(),hint=useRef(),cornerEls=useRef({}),rt=useRef(),latest=useRef();latest.current={onSelectRange,onSelectNodes,selectionTarget,display};
 const viewChangeRef=useRef();viewChangeRef.current=onViewChange;
 const [polygon,setPolygon]=useState([]);
 const [crossLine,setCrossLine]=useState(null);
 const [box,setBox]=useState(null),[stats,setStats]=useState({});
 const resultType=resultView?.type,resultStyle=resultView?.style;
 useImperativeHandle(ref,()=>({mode(t){if(rt.current){if(t!==rt.current.tool)rt.current.cancelSelection?.();rt.current.tool=t;rt.current.controls.enableRotate=t==='rotate';rt.current.controls.enablePan=t==='pan';rt.current.controls.mouseButtons.LEFT=t==='pan'?THREE.MOUSE.PAN:THREE.MOUSE.ROTATE}},view(v){rt.current?.fit(v)},reset(){const a=rt.current;if(a)a.fit(a.view||'iso')},zoom(f){const a=rt.current;if(a){a.camera.position.sub(a.controls.target).multiplyScalar(1/f).add(a.controls.target);a.controls.update();a.render()}},screenshot(){const a=rt.current;if(a){a.render();const link=document.createElement('a');link.download='Base-CAE-模型.png';link.href=a.renderer.domElement.toDataURL();link.click()}}}),[]);
 useEffect(()=>{
  const el=host.current,scene=new THREE.Scene();scene.background=new THREE.Color(VIEWPORT_BACKGROUND);
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(renderer.domElement);
  const overlay=document.createElement('div');overlay.className='canvas-labels';overlay.setAttribute('aria-hidden','true');el.appendChild(overlay);
  const mk=(cls,text)=>{const s=document.createElement('span');s.className=cls;s.textContent=text;s.style.display='none';s._h=true;overlay.appendChild(s);return s};
  const originEls={label:mk('cl-origin','原点 (0,0,0)'),axes:AXIS_NAMES.map((n,i)=>{const s=mk('cl-axis',n);s.style.color=AXIS_COLORS[i];return s})};
  const camera=new THREE.PerspectiveCamera(35,1,.01,1e7);camera.up.set(0,0,1);
  const controls=new OrbitControls(camera,renderer.domElement),group=new THREE.Group();scene.add(group);
  const v=new THREE.Vector3();
  const updateCorner=()=>{const c=cornerEls.current;if(!c.svg)return;const inv=camera.quaternion.clone().invert();AXES.forEach((xyz,i)=>{const d=new THREE.Vector3(...xyz).applyQuaternion(inv);const x2=CORNER.c+d.x*CORNER.len,y2=CORNER.c-d.y*CORNER.len,line=c['line'+i],head=c['head'+i],text=c['text'+i];if(!line)return;const opacity=String(.55+.45*(d.z+1)/2);line.setAttribute('x2',x2);line.setAttribute('y2',y2);line.setAttribute('opacity',opacity);const len=Math.hypot(d.x,d.y);if(len>.12){const ux=d.x/len,uy=-d.y/len,px=-uy,py=ux,bx=x2-ux*CORNER.head,by=y2-uy*CORNER.head;head.setAttribute('points',`${x2},${y2} ${bx+px*CORNER.wing},${by+py*CORNER.wing} ${bx-px*CORNER.wing},${by-py*CORNER.wing}`);head.setAttribute('opacity',opacity)}else head.setAttribute('points','');text.setAttribute('x',CORNER.c+d.x*CORNER.text);text.setAttribute('y',CORNER.c-d.y*CORNER.text);text.setAttribute('opacity',opacity)})};
  const hidePool=(from)=>{const pool=rt.current?.labelPool||[];for(let i=from;i<pool.length;i++){const s=pool[i];if(!s._h){s.style.display='none';s._h=true}}};
  const getSpan=(i)=>{const pool=rt.current.labelPool;if(!pool[i]){const s=document.createElement('span');s._h=false;overlay.appendChild(s);pool[i]=s}return pool[i]};
  const place=(s,cls,text,x,y)=>{if(s._c!==cls){s.className=cls;s._c=cls}if(s._t!==text){s.textContent=text;s._t=text}const tr=`translate(${Math.round(x)}px,${Math.round(y)}px)`;if(s._x!==tr){s.style.transform=tr;s._x=tr}if(s._h){s.style.display='';s._h=false}};
  const updateOrigin=(w,h)=>{const o=rt.current?.origin,showEl=(s,show)=>{if(show&&s._h){s.style.display='';s._h=false}else if(!show&&!s._h){s.style.display='none';s._h=true}};
   if(!o||!w||!h){showEl(originEls.label,false);originEls.axes.forEach(s=>showEl(s,false));return}
   v.copy(o.pos).project(camera);const ok=v.z>=-1&&v.z<=1;showEl(originEls.label,ok);if(ok)place(originEls.label,'cl-origin','原点 (0,0,0)',(v.x+1)*w/2+8,(1-v.y)*h/2+6);
   o.tips.forEach((tip,i)=>{v.copy(tip).project(camera);const tk=v.z>=-1&&v.z<=1;showEl(originEls.axes[i],tk);if(tk)place(originEls.axes[i],'cl-axis',AXIS_NAMES[i],(v.x+1)*w/2+2,(1-v.y)*h/2-15)})};
  const updateLabels=()=>{const a=rt.current;if(!a)return;const d=latest.current.display||{},w=el.clientWidth,h=el.clientHeight,wantN=!!d.nodeLabels,wantE=!!d.elementLabels;
   updateOrigin(w,h);
   if(!(wantN||wantE)||!w||!h){hidePool(0);el.dataset.labelMode='off';el.dataset.labelCount='0';el.dataset.labelTotal='0';if(hint.current)hint.current.style.display='none';return}
   const items=[],push=(arr,prefix,sel,cls,dx,dy)=>{for(const o of arr){v.copy(o.pos).project(camera);const sx=(v.x+1)*w/2,sy=(1-v.y)*h/2;items.push({key:prefix+o.id,id:o.id,sx,sy,dx,dy,cls,selected:sel.has(o.id),inView:v.z>=-1&&v.z<=1&&sx>=0&&sx<=w&&sy>=0&&sy<=h})}};
   if(wantN)push(a.labelNodes||[],'n',a.selNodes||new Set(),'cl-node',6,-18);if(wantE)push(a.labelEls||[],'e',a.selEls||new Set(),'cl-el',-4,5);
   const plan=planLabels({items,cap:120}),byKey=new Map(items.map(i=>[i.key,i]));
   plan.shown.forEach((key,i)=>{const it=byKey.get(key);place(getSpan(i),it.cls+(it.selected?' cl-sel':''),String(it.id),it.sx+it.dx,it.sy+it.dy)});
   hidePool(plan.shown.length);el.dataset.labelMode=plan.dense?'selected':'all';el.dataset.labelCount=String(plan.shown.length);el.dataset.labelTotal=String(plan.total);if(hint.current)hint.current.style.display=plan.dense?'block':'none'};
  const render=()=>{renderer.render(scene,camera);updateCorner();updateLabels()};controls.addEventListener('change',render);
  const a={scene,camera,renderer,controls,group,render,radius:1,tool:'rotate',view:'front',nodePositions:new Map(),elements:[],labelPool:[],labelNodes:[],labelEls:[],selNodes:new Set(),selEls:new Set(),origin:null};rt.current=a;
  /* 用户停止操作后按相机方向反查标准视角：命中则回传 id，否则回传 null（高亮熄灭，不再"说谎"） */
  const detectView=()=>{const d=camera.position.clone().sub(controls.target).normalize();for(const[id,v]of Object.entries(VIEW_DIRS)){if(d.dot(new THREE.Vector3(...v).normalize())>0.999)return id}return null};
  a.detectView=detectView;
  controls.addEventListener('end',()=>{a.view=detectView();viewChangeRef.current?.(a.view)});
  if(typeof location!=='undefined'&&location.hash.includes('qa'))window.__bcCanvas=rt;
  a.fit=(v='iso')=>{if(!a.center)return;a.view=v;const direction=new THREE.Vector3(...(VIEW_DIRS[v]||VIEW_DIRS.iso)).normalize();camera.up.set(...(['top','bottom'].includes(v)?[0,1,0]:[0,0,1]));const right=new THREE.Vector3().crossVectors(direction,camera.up).normalize(),up=new THREE.Vector3().crossVectors(right,direction).normalize();const extent=d=>Math.abs(d.x)*a.size.x+Math.abs(d.y)*a.size.y+Math.abs(d.z)*a.size.z;const tangent=Math.tan(THREE.MathUtils.degToRad(17.5));const distance=Math.max(a.radius*.3,(Math.max(extent(up)/(2*tangent),extent(right)/(2*tangent*camera.aspect))+extent(direction)/2)*1.4);camera.position.copy(a.center).addScaledVector(direction,distance);camera.near=Math.max(a.radius/10000,.001);camera.far=distance*30;controls.target.copy(a.center);camera.updateProjectionMatrix();controls.update();render();viewChangeRef.current?.(v)};
  const resize=()=>{if(!el.clientWidth||!el.clientHeight)return;renderer.setSize(el.clientWidth,el.clientHeight);group.traverse(o=>{if(o.material?.isLineMaterial)o.material.resolution.set(el.clientWidth,el.clientHeight)});camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();render()};const ro=new ResizeObserver(resize);ro.observe(el);
  const boxMode = () => a.tool === 'box' || a.tool === 'box-deselect';
  let start=null,polygonPoints=[],lastPointerId=null;const point=e=>{const r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};const down=e=>{if(e.button!==0)return;lastPointerId=e.pointerId;start=point(e);if(a.tool==='polygon'){polygonPoints=[start];setPolygon(polygonPoints);renderer.domElement.setPointerCapture(e.pointerId)}if(a.tool==='cross-select') renderer.domElement.setPointerCapture(e.pointerId);
  if(boxMode()){renderer.domElement.setPointerCapture(e.pointerId);setBox({x:start[0],y:start[1],w:0,h:0})}};
  const move=e=>{if(start&&a.tool==='polygon'){polygonPoints=[...polygonPoints,point(e)];setPolygon(polygonPoints)}if(start && a.tool==='cross-select') setCrossLine([start,point(e)]);
  if(start && boxMode()){const p=point(e);setBox({x:Math.min(start[0],p[0]),y:Math.min(start[1],p[1]),w:Math.abs(start[0]-p[0]),h:Math.abs(start[1]-p[1])})}};
  const screen=p=>{const q=p.clone().project(camera);return [(q.x+1)*el.clientWidth/2,(1-q.y)*el.clientHeight/2,q.z]};
  const cancelSelection=()=>{start=null;polygonPoints=[];setPolygon([]);setBox(null);setCrossLine(null);if(lastPointerId!==null&&renderer.domElement.hasPointerCapture?.(lastPointerId))renderer.domElement.releasePointerCapture(lastPointerId)};
  a.cancelSelection=cancelSelection;
  const up=e=>{if(!start)return;lastPointerId=e.pointerId;const p=point(e),from=start;start=null;setBox(null);const target=latest.current.selectionTarget,done=target==='node'?latest.current.onSelectNodes:latest.current.onSelectRange;
  if(a.tool==='polygon'){const points=polygonPoints;setPolygon([]);if(points.length<3)return;const inside=q=>{if(q[2]<-1||q[2]>1)return false;let yes=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [x,y]=points[i],[u,v]=points[j];if((y>q[1])!==(v>q[1])&&q[0]<(u-x)*(q[1]-y)/(v-y)+x)yes=!yes}return yes};done(target==='node'?[...a.nodePositions].filter(([,v])=>inside(screen(v))).map(([id])=>id):a.elements.filter(e=>inside(screen(a.nodePositions.get(e.nodeId1).clone().lerp(a.nodePositions.get(e.nodeId2),.5)))).map(e=>e.id));return}
  if (a.tool === 'cross-select') {
    setCrossLine(null);
    if (Math.hypot(p[0]-from[0],p[1]-from[1]) < 3) return;
    const hits = a.elements.filter(element => {
      const first = screen(a.nodePositions.get(element.nodeId1));
      const last = screen(a.nodePositions.get(element.nodeId2));
      return crossesSegment(from,p,first,last);
    });
    done(hits.map(element => element.id));
    return;
  }
  if(boxMode()) {const inside=q=>q[2]>=-1&&q[2]<=1&&q[0]>=Math.min(from[0],p[0])&&q[0]<=Math.max(from[0],p[0])&&q[1]>=Math.min(from[1],p[1])&&q[1]<=Math.max(from[1],p[1]);done(target==='node'?[...a.nodePositions].filter(([,v])=>inside(screen(v))).map(([id])=>id):a.elements.filter(e=>inside(screen(a.nodePositions.get(e.nodeId1).clone().lerp(a.nodePositions.get(e.nodeId2),.5)))).map(e=>e.id));return}
  if((a.tool!=='select' && a.tool!=='point-deselect')||Math.hypot(p[0]-from[0],p[1]-from[1])>4)return;
  if(target==='node'){const close=[...a.nodePositions].map(([id,v])=>{const q=screen(v);return [id,Math.hypot(q[0]-p[0],q[1]-p[1]),q[2]]}).filter(x=>x[1]<10&&x[2]>=-1&&x[2]<=1).sort((x,y)=>x[1]-y[1]);if(close.length)done([close[0][0]]);return}
  const ray=new THREE.Raycaster();ray.params.Line.threshold=a.radius*.005;ray.setFromCamera(new THREE.Vector2(p[0]/el.clientWidth*2-1,1-p[1]/el.clientHeight*2),camera);const hit=ray.intersectObjects(group.children).find(h=>h.object.userData.ids);if(hit)done([hit.object.userData.ids[Math.floor(hit.index/2)]]);
  };
  const cancelOnPointerCancel=()=>cancelSelection(),cancelOnKey=e=>{if(e.key==='Escape'&&start!==null){e.preventDefault();cancelSelection()}};
  renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',cancelOnPointerCancel);window.addEventListener('keydown',cancelOnKey);resize();
  return()=>{window.removeEventListener('keydown',cancelOnKey);renderer.domElement.removeEventListener('pointercancel',cancelOnPointerCancel);ro.disconnect();controls.dispose();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose();el.replaceChildren();rt.current=null};
 },[]);
 useEffect(()=>{rt.current?.cancelSelection?.()},[selectionTarget]);
 useEffect(()=>{
  const a=rt.current;if(!a)return;while(a.group.children.length){const o=a.group.children[0];o.traverse(c=>{c.geometry?.dispose();c.material?.dispose()});a.group.remove(o)}
  const el=host.current;
  const data=visibleProject(model,hiddenIds,caseId),positions=new Map(model.nodes.map(n=>[n.id,new THREE.Vector3(n.x,n.y,n.z)]));a.nodePositions=new Map(data.nodes.map(n=>[n.id,positions.get(n.id)]));a.elements=data.elements;
  const bounds=new THREE.Box3().setFromPoints([...positions.values()]);a.size=bounds.getSize(new THREE.Vector3());a.center=bounds.getCenter(new THREE.Vector3());a.radius=Math.max(a.size.length()/2,1);
  const selected=new Set(selectedIds),nodeSelected=new Set(nodeIds);
  a.selNodes=nodeSelected;a.selEls=selected;a.labelNodes=[...a.nodePositions].map(([id,pos])=>({id,pos}));a.labelEls=data.elements.map(e=>({id:e.id,pos:positions.get(e.nodeId1).clone().lerp(positions.get(e.nodeId2),.5)}));
  const vals=resultType?elementValues(data.elements,resultType):null,colors=[],points=[[],[]],ids=[[],[]];
  for(const e of data.elements){const i=selected.has(e.id)?1:0;points[i].push(...positions.get(e.nodeId1).toArray(),...positions.get(e.nodeId2).toArray());ids[i].push(e.id);if(vals&&i===0){const c=new THREE.Color(colorAt(valueToT(vals.get(e.id),resultType),{bands:9})).toArray();colors.push(...c,...c)}}
  if(vals&&resultStyle==='fill'){
   const {min,max}=resultRange(resultType),maxAbs=Math.max(Math.abs(min),Math.abs(max))||1,pos=[],col=[];
   for(const e of data.elements){const p1=positions.get(e.nodeId1),p2=positions.get(e.nodeId2),dir=p2.clone().sub(p1).normalize();let n=new THREE.Vector3(-dir.z,0,dir.x);if(n.length()<1e-6)n=new THREE.Vector3(0,0,1);n.normalize();
    const val=vals.get(e.id),off=n.multiplyScalar(val/maxAbs*a.radius*.06),q1=p1.clone().add(off),q2=p2.clone().add(off),c=new THREE.Color(colorAt(valueToT(val,resultType),{bands:9})).toArray();
    for(const q of [p1,p2,q2,p1,q2,q1]){pos.push(...q.toArray());col.push(...c)}}
   const mesh=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3)).setAttribute('color',new THREE.Float32BufferAttribute(col,3)),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.85,depthTest:false}));mesh.renderOrder=-1;a.group.add(mesh)}
  for(let i=0;i<2;i++){const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(points[i],3));const colored=vals&&i===0;if(colored)geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));const line=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial(colored?{vertexColors:true,transparent:true,opacity,depthTest:false}:{color:i?'#e69a24':(display.lineColor||'#4b779b'),transparent:true,opacity,depthTest:false}));line.userData.ids=ids[i];a.group.add(line);
   if((display.lineWidth||1)>1&&points[i].length){const g=new LineSegmentsGeometry().setPositions(points[i]);if(colored)g.setColors(colors);const m=new LineMaterial({color:colored?0xffffff:i?'#e69a24':(display.lineColor||'#4b779b'),vertexColors:!!colored,linewidth:display.lineWidth,transparent:true,opacity,depthTest:false});m.resolution.set(el.clientWidth,el.clientHeight);a.group.add(new LineSegments2(g,m))}
  }
  const dots=(points,color,size)=>{if(!points.length)return;const o=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(points,3)),new THREE.PointsMaterial({color,size,sizeAttenuation:false,depthTest:false}));a.group.add(o)};
  if(display.nodes)dots(data.nodes.filter(n=>!nodeSelected.has(n.id)).flatMap(n=>[n.x,n.y,n.z]),display.nodeColor||'#7392ad',display.nodeSize||3);
  dots(data.nodes.filter(n=>nodeSelected.has(n.id)).flatMap(n=>[n.x,n.y,n.z]),'#e69a24',7);
  const scale=a.radius*.012;let supportCount=0;
  if(display.supports)for(const n of data.nodes.filter(n=>n.defineSupport&&Object.entries(n.defineSupport).some(([k,v])=>k!=='boundaryGroupId'&&v===true))){const p=positions.get(n.id),s=scale*.35;const pos=[p.x-s,p.y,p.z,p.x,p.y,p.z+s,p.x,p.y,p.z+s,p.x+s,p.y,p.z,p.x+s,p.y,p.z,p.x,p.y,p.z-s,p.x,p.y,p.z-s,p.x-s,p.y,p.z];a.group.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3)),new THREE.LineBasicMaterial({color:'#279776'})));supportCount++}
  let arrows=0,beamMarks=0;
  if(display.loads){for(const l of data.nodalLoads){const dir=new THREE.Vector3(l.fx||0,l.fy||0,l.fz||0);if(!dir.length())continue;dir.normalize();a.group.add(new THREE.ArrowHelper(dir,positions.get(l.nodeId).clone().addScaledVector(dir,-scale*2),scale*2,0xd47749,scale*.5,scale*.25));arrows++}const elements=new Map(data.elements.map(e=>[e.id,e]));const marks=new Map();for(const l of data.beamLoads){const e=elements.get(l.elementId),p=positions.get(e.nodeId1).clone().lerp(positions.get(e.nodeId2),.5);marks.set(e.id,p)}beamMarks=marks.size;dots([...marks.values()].flatMap(p=>p.toArray()),'#d47749',5)}
  a.origin=null;
  if(display.origin){const s=a.radius*.035,o=new THREE.Vector3(0,0,0);dots([0,0,0],'#5b6b7d',5);
   const lineColors=AXIS_COLORS.flatMap(c=>{const k=new THREE.Color(c).toArray();return [...k,...k]});
   a.group.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,s,0,0,0,0,0,0,s,0,0,0,0,0,0,s],3)).setAttribute('color',new THREE.Float32BufferAttribute(lineColors,3)),new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.9,depthTest:false})));
   a.origin={pos:o,tips:[new THREE.Vector3(s,0,0),new THREE.Vector3(0,s,0),new THREE.Vector3(0,0,s)]};el.dataset.origin='1'}else delete el.dataset.origin;
  setStats({elements:data.elements.length,nodes:data.nodes.length,arrows,beamMarks,supportCount});a.render();if(!a.initialized){a.fit('front');a.initialized=true}
 },[model,selectedIds,nodeIds,hiddenIds,display,opacity,caseId,grid,resultType,resultStyle]);
 const issues=referenceIssues(model);
 return <>{display.corner!==false&&<svg ref={e=>{cornerEls.current.svg=e}} className="corner-indicator" viewBox="0 0 72 72" role="img" aria-label="角落方向指示（随视角变化，不是模型原点）"><circle cx={CORNER.c} cy={CORNER.c} r="2" fill="#78899c"/>{AXES.map((_,i)=><g key={i} stroke={AXIS_COLORS[i]} fill={AXIS_COLORS[i]}><line ref={e=>{cornerEls.current['line'+i]=e}} x1={CORNER.c} y1={CORNER.c} x2={CORNER.c} y2={CORNER.c} strokeWidth="1.5" strokeLinecap="round"/><polygon ref={e=>{cornerEls.current['head'+i]=e}} points="" stroke="none"/><text ref={e=>{cornerEls.current['text'+i]=e}} x={CORNER.c} y={CORNER.c} stroke="none" textAnchor="middle" dominantBaseline="central">{AXIS_NAMES[i]}</text></g>)}</svg>}<div className="real-canvas" ref={host} aria-label="当前工程线模型" data-visible-elements={stats.elements} data-visible-nodes={stats.nodes} data-beam-marks={stats.beamMarks} data-nodal-arrows={stats.arrows} data-supports={stats.supportCount} data-unmatched-loads={issues.beam+issues.node} data-result-style={resultStyle} data-result-type={resultType}/>{crossLine && (
    <svg className="polygon-selection-overlay" aria-hidden="true">
      <line x1={crossLine[0][0]} y1={crossLine[0][1]} x2={crossLine[1][0]} y2={crossLine[1][1]}
        stroke="#c5464a" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )}{polygon.length>0&&<svg className="polygon-selection-overlay"><polygon points={polygon.map(p=>p.join(',')).join(' ')}/></svg>}{box&&<div className="project-selection-box" style={{left:box.x,top:box.y,width:box.w,height:box.h}}/>}<div ref={hint} className="label-density-hint" role="status">高密度：仅显示选中对象编号，放大后显示更多</div></>;
});
