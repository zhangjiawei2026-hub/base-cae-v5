export const MATERIAL_TABS = ['全部', '钢材', '混凝土'];
export const SECTION_TABS = ['全部', '数据库截面', '自定义'];
export const MATERIAL_CATEGORIES = ['钢材', '混凝土', '自定义'];
export const SAMPLE_SECTION_TYPES = ['工字形(示例)', '箱形(示例)', '矩形(示例)'];
export const COPIED_SECTION_TYPE = '工程截面副本 · 类型待确认';
export const SECTION_DIM_KEYS = ['B1', 'B2', 'H', 'tf1', 'tf2', 'tw', 'r1', 'r2'];
export const MATERIAL_NUMERIC = [
  ['E', '弹性模量 E'],
  ['poissonsRatio', '泊松比'],
  ['massDensity', '质量密度'],
  ['weightDensity', '重度'],
  ['thermal', '线膨胀系数'],
];

export const isSampleRecord = (rec) => rec?.sample === true;

export function classifyMaterial(rec) {
  const tabs = ['全部'];
  if (isSampleRecord(rec)) {
    if (rec.category === '钢材') tabs.push('钢材');
    else if (rec.category === '混凝土') tabs.push('混凝土');
    return tabs;
  }
  if (rec?.isSteelValid === true) tabs.push('钢材');
  if (rec?.isConcreteValid === true) tabs.push('混凝土');
  return tabs;
}

export function classifySection(rec) {
  const tabs = ['全部'];
  if (isSampleRecord(rec)) tabs.push('自定义');
  else if (rec?.isFromDatabase === true) tabs.push('数据库截面');
  else if (rec?.isFromDatabase === false) tabs.push('自定义');
  return tabs;
}

export const classifyRecord = (kind, rec) =>
  kind === 'materialPresets' ? classifyMaterial(rec) : classifySection(rec);

export const allRecords = (kind, model, samples = []) => [...(model?.[kind] || []), ...samples];

export function materialCategory(rec) {
  const tabs = classifyMaterial(rec).filter((t) => t !== '全部');
  if (isSampleRecord(rec)) return rec.category || '—';
  return tabs.join('、') || '—';
}

export function materialValues(rec) {
  const zero = { E: 0, poissonsRatio: 0, massDensity: 0, weightDensity: 0, thermal: 0 };
  const src = isSampleRecord(rec) ? rec : rec?.isSteelValid ? rec.steel : rec?.isConcreteValid ? rec.concrete : null;
  if (!src) return zero;
  return Object.fromEntries(Object.keys(zero).map((k) => [k, Number(src[k]) || 0]));
}

export const sectionTypeLabel = (rec) =>
  isSampleRecord(rec) ? rec.sectionType : `类型编码 ${rec?.sectionType} · 待确认`;

export const emptyMaterial = () => ({
  sample: true,
  name: '新材料',
  category: '钢材',
  E: 0,
  poissonsRatio: 0,
  massDensity: 0,
  weightDensity: 0,
  thermal: 0,
});

export const emptySection = () => ({
  sample: true,
  name: '新截面',
  sectionType: SAMPLE_SECTION_TYPES[0],
  dimensions: Object.fromEntries(SECTION_DIM_KEYS.map((k) => [k, 0])),
});

export function nextSampleId(samples = []) {
  let max = 0;
  for (const r of samples) {
    const m = /^S(\d+)$/.exec(String(r.id));
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `S${max + 1}`;
}

const finite = (v) => typeof v === 'number' && Number.isFinite(v);

export function validateRecord(kind, draft, existingSamples = [], editingId = null) {
  const name = String(draft?.name ?? '').trim();
  if (!name) return '请填写名称';
  if (existingSamples.some((r) => r.id !== editingId && String(r.name).trim() === name)) return '示例记录名称不能重复';
  if (kind === 'materialPresets') {
    if (!MATERIAL_CATEGORIES.includes(draft.category)) return '请选择类别';
    for (const [k, label] of MATERIAL_NUMERIC) {
      if (!finite(draft[k])) return `${label}需为有效数值`;
      if (draft[k] < 0) return `${label}不能为负`;
    }
    if (draft.poissonsRatio > 0.5) return '泊松比需在 0–0.5 之间';
    return '';
  }
  if (![...SAMPLE_SECTION_TYPES, COPIED_SECTION_TYPE].includes(draft.sectionType)) return '请选择截面类型';
  for (const k of SECTION_DIM_KEYS) {
    const v = draft.dimensions?.[k];
    if (!finite(v)) return `${k} 需为有效数值`;
    if (v < 0) return `${k} 不能为负`;
  }
  return '';
}

export function copyAsSample(kind, rec, samples = []) {
  const taken = new Set(samples.map((r) => String(r.name).trim()));
  const base = `${rec.name || `记录 ${rec.id}`} 副本`;
  let name = base;
  for (let i = 2; taken.has(name); i++) name = `${base} ${i}`;
  const id = nextSampleId(samples);
  if (kind === 'materialPresets') {
    const category = rec.isSteelValid && !rec.isConcreteValid ? '钢材' : rec.isConcreteValid && !rec.isSteelValid ? '混凝土' : '自定义';
    return { sample: true, id, name, category, ...materialValues(rec) };
  }
  const dimensions = Object.fromEntries(SECTION_DIM_KEYS.map((k) => [k, Number(rec.dimensions?.[k]) || 0]));
  return { sample: true, id, name, sectionType: COPIED_SECTION_TYPE, dimensions };
}
