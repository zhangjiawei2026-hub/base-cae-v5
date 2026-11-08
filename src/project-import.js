const MAX=300000;
const isId=v=>Number.isSafeInteger(v)&&v>=0;
export function parseBridgeText(text,fileName='导入工程.bridge'){
 let data;try{data=JSON.parse(text)}catch{throw Error('文件不是有效的 JSON，.bridge 工程无法读取')}
 const model=data&&typeof data==='object'&&data.model&&typeof data.model==='object'?data.model:data;
 if(!model||!Array.isArray(model.nodes)||!Array.isArray(model.elements))throw Error('缺少 nodes / elements 列表，不是已识别的 Base CAE 工程结构');
 if(!model.nodes.length)throw Error('工程没有节点，无法在画布中显示');
 if(model.nodes.length>MAX||model.elements.length>MAX)throw Error('工程规模超出本原型的读取上限');
 const ids=new Set();
 for(const n of model.nodes){if(!n||!isId(n.id)||![n.x,n.y,n.z].every(Number.isFinite))throw Error('节点需要有效的 id 与有限数值 x / y / z');if(ids.has(n.id))throw Error(`节点 ID ${n.id} 重复`);ids.add(n.id)}
 const eids=new Set();
 for(const e of model.elements){if(!e||!isId(e.id)||!isId(e.nodeId1)||!isId(e.nodeId2))throw Error('单元需要有效的 id、nodeId1、nodeId2');if(eids.has(e.id))throw Error(`单元 ID ${e.id} 重复`);eids.add(e.id)}
 return {name:String(fileName),version:data.version??null,model,imported:true};
}
