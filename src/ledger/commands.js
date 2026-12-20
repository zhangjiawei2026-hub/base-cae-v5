import sourceCatalog from './catalog.json';
const excluded = /几何|部件实例|相互作用|作业/;
const catalog=sourceCatalog.filter(c=>!excluded.test(c.label) && !['g-15','g-18','g-20','g-5','g-6','m-plastic','m-body-force'].includes(c.id) && c.group!=='塑性材料');
export const COMMANDS=catalog;
export const byId=Object.fromEntries(catalog.map(c=>[c.id,c]));
const item=id=>{const c=byId[id];return c?[c.icon,c.label,`ledger:${c.id}`]:null};
const ids=(...v)=>v.map(item).filter(Boolean);
const menu=(icon,label,children)=>[icon,label,'',children];
export function ribbonFor(tab){
 if(tab==='项目')return [['文件',ids('g-72','g-73','g-74','g-75')],['数据交换',ids('g-76','g-77')]];
 if(tab==='视图')return [
  ['显示',[menu('eye','显示',[['displaySettings','显示设置','display-settings'],['eye','显示选项','display-options']]),menu('hiddenLine','消隐',[['hiddenLine','消隐','solid'],['outline','显示线框（轮廓线）','wireframe']])]],
  ['选择与激活',[menu('select','选择',[['select','点选单元','select-element'],['node','点选节点','node-selection'],['boxSelect','框选','range-select'],['select','多边形选','polygon-select'],['property','按属性选择','select-property'],['axes','按位置选择','select-position'],...ids('m-clear-selection','m-previous-selection')]),menu('activate','激活',[['activate','激活','isolate-selection'],['deactivate','钝化','hide-selection'],['activateAll','全部激活','show-all'],['invert','反向激活','inverse-activation']])]],
  ['视图工具',[menu('cube','视点',ids('g-189','g-190','g-194')),...ids('g-70','g-71')]],
  ['面板',[['layout','项目菜单','left'],['info','信息区','info']]]
 ];
 if(tab==='节点/单元')return [['节点',ids('m-create-node','m-move-node','m-delete-node','m-renumber')],['单元',[...ids('m-create-element','m-move-element','m-delete-element','m-renumber-element'),['elementEdit','修改单元','ledger:g-34']]]];
 if(tab==='边界')return [['支承',ids('m-support')],['连接',ids('m-elastic-link','m-rigid-link')],['数据表',[menu('tableSupport','边界表格',[['tableSupport','支承数据表','boundary-table:supports'],['tableSpring','弹性连接数据表','boundary-table:elasticLinks'],['tableRigid','刚性连接数据表','boundary-table:rigidLinks']])]]];
 if(tab==='工具')return [['帮助',[['help','使用说明','help']]]];
 if(tab==='设计')return [['专用设计',[['section','截面设计','section-create'],['tendon','预应力设计','module:预应力'],['temperature','等温线设计','module:等温线']]]];
 const groups=[];
 for(const c of catalog.filter(c=>c.tab===tab&&c.id.startsWith('m-'))){let g=groups.find(x=>x[0]===c.group);if(!g){g=[c.group,[]];groups.push(g)}g[1].push(item(c.id))}
 if(tab==='属性')groups.push(['统一管理',[['library','属性管理器','material'],['section','截面设计','section-create']]]);
 if(tab==='分析')groups.push(['检查',[['check','模型检查','check']]]);
 if(tab==='结果')groups.push(['评审示例',[['chart','示例后处理','post-sample'],['eye','显示图例','legend'],['export','导出结果','export-result']]]);
 // Dropdowns express a command family, never an arbitrary item-count threshold.
 // Modeling assistants remain individually visible in one row.
 const dropdownFamilies={塑性材料:'塑性材料',预应力荷载:'预应力荷载',移动荷载:'移动荷载'};
 return groups.map(([name,items])=>dropdownFamilies[name]?[name,[menu(items[0][0],dropdownFamilies[name],items)]]:[name,items]);
}
export function searchCommands(text,tab){const q=text.trim().toLowerCase();return catalog.filter(c=>(!tab||c.tab===tab)&&(!q||`${c.label} ${c.tab} ${c.group} ${c.english||''}`.toLowerCase().includes(q)))}
export const SPECIAL_MODULES=['截面设计','预应力','等温线'];

