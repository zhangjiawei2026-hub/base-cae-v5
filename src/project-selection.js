export function validProjectSelection(text,ids){
 if(!text.trim())return [];
 const found=new Set();
 for(const part of text.replaceAll('，',',').split(',')){
  const m=part.trim().match(/^(\d+)(?:\s*(?:to|[-–])\s*(\d+))?$/i);
  if(!m)throw Error('格式示例：1to20,25');
  const a=Number(m[1]),b=Number(m[2]||m[1]);if(a<1||a>b||!Number.isSafeInteger(b))throw Error('编号需为正整数，起点不得大于终点');
  ids.forEach(id=>{if(id>=a&&id<=b)found.add(id)});
 }
 if(!found.size)throw Error('工程中没有匹配的编号');return [...found].sort((a,b)=>a-b);
}
