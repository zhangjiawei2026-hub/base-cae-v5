const n=(key,label,value,unit='',min)=>({key,label,value,type:'number',unit,min});
const t=(key,label,value='')=>({key,label,value,type:'text'});
const s=(key,label,options,value=options[0])=>({key,label,value,type:'select',options});
const b=(key,label,value=false)=>({key,label,value,type:'boolean'});
const xyz=[n('x','X',0,'m'),n('y','Y',0,'m'),n('z','Z',3,'m')];
const objects=t('objects','作用对象','单元 21–40');
const loadcase=s('case','荷载工况',['恒载','活载','温度作用']);
const direction=s('direction','方向',['全局 Z','全局 X','全局 Y','局部 x','局部 y','局部 z']);
export const SCHEMAS={
 unstressed:[objects,n('length','无应力长度',1,'源长度单位',0)],
 mass:[t('objects','作用节点','1'),n('mass','集中质量',1,'t',0)],
 structure:[s('dimension','模型维度',['空间结构','平面结构']),s('system','结构形式',['梁格体系','框架体系','桁架体系']),s('units','单位体系',['kN · m'])],
 suspension:[n('span','主跨长度',300,'m',1),n('sag','主缆垂度',30,'m',.1),n('tower','塔高',60,'m',1),n('spacing','吊杆间距',10,'m',.1)],
 launching:[n('segments','梁段数量',8,'',1),n('length','梁段长度',16,'m',.1),n('step','顶推步长',4,'m',.1),n('nose','导梁长度',24,'m',.1)],
 node:[n('id','节点编号',102,'',1),...xyz],
 point:[n('id','点编号',1,'',1),...xyz],
 translate:[objects,n('dx','ΔX',1,'m'),n('dy','ΔY',0,'m'),n('dz','ΔZ',0,'m'),s('operation','操作方式',['移动','复制'])],
 remove:[objects,s('related','关联对象',['保留其他对象','同时标记关联对象'])],
 element:[s('function','功能',['创建单元','连接节点']),b('numbering','指定起始编号'),{...n('nodeStart','节点起始编号',1,'',1),enabledBy:'numbering'},{...n('id','单元编号',101,'',1),enabledBy:'numbering'},s('type','单元类型',['梁单元','杆单元','间隙杆单元','滑轮单元','索单元']),n('start','起始节点',1,'',1),n('end','终止节点',2,'',1),b('applyMaterial','应用材料',true),{...s('material','材料',['待选择']),enabledBy:'applyMaterial'},b('applySection','应用截面',true),{...s('section','截面',['箱梁 01']),enabledBy:'applySection'},b('intersectNodes','相交节点',true),b('intersectElements','相交单元',true),b('orthogonal','正交连接'),b('intersection','交点生成节点')],
 renumber:[s('object','对象类型',['节点','单元']),n('start','起始编号',1,'',1),n('increment','编号增量',1,'',1),s('order','排列方向',['X → Y → Z','Y → X → Z','Z → X → Y'])],
 material:[s('type','材料类别',['混凝土','钢材','自定义']),n('elastic','弹性模量',34500,'MPa',1),n('poisson','泊松比',.2,'',0),n('density','质量密度',2500,'kg/m³',1)],
 concrete:[s('grade','材料牌号',['C40','C50','C60']),n('elastic','弹性模量',34500,'MPa',1),n('poisson','泊松比',.2,'',0)],
 steel:[s('grade','材料牌号',['Q235','Q355','自定义']),n('elastic','弹性模量',206000,'MPa',1),n('poisson','泊松比',.3,'',0)],
 timeMaterial:[s('material','关联材料',['C50 混凝土','C40 混凝土']),n('age','加载龄期',28,'d',1),n('humidity','相对湿度',70,'%',0),n('thickness','理论厚度',.4,'m',.001)],
 plastic:[s('model','本构模型',['双线性示意','多线性示意']),n('yield','屈服应力',355,'MPa',1),n('tangent','切线模量',2060,'MPa',0)],
 section:[s('section','截面形式',['单箱单室箱梁','工字形','矩形']),n('width','顶板宽度',12,'m',.1),n('height','梁高',2.8,'m',.1)],
 pulley:[n('count','滑轮数量',2,'',1),n('radius','滑轮半径',.3,'m',.01),n('ratio','传动比',1,'',.01)],
 curve:[s('axis','弯曲方向',['局部 y','局部 z']),n('axial','轴力',0,'kN'),n('points','曲线取样数',20,'',2)],
 nonlinear:[n('iterations','最大迭代次数',50,'',1),n('tolerance','收敛容差',.001,'',.000001),s('strategy','增量策略',['自动增量','固定增量'])],
 hinge:[objects,s('type','铰类型',['弯矩铰','轴力铰','组合铰']),s('position','作用位置',['I 端','J 端','两端'])],
 loadcase:[s('type','工况类型',['恒载','活载','温度','施工','体外力']),t('note','工况说明','')],
 gravity:[loadcase,s('group','荷载组',['默认荷载组','恒载组','活载组']),n('gx','X 向系数',0),n('gy','Y 向系数',0),n('gz','Z 向系数',-1)],
 externalCase:[loadcase],
 bodyForce:[objects,loadcase,s('group','荷载组',['默认荷载组','恒载组','活载组']),direction,t('value','力参数（待原始参考核对）','待核对')],
 nodeLoad:[t('objects','作用节点','节点 1'),loadcase,n('fx','Fx',0,'kN'),n('fy','Fy',0,'kN'),n('fz','Fz',-30,'kN'),n('mz','Mz',0,'kN·m')],
 displacementLoad:[t('objects','作用节点','节点 1'),loadcase,direction,n('value','指定位移',0,'mm')],
 beamLoad:[objects,loadcase,s('group','荷载组',['默认荷载组','恒载组','活载组']),s('loadType','荷载类型',['均布荷载','梯形荷载','集中荷载']),direction,b('eccentric','偏心'),b('projected','投影'),s('positionMode','距离方式',['相对距离','绝对距离']),n('value','均布荷载',-30,'源力/长度'),...[1,2,3,4].flatMap((i)=>[n('x'+i,'X'+i,i===1?0:1),n('w'+i,'W'+i,-30,'源荷载单位')])],
 temperature:[objects,loadcase,s('group','荷载组',['默认荷载组','恒载组','活载组']),n('initial','初始温度',20,'°C'),n('change','温度变化',15,'°C')],
 gradient:[objects,n('top','顶板温差',20,'°C'),n('bottom','底板温差',0,'°C'),s('interpolation','层间插值',['线性','分段线性'])],
 prestress:[objects,n('force','预应力',1200,'kN',0),n('eccentricity','偏心距',.5,'m'),s('end','张拉端',['I 端','J 端','两端'])],
 tendon:[n('span','钢束长度',100,'m',1),n('sag','跨中下弯',1.2,'m',0),n('offset','横向偏置',0,'m'),n('count','钢束数量',4,'',1),n('force','张拉力',1200,'kN',0)],
 isotherm:[n('width','截面宽度',12,'m',.1),n('height','截面高度',2.8,'m',.1),n('top','上缘温度',35,'°C'),n('bottom','下缘温度',20,'°C'),n('bands','分层数量',6,'',2)],
 influence:[t('lane','车道名称','车道 01'),n('step','计算步长',1,'m',.01),s('output','响应量',['弯矩','剪力','竖向位移'])],
 movingLoad:[t('lane','车道名称','车道 01'),t('vehicle','车辆名称','车辆 01'),n('factor','加载系数',1,'',0),s('direction','行驶方向',['正向','反向','双向'])],
 lane:[n('start','起点 X',-50,'m'),n('end','终点 X',50,'m'),n('offset','横向偏置',0,'m'),n('width','车道宽度',3.5,'m',.1)],
 vehicle:[n('axles','轴数',3,'',2),n('spacing','轴间距',4,'m',.1),n('weight','单轴荷载',100,'kN',1)],
 support:[t('objects','支座节点','节点 3、35、67、99'),s('type','支座形式',['固定支座','纵向滑动','横向滑动','自由滑动']),s('system','坐标系',['全局坐标系','局部坐标系'])],
 spring:[t('objects','连接节点','节点 1、2'),n('kx','Kx',100000,'kN/m',0),n('ky','Ky',100000,'kN/m',0),n('kz','Kz',100000,'kN/m',0)],
 rigid:[t('boundaryGroup','边界组','默认边界组'),s('constraint','约束方式',['自定义','刚性','XY 平面','YZ 平面','XZ 平面']),b('releaseSlaves','释放从节点'),n('master','主节点',1,'',1),t('slaves','从节点','2, 3, 4'),...['DX','DY','DZ','RX','RY','RZ'].map(k=>b(k,k,true)),...['DX','DZ','RY'].map(k=>b('consistent'+k,k+' 绝对坐标一致')),b('copy','复制连接'),{...s('copyAxis','复制轴',['X','Y','Z']),enabledBy:'copy'},{...n('copyDistance','复制距离',1,'源长度单位'),enabledBy:'copy'}],
 analysis:[s('type','分析类型',['线性静力','施工阶段','模态']),n('threads','并行线程',4,'',1),n('tolerance','收敛容差',.001,'',.000001)],
 construction:[n('stage','阶段编号',1,'',1),n('duration','持续时间',28,'d',0),t('active','激活对象','梁段 01'),t('inactive','钝化对象','')],
 combination:[n('dead','恒载系数',1),n('live','活载系数',1),n('temperature','温度系数',0),s('method','组合方式',['线性叠加','包络'])],
 superpose:[s('first','第一工况',['恒载','活载']),n('factor1','第一工况系数',1),s('second','第二工况',['活载','温度作用']),n('factor2','第二工况系数',1)],
 importResult:[s('format','文件格式',['CSV']),s('quantity','结果分量',['位移','应力','应变','内力'])],
 importGeometry:[s('format','文件格式',['DXF','JSON','CSV']),s('units','长度单位',['m','mm'])],
 composite:[t('first','第一材料','C50 混凝土'),t('second','第二材料','Q355 钢材'),n('ratio','模量比',6,'',.1)],
 line:[n('startX','起点 X',-6,'m'),n('startY','起点 Y',0,'m'),n('endX','终点 X',6,'m'),n('endY','终点 Y',0,'m')],
 sectionCalculation:[n('width','截面宽度',12,'m',.1),n('height','截面高度',2.8,'m',.1),s('scope','计算范围',['当前截面','组合截面'])],
 stressSummary:[s('component','应力分量',['正应力','剪应力']),s('scope','汇总范围',['所有应力点','当前选中点'])],
 copy:[objects,n('count','复制数量',1,'',1),n('dx','X 向间距',1,'m')],
 array:[n('count','阵列数量',4,'',1),n('spacing','阵列间距',2,'m',.01),s('axis','阵列方向',['全局 X','全局 Y','全局 Z'])],
 offset:[n('distance','偏置距离',.5,'m'),s('side','偏置方向',['正向','反向'])],
 mirror:[s('plane','镜像平面',['XZ 平面','YZ 平面','XY 平面']),s('keep','保留源对象',['是','否'])],
 selection:[n('first','起始编号',21,'',1),n('last','结束编号',40,'',1)],
 assignment:[objects,s('section','指派截面',['箱梁 01']),s('replace','覆盖已有属性',['是','否'])],
 orientation:[objects,n('angle','梁方向旋转角',0,'°'),s('axis','参考方向',['全局 Z','全局 Y'])],
 instance:[t('part','部件名称','连续梁桥'),s('type','实例类型',['关联实例','独立实例'])],
 rotation:[objects,n('angle','旋转角',0,'°'),s('axis','旋转轴',['全局 Z','全局 X','全局 Y'])],
 coordinate:[...xyz,n('angle','Z 轴转角',0,'°')],
 analysisStep:[s('type','分析步类型',['静力','模态','热传导']),n('duration','步时长',1,'s',.001),n('increments','增量数',10,'',1)],
 contact:[t('master','主表面','表面 01'),t('slave','从表面','表面 02'),s('behavior','接触形式',['面–面接触','绑定接触'])],
 contactProperty:[s('normal','法向行为',['硬接触','线性惩罚']),n('friction','摩擦系数',.3,'',0)],
 predefined:[objects,s('type','场类型',['温度','初始应力','初始速度']),n('value','初始值',20)],
 mesh:[objects,n('size','目标网格尺寸',1,'m',.01),s('method','划分方式',['结构化','自由划分'])],
 elementType:[objects,s('family','单元族',['梁','杆','壳','实体']),s('order','单元阶次',['线性','二次'])],
 job:[t('model','模型','连续梁桥'),s('analysis','分析类型',['线性静力','施工阶段']),n('threads','线程数',4,'',1)],
 animation:[n('frames','帧数',30,'',2),n('speed','播放速度',1,'倍',.1)],
 xy:[s('quantity','结果分量',['位移','内力','应力']),s('axis','横轴',['单元编号','时间','路径距离']),n('first','起始单元',1,'',1),n('last','结束单元',100,'',1)],
 measure:[n('first','起点节点',1,'',1),n('last','终点节点',101,'',1)],
};
const LOAD_PROFILES=['beamLoad','bodyForce','nodeLoad','displacementLoad','temperature','gravity'];
const LOAD_ORDER=['case','group','objects'];
const baseSchema=command=>SCHEMAS[command.profile]||[t('objects','作用对象','当前选择'),t('note','备注','')];
function applyContext(fields,ctx,profile){
 const cases=ctx.cases||[],groups=ctx.groups||[];
 const mapped=fields.map(f=>{
  if(f.type==='select'&&['material','section'].includes(f.key)&&ctx[f.key+'s'])return {...f,options:ctx[f.key+'s'],value:ctx[f.key+'s'][0]??''};
  if(f.key==='boundaryGroup'&&Array.isArray(ctx.boundaryGroups))return {...f,type:'select',options:ctx.boundaryGroups,value:ctx.boundaryGroups[0]??''};
  if(f.type==='select'&&f.key==='case')return {...f,options:cases,value:cases[0]??''};
  if(f.type==='select'&&f.key==='group')return {...f,options:groups,value:groups[0]??''};
  if(f.type==='text'&&f.key==='objects')return {...f,value:(f.label.includes('节点')?ctx.nodesText:ctx.objects)??''};
  return f;
 });
 if(!LOAD_PROFILES.includes(profile))return mapped;
 const rank=f=>{const i=LOAD_ORDER.indexOf(f.key);return i<0?LOAD_ORDER.length:i};
 return mapped.map((f,i)=>[f,i]).sort((a,b)=>rank(a[0])-rank(b[0])||a[1]-b[1]).map(x=>x[0]);
}
export function schemaFor(command,ctx){const base=baseSchema(command).map(f=>command.profile==='renumber'&&f.key==='object'?{...f,value:command.id==='m-renumber-element'?'单元':'节点',options:[command.id==='m-renumber-element'?'单元':'节点']}:f);return ctx?applyContext(base,ctx,command.profile):base;}
export function defaultsFor(command,ctx){return Object.fromEntries(schemaFor(command,ctx).map(f=>[f.key,f.value]));}
export function validateValues(command,values,ctx){
 for(const f of schemaFor(command,ctx)){
  if(f.enabledBy&&!values[f.enabledBy])continue;
  if(command.profile==='rigid'&&f.key==='master'&&values.releaseSlaves)continue;
  if(command.profile==='beamLoad'&&['x1','w1','x2','w2','x3','w3','x4','w4'].includes(f.key)){
   const type=values.loadType||'均布荷载';
   const active=type==='集中荷载'?['x1','w1']:type==='均布荷载'?['x1','w1','x2','w2']:['x1','w1','x2','w2','x3','w3','x4','w4'];
   if(!active.includes(f.key))continue;
  }
  const v=values[f.key];if(f.type==='number'&&(!Number.isFinite(v)||(f.min!==undefined&&v<f.min)))return `${f.label}需为${f.min!==undefined?`不小于 ${f.min} 的`:''}有效数值`;
  if(f.type==='text'&&!['note','inactive'].includes(f.key)&&!String(v||'').trim())return `请填写${f.label}`;
  if(ctx&&f.type==='select'&&['case','group'].includes(f.key)){
   if(!f.options.length)return `当前工程没有可用的${f.label}，无法保存`;
   if(!f.options.includes(v))return `请选择${f.label}`;
  }
 }
 if(['selection','xy','measure'].includes(command.profile)&&(values.first>values.last||values.first<1||values.last>(command.profile==='measure'?101:100)))return `编号范围需在 1–${command.profile==='measure'?101:100} 内，起点不能大于终点`;
 if(command.profile==='element'){
  const pair=values.connection===undefined?null:parseNodePair(values.connection);
  if(values.connection!==undefined&&!pair)return '请输入两个有效节点编号，例如 1, 2';
  const start=pair?.[0]??values.start,end=pair?.[1]??values.end;
  if(!Number.isSafeInteger(start)||start<1||!Number.isSafeInteger(end)||end<1)return '起始和终止节点编号需为正整数';
  if(start===end)return '单元的起始和终止节点不能相同';
  if(values.numbering&&(!Number.isSafeInteger(values.nodeStart)||values.nodeStart<1||!Number.isSafeInteger(values.id)||values.id<1))return '起始节点号和单元号需为正整数';
 }
 if(command.profile==='beamLoad'){
  const type=values.loadType||'均布荷载';
  const positions=type==='集中荷载'?[1]:type==='均布荷载'?[1,2]:[1,2,3,4];
  if(values.positionMode==='相对距离'&&positions.some(i=>values['x'+i]<0||values['x'+i]>1))return '相对距离 X 值需在 0–1 之间';
  if(positions.some((i,j)=>j>0&&values['x'+i]<values['x'+positions[j-1]]))return '荷载位置 X 值需按顺序递增';
 }
 if(command.profile==='rigid'&&!values.releaseSlaves&&(!Number.isSafeInteger(values.master)||values.master<1))return '主节点号需为正整数';
 if(command.profile==='rigid'&&ctx&&!(ctx.boundaryGroups||[]).length)return '当前工程没有可用的边界组，无法保存';
 if(command.profile==='rigid'&&ctx?.boundaryGroups?.length&&!ctx.boundaryGroups.includes(values.boundaryGroup))return '请选择边界组';
 if(command.profile==='rigid'&&!['DX','DY','DZ','RX','RY','RZ'].some(k=>values[k]))return '请至少选择一个约束自由度';
 if(command.profile==='lane'&&values.start>=values.end)return '车道终点应大于起点';
 return '';
}
export function parseNodePair(value){
 const match=String(value??'').trim().match(/^(\d+)(?:\s*[,，]\s*|\s+)(\d+)$/);
 if(!match)return null;
 const pair=[Number(match[1]),Number(match[2])];
 return pair.every(n=>Number.isSafeInteger(n)&&n>0)?pair:null;
}

export function mergeSelectedGravityRow(rows,selectedKey,name,values){
 if(!selectedKey)return rows;
 return rows.map(row=>row.id===selectedKey?{...row,name:name.trim()||row.name,values:{...values}}:row);
}
