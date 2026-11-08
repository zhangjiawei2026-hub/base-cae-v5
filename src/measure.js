export function measureNodes(model,a,b){
 const na=Number(a),nb=Number(b);
 if(!Number.isSafeInteger(na)||!Number.isSafeInteger(nb))return {ok:false,error:'节点编号需为整数'};
 const A=model.nodes.find(n=>n.id===na);if(!A)return {ok:false,error:`节点 ${na} 不在当前工程中`};
 const B=model.nodes.find(n=>n.id===nb);if(!B)return {ok:false,error:`节点 ${nb} 不在当前工程中`};
 if(na===nb)return {ok:false,error:'请选择两个不同的节点'};
 const dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z;
 return {ok:true,a:{id:A.id,x:A.x,y:A.y,z:A.z},b:{id:B.id,x:B.x,y:B.y,z:B.z},dx,dy,dz,distance:Math.hypot(dx,dy,dz)};
}
export const fmt6=v=>Number.isFinite(v)?String(+v.toFixed(6)):'—';
