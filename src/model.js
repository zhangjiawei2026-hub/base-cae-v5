export const DEFAULT_SECTION={width:12,height:2.8,top:0.28,bottom:0.25,web:0.4,material:'C50'};
export function validateSection(s){
 for(const k of ['width','height','top','bottom','web'])if(!Number.isFinite(s[k])||s[k]<=0)return '尺寸必须为大于 0 的数值。';
 if(s.width>30||s.height>12)return '示例支持顶板宽度 ≤ 30 m、梁高 ≤ 12 m。';
 if(s.top+s.bottom>=s.height)return '顶板与底板厚度之和必须小于梁高。';
 if(s.web*2>=s.width*.65)return '腹板厚度过大，截面内部需要保留空腔。';
 return '';
}
export function sampleValue(t,type,load){const factor=load==='组合 01'?1.4:load==='温度作用'?0.65:1;const wave=Math.sin(t*Math.PI*3);return +(factor*(type==='位移'?-Math.abs(wave)*18.6:type==='应力'?wave*8.4:type==='应变'?wave*245:wave*1623.8)).toFixed(2);}
export function resultUnit(type){return type==='位移'?'mm':type==='应力'?'MPa':type==='应变'?'με':'kN·m';}
export function filterTree(nodes,query){if(!query.trim())return nodes;return nodes.flatMap(n=>{const children=n.children?filterTree(n.children,query):undefined;return String(n.title).toLowerCase().includes(query.toLowerCase())?[n]:children?.length?[{...n,children}]:[];});}
export function snapshot(state){return {section:{...state.section},load:state.load,selected:state.selected};}

export function resultColor(value,type){const divisor=type==='位移'?60:type==='应力'?45:type==='应变'?900:9000;const hue=((.62-value/divisor)*360%360+360)%360;return `hsl(${hue},66%,55%)`;}
export function resultLegend(type,load){const values=Array.from({length:100},(_,i)=>sampleValue(i/99,type,load));const min=Math.min(...values),max=Math.max(...values);return Array.from({length:9},(_,i)=>max+(min-max)*i/8);}
