export function bridgeExportName(name){return String(name).replace(/\.bridge$/i,'')+'-v4.bridge'}
export function bridgeExportText(project,model){return JSON.stringify({model,version:project.version},null,2)}
export function postCsv(rows,type,unit){return '﻿单元,结果类型,数值,单位,说明\n'+rows.map(([id,v])=>`${id},${type},${v},${unit},示例数据 非真实求解结果`).join('\n')}
export const DRAFT_EXPORT_NAME='Base-CAE-参数定义.json';
export function draftExportText(definitions){return JSON.stringify({definitions,illustrative:true},null,2)}
