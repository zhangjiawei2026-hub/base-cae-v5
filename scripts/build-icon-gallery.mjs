#!/usr/bin/env node
// Generates the Base CAE icon library page from the same glyph source the prototype uses.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {GLYPHS,AI_MARK,CATEGORIES} from '../src/ledger/icons.js';
import {glyphSvgString,aiMarkSvgString,GLYPH_DEFS,LAYERS} from '../src/ledger/glyph-svg.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const outputs=path.resolve(root,'..');
const catalog=JSON.parse(fs.readFileSync(path.join(root,'src/ledger/catalog.json'),'utf8'));
const backup=path.join(outputs,'_backup-20260928-图标优化前/src');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// Labels: catalog commands first, then interface-only glyphs.
const EXTRA={
 activateAll:'全部激活',crossSelect:'交叉线选择',deselect:'点选取消',boxDeselect:'框选取消',
 spring:'弹簧',displaySettings:'显示设置',outline:'轮廓线',nodeId:'节点编号',elementId:'单元编号',springId:'弹簧编号',extremum:'极值',distP2P:'点到点距离',distP2L:'点到线距离',nodeMerge:'合并节点',tableSupport:'支承表格',tableSpring:'弹簧表格',tableRigid:'刚性连接表格',polygon:'多边形选择',info:'信息',help:'使用说明',warning:'警告',error:'错误',success:'成功',check:'模型检查',node:'节点',geometry:'几何',element:'梁单元',load:'荷载',edit:'编辑',thickness:'厚度',close:'关闭',search:'搜索',plus:'新增',minimize:'最小化',maximize:'最大化',chevronDown:'展开 / 下拉',chevronUp:'收起',chevronRight:'进入',chevronsLeft:'收起面板',panelLeft:'展开模型面板',send:'发送',user:'用户',delete:'删除',grid:'网格',layout:'模型面板',force:'内力图',zoomOut:'缩小',fit:'复位视角',cube:'三维模型',table:'全部命令',new:'新建项目',open:'打开项目',save:'保存项目',undo:'撤销',redo:'重做',run:'运行分析',chart:'分析结果',displacement:'位移结果',stress:'应力结果',strain:'应变结果',section:'截面',material:'材料',boundary:'支座约束',beamLoad:'梁单元荷载',temperature:'温度荷载',prestress:'预应力',library:'参数定义',property:'属性参数',copy:'复制',export:'导出'};
const uses={};
for(const c of catalog){(uses[c.icon]??=new Set()).add(c.label);}
const labelOf=k=>EXTRA[k]||[...(uses[k]||[])][0]||k;
const usesOf=k=>[...new Set([...(uses[k]||[])])].filter(x=>x!==labelOf(k));

const ORDER=['geo','sel','prop','bnd','load','ana','res','file','ok','warn','del','mute','ui'];
const keys=Object.keys(GLYPHS);
const layerNames={f:'浅色填充',gf:'云图渐变',d:'线稿',n:'虚线线稿',h:'虚线强调',a:'强调描边',s:'实心强调',b:'新增标记',r:'删除标记',g:'确认标记'};

// Class-based SVG so the page's own CSS drives duotone / mono / size.
const liveSvg=(k,extra='')=>{
 if(k==='ai')return aiMarkSvgString({className:extra});
 const g=GLYPHS[k];
 return `<svg viewBox="0 0 24 24" class="glyph gc-${g.c} ${extra}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LAYERS.filter(([l])=>g[l]).map(([l,cls])=>`<path class="${cls}" d="${g[l]}"/>`).join('')}</svg>`;
};
const layerSvg=(k,only)=>{const g=GLYPHS[k];return `<svg viewBox="0 0 24 24" class="glyph gc-${g.c}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LAYERS.filter(([l])=>g[l]&&only.includes(l)).map(([l,cls])=>`<path class="${cls}" d="${g[l]}"/>`).join('')}</svg>`;};
const gridBg=`<svg class="grid-bg" viewBox="0 0 24 24" aria-hidden="true">${Array.from({length:25},(_,i)=>`<path d="M${i} 0V24 M0 ${i}H24" class="${i%4===0?'gm':'gn'}"/>`).join('')}<rect x="2" y="2" width="20" height="20" class="gk"/></svg>`;

// Previous icon geometry, for the before/after strip.
let oldPaths={};
try{
 const {engineeringPaths}=await import(pathToFileURL(path.join(backup,'ledger/icons.js')).href);
 const src=fs.readFileSync(path.join(backup,'CommandIcon.jsx'),'utf8');
 const base=Object.fromEntries([...src.matchAll(/^\s*(\w+):'([^']+)'/gm)].map(m=>[m[1],m[2]]));
 oldPaths={...engineeringPaths,...base};
}catch{oldPaths={};}
const oldSvg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="#42526a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const COMPARE=[['截面','section','section'],['支座约束','boundary','boundary'],['梁单元荷载','beamLoad','beamLoad'],['温度荷载','temperature','temperature'],['应力结果','stress','stress'],['材料','material','material'],['创建节点','nodeAdd','nodeAdd'],['模型树 · 几何','check','geometry'],['车辆荷载','vehicle','vehicle'],['框选','boxSelect','boxSelect']].filter(([,o])=>oldPaths[o]);
let oldAi='';
try{oldAi='data:image/png;base64,'+fs.readFileSync(path.join(backup,'assets/ai-modeling-icon.png')).toString('base64');}catch{}
const oldAiBytes=oldAi?Math.round(fs.statSync(path.join(backup,'assets/ai-modeling-icon.png')).size/1024):0;
const newAiBytes=aiMarkSvgString({standalone:true}).length;

const EXAMPLES={geo:['nodeAdd','bridgeType','front'],sel:['select','boxSelect','invert'],prop:['section','material','steel'],bnd:['boundary','spring','rigid'],load:['beamLoad','temperature','vehicle'],ana:['job','stages'],res:['stress','displacement','force'],file:['open','save','export'],ok:['run','check','activate'],warn:['warning'],del:['delete','error'],mute:['deactivate'],ui:['search','undo','close']};
const count=c=>keys.filter(k=>GLYPHS[k].c===c).length;

const data=Object.fromEntries(['ai',...keys].map(k=>[k,{n:k==='ai'?'AI 建模助手':labelOf(k),u:k==='ai'?['顶部 AI 入口','AI 面板标题','欢迎卡片','对话头像']:usesOf(k),c:k==='ai'?'ai':GLYPHS[k].c,l:k==='ai'?['渐变描边','顶面填充','星芒']:LAYERS.filter(([l])=>GLYPHS[k][l]).map(([l])=>layerNames[l]),svg:k==='ai'?aiMarkSvgString({standalone:true}):glyphSvgString(k,{standalone:true,tone:'brand'}),accent:k==='ai'?aiMarkSvgString({standalone:true}):glyphSvgString(k,{standalone:true,tone:'accent'}),duo:k==='ai'?aiMarkSvgString({standalone:true}):glyphSvgString(k,{standalone:true})}]));
const catMeta={...CATEGORIES,ai:{label:'AI',color:'#2468C9'}};

const newIcons=new Set(['activateAll','crossSelect','deselect','boxDeselect']);
const tile=k=>{const d=data[k];return `<button type="button" class="tile" data-key="${k}" data-cat="${d.c}" data-new="${newIcons.has(k)}" data-q="${esc((k+' '+d.n+' '+d.u.join(' ')).toLowerCase())}" aria-label="${esc(d.n)}（${k}）">${newIcons.has(k)?'<span class="new-badge">新加入</span>':''}${liveSvg(k)}<span class="tile-name">${esc(d.n)}</span><code>${k}</code></button>`;};
const groups=[['ai',['ai']],...ORDER.map(c=>[c,keys.filter(k=>GLYPHS[k].c===c)])].filter(([,ks])=>ks.length);

const today='2026-11-08';
const head=`<title>Base CAE 图标库</title>
<meta name="description" content="Base CAE 桥梁工程工作台的双色调线性图标与 AI 建模标识规范。">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;700&display=swap">
<style>
:root{--paper:#f3f5f8;--surface:#fff;--ink:#172333;--ink-2:#44546a;--muted:#6c7b8f;--line:#dde3eb;--line-strong:#c5cfdb;--accent:#2468c9;--accent-soft:#e8f1fd;--chip:#eef2f7;--specimen:#fff;--specimen-ink:#3a475a;--specimen-muted:#6c7b8f;--gn:#edf1f6;--gm:#d9e1eb;--gk:#9fb6d3;--toast:#172333;--toast-ink:#fff;
 --sans:"Noto Sans SC","IBM Plex Sans","PingFang SC","Microsoft YaHei",system-ui,sans-serif;--display:"IBM Plex Sans","Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif;--mono:"IBM Plex Mono",ui-monospace,"SFMono-Regular",Menlo,Consolas,monospace}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){color-scheme:dark;--paper:#0e141c;--surface:#151d28;--ink:#e3e9f1;--ink-2:#b2bfce;--muted:#8695a8;--line:#253140;--line-strong:#344354;--accent:#6aa5f2;--accent-soft:#1a2a40;--chip:#1c2633;--specimen:#f7f9fc;--toast:#e3e9f1;--toast-ink:#0e141c}}
:root[data-theme="dark"]{color-scheme:dark;--paper:#0e141c;--surface:#151d28;--ink:#e3e9f1;--ink-2:#b2bfce;--muted:#8695a8;--line:#253140;--line-strong:#344354;--accent:#6aa5f2;--accent-soft:#1a2a40;--chip:#1c2633;--specimen:#f7f9fc;--toast:#e3e9f1;--toast-ink:#0e141c}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.65 var(--sans);-webkit-font-smoothing:antialiased}
.wrap{max-width:1240px;margin:0 auto;padding-inline:clamp(16px,4vw,40px);padding-block:0 64px}
h1,h2,h3{font-family:var(--display);text-wrap:balance;margin:0;line-height:1.2}
h2{font-size:24px;font-weight:600}
h3{font-size:15px;font-weight:600}
p{margin:0}
code,.mono{font-family:var(--mono);font-size:12px}
a{color:var(--accent)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
section{padding-top:56px;display:flex;flex-direction:column;gap:20px;scroll-margin-top:64px}
.section-head{display:flex;flex-direction:column;gap:6px;max-width:68ch}
.section-head p{color:var(--ink-2)}
.eyebrow{font-size:12px;letter-spacing:.08em;color:var(--muted);font-weight:500}

/* Masthead with a drawing-style title block */
.masthead{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:32px;align-items:end;padding-block:48px 28px;border-bottom:1px solid var(--line)}
.masthead h1{font-size:clamp(32px,5vw,44px);font-weight:600;letter-spacing:-.01em;margin-top:8px}
.masthead h1 span{color:var(--accent)}
.lead{color:var(--ink-2);max-width:60ch;margin-top:14px}
.titleblock{display:grid;grid-template-columns:repeat(3,auto);border:1px solid var(--line-strong);margin:0;font-size:12px;background:var(--surface)}
.titleblock div{padding:8px 14px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:2px;min-width:0}
.titleblock div:nth-child(3n){border-right:0}.titleblock div:nth-last-child(-n+3){border-bottom:0}
.titleblock dt{color:var(--muted);letter-spacing:.06em}
.titleblock dd{margin:0;font-family:var(--mono);font-size:14px;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}
.toc{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:color-mix(in srgb,var(--paper) 92%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--line);margin-inline:calc(-1 * clamp(16px,4vw,40px));padding:0 clamp(16px,4vw,40px);display:flex;gap:4px;overflow-x:auto}
.toc a{color:var(--ink-2);text-decoration:none;font-size:13px;padding:12px 10px;white-space:nowrap;border-bottom:2px solid transparent}
.toc a:hover{color:var(--accent);border-bottom-color:var(--accent)}

/* Glyph layers (same rules as the prototype) */
.glyph{--ia:#2468c9;--if:.14;overflow:visible;color:var(--specimen-ink)}
.gc-sel{--ia:#d99a1e;--ifc:#f5b544;--if:.4}.gc-prop,.gc-res{--ia:#1496db}.gc-bnd{--ia:#2e9e6a;--if:.16}.gc-load{--ia:#e97857;--if:.18}.gc-warn{--ia:#e97857;--if:.16}.gc-del{--ia:#e5484d}.gc-ok{--ia:#2ba471;--if:.16}.gc-mute{--ia:#8a94a6;--if:.16}.gc-ui{--ia:currentColor}
.glyph .gl-d,.glyph .gl-n{stroke:currentColor}.glyph .gl-n,.glyph .gl-h{stroke-dasharray:2 2.2}
.glyph .gl-f{fill:var(--ifc,var(--ia));fill-opacity:var(--if);fill-rule:evenodd;stroke:none}
.glyph .gl-gf{fill:url(#bc-res);fill-opacity:.9;stroke:none}
.glyph .gl-a,.glyph .gl-h{stroke:var(--ia)}.glyph .gl-s{fill:var(--ia);stroke:none}
.glyph .gl-b{stroke:#2468c9}.glyph .gl-r{stroke:#e5484d}.glyph .gl-g{stroke:#2ba471}
.mono-set .glyph{--ia:currentColor;--ifc:currentColor}.mono-set .glyph .gl-f{fill-opacity:.1}.mono-set .glyph :is(.gl-b,.gl-r,.gl-g){stroke:currentColor}.mono-set .glyph .gl-gf{fill:currentColor;fill-opacity:.12}
body.tone-blue,body.tone-accent{--bt:#123F91}
body.tone-blue .glyph,body.tone-accent .glyph{color:var(--bt)}
body.tone-blue .glyph [class^="gl-"],body.tone-accent .glyph [class^="gl-"]{stroke:var(--bt)}
body.tone-blue .glyph .gl-f,body.tone-accent .glyph .gl-f{fill:var(--bt);fill-opacity:.1;stroke:none}
body.tone-blue .glyph .gl-gf,body.tone-accent .glyph .gl-gf{fill:var(--bt);fill-opacity:.12;stroke:none}
body.tone-blue .glyph .gl-s,body.tone-accent .glyph .gl-s{fill:var(--bt);stroke:none}
body.tone-accent .glyph :is(.gl-a,.gl-r){stroke:#C5464A}
.ai-mark .ai-mark-cube{stroke-width:1.6}
.specimen{background:var(--specimen);color:var(--specimen-ink);border:1px solid var(--line);border-radius:10px}
.grid-bg{position:absolute;inset:0;width:100%;height:100%}
.grid-bg .gn{stroke:var(--gn);stroke-width:.04}.grid-bg .gm{stroke:var(--gm);stroke-width:.05}.grid-bg .gk{fill:none;stroke:var(--gk);stroke-width:.05;stroke-dasharray:.3 .3}

/* Construction */
.layers{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.layer{display:flex;flex-direction:column;gap:10px}
.layer .specimen{position:relative;aspect-ratio:1;max-width:100%}
.layer .specimen>svg.glyph{position:absolute;inset:8%;width:84%;height:84%}
.layer figcaption{display:flex;flex-direction:column;gap:2px;font-size:13px}
.layer figcaption b{font-weight:600}.layer figcaption span{color:var(--muted);font-size:12px}
.layer.total .specimen{border-color:var(--accent)}
.rules{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 28px;margin:0;padding:0;list-style:none}
.rules li{display:grid;grid-template-columns:112px minmax(0,1fr);gap:12px;padding:10px 0;border-top:1px solid var(--line);font-size:14px}
.rules li b{font-weight:500;color:var(--muted);font-size:13px}

/* Semantic colours */
.swatches{display:flex;flex-direction:column;border-top:1px solid var(--line)}
.swatch{display:grid;grid-template-columns:22px 128px 96px minmax(0,1fr) auto;gap:16px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line);font-size:14px}
.swatch i{width:22px;height:22px;border-radius:6px;display:block;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
.swatch .note{color:var(--ink-2);font-size:13px}
.swatch .ex{display:flex;gap:6px;padding:6px 8px;border-radius:8px}
.swatch .ex svg{width:24px;height:24px}
.swatch .count{color:var(--muted);font-size:12px;margin-left:6px}

/* AI mark */
.ai-grid{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:28px;align-items:start}
.ai-hero{position:relative;aspect-ratio:1;max-width:100%}
.ai-hero>svg.ai-mark{position:absolute;inset:10%;width:80%;height:80%}
.ai-notes{display:flex;flex-direction:column;gap:18px}
.anatomy{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.anatomy div{display:flex;flex-direction:column;gap:4px;padding:14px;border:1px solid var(--line);border-radius:10px;background:var(--surface)}
.anatomy b{font-size:14px}.anatomy span{font-size:13px;color:var(--ink-2)}
.anatomy .grad{height:6px;border-radius:3px;margin-top:6px}
.ladder{display:flex;gap:10px;flex-wrap:wrap}
.rung{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:88px;padding:14px 10px 10px}
.rung .stage{height:52px;display:flex;align-items:center}
.rung small{font-size:11px;color:var(--specimen-muted);text-align:center;line-height:1.4}
.rung code{color:inherit}
.contexts{display:flex;flex-wrap:wrap;gap:12px;align-items:stretch}
.ctx{padding:16px;display:flex;flex-direction:column;gap:12px;align-items:flex-start;min-width:180px;flex:1}
.ctx small{font-size:12px;color:var(--specimen-muted)}
.ai-entry{display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 11px;border-radius:6px;background:#edf5ff;border:1px solid #d9e9fb;color:#123f91;font-weight:600;font-size:13px}
.ai-entry svg{width:18px;height:18px}
.ai-avatar{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:linear-gradient(145deg,#eef5ff,#fff4e6);border:1px solid #e1eaf6}
.ai-avatar svg{width:17px;height:17px}
.ai-bubble{display:flex;gap:10px;align-items:flex-start;font-size:13px;color:#1b2b40}
.ai-bubble p{background:#f5f7fa;border-radius:4px 10px 10px 10px;padding:7px 11px}
.ai-welcome{width:52px;height:52px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(145deg,#eef5ff 0%,#f6faff 55%,#fff4e6 100%);border:1px solid #dde9f9;box-shadow:0 6px 16px rgba(36,104,201,.1)}
.ai-welcome svg{width:32px;height:32px}
.ai-mono{display:inline-flex;align-items:center;gap:8px;height:34px;padding:0 14px;border-radius:6px;background:#2468c9;color:#fff;font-size:13px;font-weight:500}
.ai-mono svg{width:18px;height:18px}
.empty-cube{width:50px;height:50px;color:#91b9e3}.empty-cube .gl-f{display:none}
.vs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.vs>div{padding:16px;display:flex;flex-direction:column;gap:10px}
.vs .row{display:flex;align-items:end;gap:18px}
.old-ai{display:inline-block;flex:none;background:${oldAi?`url(${oldAi})`:"none"} center/contain no-repeat}
.vs b{font-size:13px}.vs small{font-size:12px;color:var(--specimen-muted)}
.dont{display:flex;flex-direction:column;gap:6px;margin:0;padding-left:18px;color:var(--ink-2);font-size:14px}

/* Before / after */
.compare{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.pair{padding:14px 12px;display:flex;flex-direction:column;gap:10px;align-items:center}
.pair .row{display:flex;align-items:center;gap:14px}
.pair svg{width:30px;height:30px}
.pair .arrow{color:var(--muted);font-size:13px}
.pair span{font-size:12px;color:#44546a;text-align:center}
.pair .old{opacity:.9}

/* Library */
.toolbar{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;padding-block:4px 14px;border-bottom:1px solid var(--line)}
.search{flex:1 1 240px;display:flex;align-items:center;gap:8px;height:38px;padding:0 12px;border:1px solid var(--line-strong);border-radius:8px;background:var(--surface);color:var(--muted)}
.search:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}
.search svg{width:16px;height:16px;flex:none}
.search input{flex:1;min-width:0;border:0;background:transparent;color:var(--ink);font:inherit;font-size:14px;outline:none}
.seg{display:inline-flex;border:1px solid var(--line-strong);border-radius:8px;overflow:hidden;background:var(--surface)}
.seg button{border:0;background:transparent;color:var(--ink-2);font:inherit;font-size:13px;padding:7px 12px;cursor:pointer}
.seg button+button{border-left:1px solid var(--line)}
.seg button[aria-pressed="true"]{background:var(--accent-soft);color:var(--accent);font-weight:500}
.seg-label{font-size:12px;color:var(--muted);margin-right:6px}
.chips{display:flex;gap:6px;flex-wrap:wrap}
.chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--surface);color:var(--ink-2);border-radius:999px;padding:4px 11px;font:inherit;font-size:12.5px;cursor:pointer}
.chip i{width:8px;height:8px;border-radius:50%;display:block}
.chip[aria-pressed="true"]{border-color:var(--accent);color:var(--accent);background:var(--accent-soft)}
.shown{font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums;margin-left:auto}
.lib{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:24px;align-items:start}
.groups{display:flex;flex-direction:column;gap:26px;min-width:0}
.group{display:flex;flex-direction:column;gap:10px}
.group h3{display:flex;align-items:center;gap:8px;font-size:14px}
.group h3 i{width:10px;height:10px;border-radius:3px;display:block}
.group h3 small{font-weight:400;color:var(--muted);font-size:12px}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}
.tile{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:16px 6px 10px;border:1px solid var(--line);border-radius:10px;background:var(--specimen);color:var(--specimen-ink);cursor:pointer;font:inherit;min-width:0}
.new-badge{position:absolute;top:5px;right:5px;padding:2px 5px;border-radius:4px;background:#e8f2ff;color:#13559d;font-size:10px;line-height:1.3}
.tile:hover{border-color:#9fc0ec}
.tile[aria-current="true"]{border-color:#2468c9;box-shadow:0 0 0 2px rgba(36,104,201,.18)}
.tile>svg{width:var(--gs,24px);height:var(--gs,24px);margin-block:calc((32px - var(--gs,24px))/2)}
.tile-name{font-size:12px;color:#1b2b40;line-height:1.35;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tile code{font-size:10.5px;color:#7a889a;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.empty-note{padding:32px;text-align:center;color:var(--muted);border:1px dashed var(--line-strong);border-radius:10px}
.detail{position:sticky;top:calc(env(safe-area-inset-top,0px) + 60px);display:flex;flex-direction:column;gap:14px;padding:18px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
.detail .preview{position:relative;aspect-ratio:1;max-width:100%}
.detail .preview>svg.glyph{position:absolute;inset:14%;width:72%;height:72%}
.detail h3{font-size:18px}
.detail .meta{display:flex;flex-direction:column;gap:8px;font-size:13px}
.detail .meta>div{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px}
.detail .meta dt{color:var(--muted)}.detail .meta dd{margin:0;color:var(--ink-2)}
.detail dl{margin:0}
.cat-pill{display:inline-flex;align-items:center;gap:6px}.cat-pill i{width:8px;height:8px;border-radius:50%;display:block}
.sizes{display:flex;align-items:end;gap:14px;padding:12px 14px}
.sizes div{display:flex;flex-direction:column;align-items:center;gap:6px}
.sizes small{font-size:10.5px;color:#7a889a;font-family:var(--mono)}
.actions{display:flex;gap:8px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:8px;border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);font:inherit;font-size:13px;cursor:pointer}
.btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}
[data-theme="dark"] .btn.primary{color:#0e141c}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .btn.primary{color:#0e141c}}
.btn:hover{filter:brightness(1.05)}
.fallback{width:100%;min-height:90px;font:11px/1.5 var(--mono);color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:8px}
.toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translate(-50%,20px);opacity:0;background:var(--toast);color:var(--toast-ink);padding:8px 16px;border-radius:8px;font-size:13px;transition:opacity .2s,transform .2s;pointer-events:none;z-index:10}
.toast.show{opacity:1;transform:translate(-50%,0)}
footer{margin-top:56px;padding-top:20px;border-top:1px solid var(--line);color:var(--muted);font-size:12.5px;display:flex;flex-wrap:wrap;gap:8px 24px}
@media (prefers-reduced-motion:reduce){.toast{transition:none}}
@media (max-width:1020px){.lib{grid-template-columns:minmax(0,1fr)}.detail{position:static;order:-1}.compare{grid-template-columns:repeat(3,minmax(0,1fr))}.layers{grid-template-columns:repeat(2,minmax(0,1fr))}.ai-grid{grid-template-columns:minmax(0,1fr)}.ai-hero{max-width:320px}}
@media (max-width:760px){.masthead{grid-template-columns:minmax(0,1fr)}.titleblock{grid-template-columns:repeat(2,minmax(0,1fr))}.titleblock div{border-right:1px solid var(--line)!important;border-bottom:1px solid var(--line)!important}.rules{grid-template-columns:minmax(0,1fr)}.swatch{grid-template-columns:22px minmax(0,1fr) auto;row-gap:4px}.swatch .note{grid-column:2/-1}.swatch .ex{grid-column:2/-1;justify-self:start}.anatomy,.vs{grid-template-columns:minmax(0,1fr)}.compare{grid-template-columns:repeat(2,minmax(0,1fr))}.shown{margin-left:0}}
</style>`;

const swatchRow=c=>{const m=CATEGORIES[c];const color=m.color==='currentColor'?'#3A475A':m.color;return `<div class="swatch"><i style="background:${m.fill||color}"></i><b>${m.label}<span class="count">${count(c)}</span></b><code>${m.color==='currentColor'?'跟随文字':m.color}${m.fill?' / '+m.fill:''}</code><span class="note">${esc(m.note||'')}</span><span class="ex specimen">${(EXAMPLES[c]||[]).map(k=>liveSvg(k)).join('')}</span></div>`;};

const body=`<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${GLYPH_DEFS}</defs></svg>
<div class="wrap">
<a href="./Base-CAE-导航.html" style="display:inline-block;margin:16px 0;color:#174992;text-decoration:none;font-size:14px">← 返回导航</a>
<header class="masthead">
 <div>
  <div class="eyebrow">BASE CAE · 桥梁工程工作台</div>
  <h1>图标库 <span>v3</span></h1>
  <p class="lead">面向 Qt 桌面端的双色调线性图标。线稿保持中性，强调色表达工程语义：对象、属性、边界、荷载、选择与结果各有固定色系，与三维视口中的支座绿、选中金和结果云图一一对应。</p>
 </div>
 <dl class="titleblock">
  <div><dt>图标数量</dt><dd>${keys.length} + AI</dd></div>
  <div><dt>栅格</dt><dd>24 × 24</dd></div>
  <div><dt>描边</dt><dd>1.6</dd></div>
  <div><dt>功能区尺寸</dt><dd>21 px</dd></div>
  <div><dt>语义色系</dt><dd>${ORDER.length}</dd></div>
  <div><dt>版本日期</dt><dd>${today}</dd></div>
 </dl>
</header>
<nav class="toc" aria-label="页面目录"><a href="#spec">构造规则</a><a href="#colors">语义色</a><a href="#ai">AI 标识</a><a href="#compare">改版对比</a><a href="#library">全部图标</a></nav>

<section id="spec">
 <div class="section-head"><div class="eyebrow">构造规则</div><h2>三层叠加，线稿中性、强调表意</h2><p>每个图标由最多三层组成，自下而上叠放。以桥梁工程最典型的单箱单室箱梁截面为例：</p></div>
 <div class="layers">
  <figure class="layer" style="margin:0"><div class="specimen">${gridBg}${layerSvg('section',['f','gf'])}</div><figcaption><b>1 · 填充层</b><span>语义色 14–18% 透明度，标出主体</span></figcaption></figure>
  <figure class="layer" style="margin:0"><div class="specimen">${gridBg}${layerSvg('section',['d','n'])}</div><figcaption><b>2 · 线稿层</b><span>中性墨色 #3A475A，悬停与选中时随按钮变蓝</span></figcaption></figure>
  <figure class="layer" style="margin:0"><div class="specimen">${gridBg}${layerSvg('section',['a','h','s','b','r','g'])}</div><figcaption><b>3 · 强调层</b><span>语义色描边或实心点，颜色固定</span></figcaption></figure>
  <figure class="layer total" style="margin:0"><div class="specimen">${gridBg}${liveSvg('section')}</div><figcaption><b>合成</b><span>截面 · <code>section</code></span></figcaption></figure>
 </div>
 <ul class="rules">
  <li><b>栅格</b><span>24 × 24，四周 2 单位安全边距，内容区 20 × 20（上图虚线框）。</span></li>
  <li><b>描边</b><span>1.6 单位，圆头圆角；功能区 21 px，模型树 16 px，状态栏 14 px。</span></li>
  <li><b>修饰标记</b><span>新增用蓝色 +，删除用红色 ×，确认用绿色 ✓，在所有色系中含义一致。</span></li>
  <li><b>单色回退</b><span>主按钮、危险按钮和禁用状态中自动转为单色，禁用时去色并降低不透明度。</span></li>
 </ul>
</section>

<section id="colors">
 <div class="section-head"><div class="eyebrow">语义色</div><h2>颜色来自品牌色板和视口</h2><p>强调色只取自星派仿真品牌色板与视口既有配色，不额外引入装饰色。荷载与警告共用航天橙，依靠形状区分。</p></div>
 <div class="swatches">${ORDER.map(swatchRow).join('')}</div>
</section>

<section id="ai">
 <div class="section-head"><div class="eyebrow">AI 标识</div><h2>立方体加星芒：建模对象与智能助手</h2><p>保留原有“立方体 + 星芒”的概念，改为矢量绘制。立方体沿用品牌蓝渐变，星芒使用金橙渐变，呼应“星派”品牌名，也与通用的 AI 星芒符号保持可识别性。</p></div>
 <div class="ai-grid">
  <div class="ai-hero specimen">${gridBg}${aiMarkSvgString({stroke:1.4})}</div>
  <div class="ai-notes">
   <div class="anatomy">
    <div><b>立方体</b><span>三维建模对象。描边渐变 #1496DB → #123F91，顶面 20% 填充。</span><i class="grad" style="background:linear-gradient(90deg,#1496DB,#123F91)"></i></div>
    <div><b>星芒</b><span>智能与“星派”。实心金橙渐变 #F5B544 → #E97857，附一颗小星点。</span><i class="grad" style="background:linear-gradient(90deg,#F5B544,#E97857)"></i></div>
   </div>
   <div class="ladder specimen">
    ${[[16,'状态提示',1.5],[18,'顶部入口 · 面板标题',1.5],[24,'通用',1.6],[32,'欢迎卡片',1.4],[48,'插图',1.4]].map(([s,u,w])=>`<div class="rung"><div class="stage">${aiMarkSvgString({size:s,stroke:w})}</div><code>${s} px</code><small>${u}<br>描边 ${w}</small></div>`).join('')}
   </div>
  </div>
 </div>
 <div class="contexts">
  <div class="ctx specimen"><span class="ai-entry">${aiMarkSvgString({stroke:1.5})}AI 助手</span><small>菜单栏入口：常驻浅蓝底</small></div>
  <div class="ctx specimen"><div class="ai-bubble"><span class="ai-avatar">${aiMarkSvgString({stroke:1.5})}</span><p>已为单元 45 生成均布活载建议。</p></div><small>对话头像：26 px 圆角底</small></div>
  <div class="ctx specimen"><span class="ai-welcome">${aiMarkSvgString({stroke:1.4})}</span><small>欢迎卡片：52 px 渐变底</small></div>
  <div class="ctx specimen"><span class="ai-mono"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${AI_MARK.face}" fill="#fff" fill-opacity=".25"/><path d="${AI_MARK.cube}" stroke="#fff" stroke-width="1.6"/><path d="${AI_MARK.star}" fill="#fff"/><path d="${AI_MARK.dot}" fill="#fff"/></svg>AI 生成</span><small>单色版：用于主按钮等深色底</small></div>
  <div class="ctx specimen">${liveSvg('cube','empty-cube')}<small>空白工作区立方体不带星芒，与 AI 标识区分</small></div>
 </div>
 <div class="vs">
  ${oldAi?`<div class="specimen"><b>改版前 · 位图</b><div class="row"><span class="old-ai" role="img" aria-label="旧版 AI 图标 18 px" style="width:18px;height:18px"></span><span class="old-ai" role="img" aria-label="旧版 AI 图标 32 px" style="width:32px;height:32px"></span><span class="old-ai" role="img" aria-label="旧版 AI 图标 64 px" style="width:64px;height:64px"></span></div><small>1254 px PNG 缩放显示，${oldAiBytes} KB；18 px 时线条发虚，星芒偏小且远离主体。</small></div>`:''}
  <div class="specimen"><b>改版后 · 矢量</b><div class="row">${aiMarkSvgString({size:18,stroke:1.5})}${aiMarkSvgString({size:32})}${aiMarkSvgString({size:64,stroke:1.4})}</div><small>内联 SVG，约 ${Math.round(newAiBytes/102.4)/10} KB；按尺寸调整描边，星芒放大并靠近立方体，构图居中。</small></div>
 </div>
 <ul class="dont">
  <li>不要单独使用星芒代表 AI 助手；星芒是标识的一部分，不替代立方体。</li>
  <li>不要给顶部入口的图标再套一层底色；入口按钮本身已有浅蓝底。</li>
  <li>不要在空白工作区、模型树等建模对象位置使用 AI 标识。</li>
 </ul>
</section>

${COMPARE.length?`<section id="compare">
 <div class="section-head"><div class="eyebrow">改版对比</div><h2>从单色细线到语义双色</h2><p>左侧为改版前的单色线稿，右侧为新版。旧版“几何”节点误用了检查图标，新版改为节点三角形。</p></div>
 <div class="compare">${COMPARE.map(([label,o,n])=>`<div class="pair specimen"><div class="row"><span class="old">${oldSvg(oldPaths[o])}</span><span class="arrow">→</span>${liveSvg(n)}</div><span>${label}</span></div>`).join('')}</div>
</section>`:''}

<section id="library">
 <div class="section-head"><div class="eyebrow">全部图标</div><h2>${keys.length + 1} 个图标，按语义色系分组</h2><p>点击图标查看详情，可复制带内联颜色的 SVG 或图标名称。名称与原型源码 <code>src/ledger/icons.js</code> 中的键一致。</p></div>
 <div class="toolbar">
  <label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="${GLYPHS.search.d}"/></svg><input id="q" type="search" placeholder="搜索中文名或图标名，如：荷载、section" autocomplete="off" aria-label="搜索图标"></label>
  <span><span class="seg-label">尺寸</span><span class="seg" id="size">${[16,21,24,32].map(s=>`<button type="button" data-size="${s}" aria-pressed="${s===24}">${s}</button>`).join('')}</span></span>
  <span class="seg" id="style"><button type="button" data-style="blue" aria-pressed="true">纯蓝（原型）</button><button type="button" data-style="accent" aria-pressed="false">蓝＋红</button><button type="button" data-style="duo" aria-pressed="false">多色语义</button></span>
  <div class="chips" id="cats"><button type="button" class="chip" data-cat="all" aria-pressed="true">全部</button><button type="button" class="chip" data-cat="new" aria-pressed="false">新加入</button>${groups.map(([c])=>`<button type="button" class="chip" data-cat="${c}" aria-pressed="false"><i style="background:${c==='ai'?'linear-gradient(135deg,#1496DB,#F5B544)':(catMeta[c].fill||catMeta[c].color).replace('currentColor','#3A475A')}"></i>${catMeta[c].label}</button>`).join('')}</div>
  <span class="shown" id="shown">显示 ${keys.length+1} 个</span>
 </div>
 <div class="lib">
  <div class="groups" id="groups">
   ${groups.map(([c,ks])=>`<div class="group" data-group="${c}"><h3><i style="background:${c==='ai'?'linear-gradient(135deg,#1496DB,#F5B544)':(catMeta[c].fill||catMeta[c].color).replace('currentColor','#3A475A')}"></i>${catMeta[c].label}<small>${ks.length}</small></h3><div class="tiles">${ks.map(tile).join('')}</div></div>`).join('')}
   <p class="empty-note" id="empty" hidden>没有匹配的图标。试试“荷载”“截面”或英文名。</p>
  </div>
  <aside class="detail" id="detail" aria-live="polite">
   <div class="preview specimen" id="d-preview">${gridBg}${liveSvg('section')}</div>
   <div><h3 id="d-name">截面</h3><code id="d-key">section</code></div>
   <dl class="meta">
    <div><dt>色系</dt><dd id="d-cat"></dd></div>
    <div><dt>图层</dt><dd id="d-layers"></dd></div>
    <div><dt>用于</dt><dd id="d-uses"></dd></div>
   </dl>
   <div class="sizes specimen" id="d-sizes"></div>
   <div class="actions"><button type="button" class="btn primary" id="copy-svg">复制 SVG</button><button type="button" class="btn" id="copy-key">复制名称</button></div>
   <div class="actions dl"><button type="button" class="btn primary" id="dl-svg">下载 SVG（原型同款 · 纯蓝）</button><button type="button" class="btn" id="dl-accent">下载 SVG（蓝＋红）</button><button type="button" class="btn" id="dl-duo">下载 SVG（多色语义）</button></div>
   <div class="actions dl"><button type="button" class="btn" id="dl-all">打包全部 · 纯蓝（zip）</button><button type="button" class="btn" id="dl-all-accent">打包全部 · 蓝＋红（zip）</button><button type="button" class="btn" id="dl-all-duo">打包全部 · 多色语义（zip）</button></div>
   <textarea class="fallback" id="fallback" hidden readonly aria-label="SVG 源码"></textarea>
  </aside>
 </div>
</section>

<footer><span>数据源：原型 <code>src/ledger/icons.js</code> 与命令台账 <code>catalog.json</code>，由 <code>scripts/build-icon-gallery.mjs</code> 生成</span><span>命令名称来自 MIDAS 对标台账；图标为 Base CAE 原创绘制</span><span>${today}</span></footer>
</div>
<div class="toast" id="toast" role="status"></div>
<script id="icon-data" type="application/json">${JSON.stringify({data,cats:Object.fromEntries(Object.entries(catMeta).map(([k,v])=>[k,{label:v.label,color:(v.fill||v.color).replace('currentColor','#3A475A')}]))}).replace(/</g,'\\u003c')}</script>
<script>
(function(){
 var payload=JSON.parse(document.getElementById('icon-data').textContent);var DATA=payload.data,CATS=payload.cats;
 var groups=document.getElementById('groups'),q=document.getElementById('q'),shown=document.getElementById('shown'),empty=document.getElementById('empty');
 var state={cat:'all',size:24,style:'blue',key:'section'};
 function applyFilter(){
  var text=q.value.trim().toLowerCase(),total=0;
  groups.querySelectorAll('.group').forEach(function(g){
   var any=0;g.querySelectorAll('.tile').forEach(function(t){var ok=(state.cat==='all'||(state.cat==='new'?t.dataset.new==='true':t.dataset.cat===state.cat))&&(!text||t.dataset.q.indexOf(text)>-1);t.hidden=!ok;if(ok)any++;});
   g.hidden=!any;total+=any;
  });
  shown.textContent='显示 '+total+' 个';empty.hidden=total>0;
 }
 function press(container,attr,value){container.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset[attr]===String(value)));});}
 q.addEventListener('input',applyFilter);
 document.getElementById('cats').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;state.cat=b.dataset.cat;press(this,'cat',state.cat);applyFilter();});
 document.getElementById('size').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;state.size=+b.dataset.size;press(this,'size',state.size);groups.style.setProperty('--gs',state.size+'px');});
 document.getElementById('style').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;state.style=b.dataset.style;press(this,'style',state.style);document.body.classList.remove('tone-blue','tone-accent');if(state.style!=='duo')document.body.classList.add('tone-'+state.style);});
 function tileSvg(key){var t=groups.querySelector('.tile[data-key="'+key+'"] svg');return t?t.outerHTML:'';}
 function select(key,scroll){
  var d=DATA[key];if(!d)return;state.key=key;
  groups.querySelectorAll('.tile[aria-current]').forEach(function(t){t.removeAttribute('aria-current');});
  var tile=groups.querySelector('.tile[data-key="'+key+'"]');if(tile)tile.setAttribute('aria-current','true');
  var prev=document.getElementById('d-preview');var old=prev.querySelector('svg.glyph');if(old)old.remove();prev.insertAdjacentHTML('beforeend',tileSvg(key));
  document.getElementById('d-name').textContent=d.n;document.getElementById('d-key').textContent=key;
  var cat=CATS[d.c]||{label:d.c,color:'#3A475A'};
  var cd=document.getElementById('d-cat');cd.innerHTML='';var pill=document.createElement('span');pill.className='cat-pill';var dot=document.createElement('i');dot.style.background=d.c==='ai'?'linear-gradient(135deg,#1496DB,#F5B544)':cat.color;pill.appendChild(dot);pill.appendChild(document.createTextNode(cat.label));cd.appendChild(pill);
  document.getElementById('d-layers').textContent=d.l.join('、');
  document.getElementById('d-uses').textContent=d.u.length?d.u.join('、'):'界面通用';
  var sizes=document.getElementById('d-sizes');sizes.innerHTML='';[16,21,24,32].forEach(function(s){var w=document.createElement('div');w.innerHTML=tileSvg(key);var svg=w.firstChild;svg.setAttribute('width',s);svg.setAttribute('height',s);svg.style.width=s+'px';svg.style.height=s+'px';var label=document.createElement('small');label.textContent=s;w.appendChild(label);sizes.appendChild(w);});
  document.getElementById('fallback').hidden=true;
  if(scroll&&window.matchMedia('(max-width:1020px)').matches)document.getElementById('detail').scrollIntoView({behavior:'smooth',block:'start'});
 }
 groups.addEventListener('click',function(e){var t=e.target.closest('.tile');if(t)select(t.dataset.key,true);});
 var toast=document.getElementById('toast'),timer;
 function say(text){toast.textContent=text;toast.classList.add('show');clearTimeout(timer);timer=setTimeout(function(){toast.classList.remove('show');},1600);}
 function copy(text,label){
  var fb=document.getElementById('fallback');
  var done=function(){fb.hidden=true;say(label+'已复制');};
  var fail=function(){fb.hidden=false;fb.value=text;fb.focus();fb.select();say('请手动复制下方内容');};
  try{navigator.clipboard.writeText(text).then(done,fail);}catch(err){fail();}
 }
 document.getElementById('copy-svg').addEventListener('click',function(){copy(DATA[state.key].svg,'SVG ');});
 document.getElementById('copy-key').addEventListener('click',function(){copy(state.key,'名称 ');});
 function dl(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},2000);say('已下载 '+name);}
 function svgBlob(t){return new Blob([t],{type:'image/svg+xml'});}
 var CRC=(function(){var t=[],c,n,k;for(n=0;n<256;n++){c=n;for(k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return function(b){var r=-1;for(var i=0;i<b.length;i++)r=t[(r^b[i])&255]^(r>>>8);return (r^-1)>>>0;};})();
 function zip(files){var enc=new TextEncoder(),parts=[],cd=[],off=0;
  function u16(v){return [v&255,v>>>8&255];}function u32(v){return [v&255,v>>>8&255,v>>>16&255,v>>>24&255];}
  files.forEach(function(f){var nm=enc.encode(f.name),data=enc.encode(f.data),crc=CRC(data);
   var lh=[].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(crc),u32(data.length),u32(data.length),u16(nm.length),u16(0));
   parts.push(new Uint8Array(lh),nm,data);
   cd.push([].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(crc),u32(data.length),u32(data.length),u16(nm.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(off)),nm);
   off+=lh.length+nm.length+data.length;});
  var cdSize=0,cdParts=[];cd.forEach(function(x,i){});
  files.forEach(function(f,i){var nm=enc.encode(f.name);var h=cd[i];});
  return {parts:parts,cd:cd,off:off,n:files.length};}
 function buildZip(files){var z=zip(files),enc=new TextEncoder(),out=z.parts.slice(),size=0;
  for(var i=0;i<z.cd.length;i+=2){out.push(new Uint8Array(z.cd[i]),z.cd[i+1]);size+=z.cd[i].length+z.cd[i+1].length;}
  function u16(v){return [v&255,v>>>8&255];}function u32(v){return [v&255,v>>>8&255,v>>>16&255,v>>>24&255];}
  out.push(new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(z.n),u16(z.n),u32(size),u32(z.off),u16(0))));
  return new Blob(out,{type:'application/zip'});}
 function fileName(k,suffix){return k+(suffix||'')+'.svg';}
 document.getElementById('dl-svg').addEventListener('click',function(){dl(fileName(state.key),svgBlob(DATA[state.key].svg));});
 document.getElementById('dl-accent').addEventListener('click',function(){dl(fileName(state.key,'-accent'),svgBlob(DATA[state.key].accent));});
 document.getElementById('dl-duo').addEventListener('click',function(){dl(fileName(state.key,'-duo'),svgBlob(DATA[state.key].duo));});
 function all(field,suffix,zname){dl(zname,buildZip(Object.keys(DATA).map(function(k){return {name:'svg/'+fileName(k,suffix),data:DATA[k][field]};})));}
 document.getElementById('dl-all').addEventListener('click',function(){all('svg','','Base-CAE-icons-svg-blue.zip');});
 document.getElementById('dl-all-accent').addEventListener('click',function(){all('accent','-accent','Base-CAE-icons-svg-accent.zip');});
 document.getElementById('dl-all-duo').addEventListener('click',function(){all('duo','-duo','Base-CAE-icons-svg-duo.zip');});
 select('section',false);
})();
</script>`;

const localOut=path.join(root,'Base-CAE-图标库.html');
fs.writeFileSync(localOut,`<!doctype html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n${head}\n</head>\n<body class="tone-blue">\n${body}\n</body>\n</html>\n`);
console.log('Wrote',localOut);
if(process.env.ARTIFACT_OUT){fs.writeFileSync(process.env.ARTIFACT_OUT,`${head}\n${body}\n`);console.log('Wrote',process.env.ARTIFACT_OUT);}
