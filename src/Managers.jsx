import suppliedProjects from './engineering-projects.json';
import React, { useMemo, useState } from 'react';
import { Alert, Checkbox, Button, Input, InputNumber, Modal, Select, Table, Tabs, Tag, Tooltip } from 'antd';
import {
  COPIED_SECTION_TYPE,
  MATERIAL_CATEGORIES,
  MATERIAL_NUMERIC,
  MATERIAL_TABS,
  SAMPLE_SECTION_TYPES,
  SECTION_DIM_KEYS,
  SECTION_TABS,
  allRecords,
  classifyRecord,
  copyAsSample,
  emptyMaterial,
  emptySection,
  isSampleRecord,
  materialCategory,
  materialValues,
  nextSampleId,
  sectionTypeLabel,
  validateRecord,
} from './manager-records';

const PROPERTY_LABELS = [
  ['area', '面积'],
  ['ix', 'Ix'],
  ['iy', 'Iy'],
  ['ixy', 'Ixy'],
  ['ws', 'Ws'],
  ['wx', 'Wx'],
];

const MATERIAL_LIBRARY=Array.from(new Map(suppliedProjects.flatMap(p=>(p.model.materialPresets||[]).filter(r=>r.isSteelValid||r.isConcreteValid).map(r=>({category:r.isSteelValid?'钢材':'混凝土',standard:r.isSteelValid?r.steelStandard:r.concreteStandard,code:r.isSteelValid?r.steelDatabase:r.concreteCode,values:materialValues(r)}))).filter(r=>r.standard&&r.code).map(r=>[r.category+r.standard+r.code,r])).values());
const MATERIAL_UNITS={E:'kN/m²',poissonsRatio:'—',thermal:'1/°F',weightDensity:'kN/m³',massDensity:'kN·s²/m⁴'};

const UNIT_HINT = '源单位待确认';
const fmt = (v) => (typeof v === 'number' ? String(Number(v.toPrecision(8))) : v == null ? '—' : String(v));

function FormRow({ label, hint, children }) {
  return (
    <div className="manager-form-row">
      <span className="manager-form-label">{label}</span>
      <span className="manager-form-control">{children}</span>
      {hint && <small className="manager-form-hint">{hint}</small>}
    </div>
  );
}

function RecordForm({ kind, draft, setDraft, readOnly, realRecord }) {
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const materials = kind === 'materialPresets';
  const library=MATERIAL_LIBRARY.filter(r=>r.category===draft.category);
  const standards=[...new Set(library.map(r=>r.standard))];
  const applyLibrary=(r)=>{if(r)set({...r.values,standard:r.standard,database:r.code,useMassDensity:false})};
  return (
    <div className="manager-form">
      <FormRow label="编号"><Input value={draft.id || realRecord?.id || "保存时自动分配示例编号"} disabled /></FormRow>
      <FormRow label="名称">
        <Input aria-label="名称" value={draft.name} disabled={readOnly} onChange={(e) => set({ name: e.target.value })} />
      </FormRow>
      {materials ? (
        <>
          <FormRow label="设计类型">
            {realRecord ? (
              <Input aria-label="类别" value={draft.category} disabled />
            ) : (
              <Select
                aria-label="类别"
                value={draft.category}
                disabled={readOnly}
                options={MATERIAL_CATEGORIES.map((value) => ({ value }))}
                onChange={(category) => set({ category,standard:undefined,database:undefined })}
              />
            )}
          </FormRow>
          <div className="material-design-block"><svg viewBox="0 0 100 80" role="img" aria-label="材料类型示意"><path d={draft.category==='钢材'?'M15 16L62 8L88 21L42 30Z M15 55L61 47L88 61L42 72Z M36 29L57 25L57 49L36 53Z':'M15 25L60 10L87 28L42 43Z M15 25V58L42 74V43 M42 74L87 58V28'} fill="#dcebf8" stroke="#21629f" strokeWidth="2"/></svg>
          {draft.category !== '自定义' ? <div>
            {realRecord ? <>
              <FormRow label="标准"><span>{draft.standard || '源文件未提供'}</span></FormRow>
              <FormRow label="数据库"><span>{draft.database || '源文件未提供'}</span></FormRow>
            </> : <>
              <FormRow label="标准"><Select aria-label="材料标准" value={draft.standard} disabled={readOnly} placeholder="选择标准" options={standards.map(value=>({value}))} onChange={standard=>applyLibrary(library.find(r=>r.standard===standard))}/></FormRow>
              <FormRow label="数据库"><Select aria-label="材料数据库" value={draft.database} disabled={readOnly||!draft.standard} placeholder="选择牌号" options={library.filter(r=>r.standard===draft.standard).map(r=>({value:r.code}))} onChange={code=>applyLibrary(library.find(r=>r.code===code))}/></FormRow>
            </>}
          </div>:<span>自定义材料<br/><small>直接填写弹性参数</small></span>}</div>
          {!readOnly&&<small className="material-source-note">标准与牌号取自已提供工程文件；选择后带入原值。下列单位按客户截图展示，导出前仍需核对工程单位。</small>}
          <FormRow label="使用质量密度">{realRecord ? <span>{typeof draft.useMassDensity === 'boolean' ? (draft.useMassDensity ? '是' : '否') : '源文件未提供'}</span> : <Checkbox aria-label="使用质量密度" checked={!!draft.useMassDensity} disabled={readOnly} onChange={e=>set({useMassDensity:e.target.checked})} />}</FormRow>
          {MATERIAL_NUMERIC.map(([key, label]) => (
            <FormRow key={key} label={label} hint={realRecord?UNIT_HINT:MATERIAL_UNITS[key]}>
              <InputNumber
                aria-label={label}
                controls={false}
                min={0}
                max={key === 'poissonsRatio' ? 0.5 : undefined}
                value={draft[key]}
                disabled={readOnly || (key === 'massDensity' && !draft.useMassDensity)}
                onChange={(v) => set({ [key]: v })}
              />
            </FormRow>
          ))}
        </>
      ) : (
        <>
          <FormRow label="截面类型">
            {realRecord ? (
              <Input aria-label="截面类型" value={draft.sectionType} disabled />
            ) : (
              <Select
                aria-label="截面类型"
                value={draft.sectionType}
                disabled={readOnly}
                options={[...SAMPLE_SECTION_TYPES, ...(draft.sectionType === COPIED_SECTION_TYPE ? [COPIED_SECTION_TYPE] : [])].map((value) => ({ value }))}
                onChange={(sectionType) => set({ sectionType })}
              />
            )}
          </FormRow>
          {SECTION_DIM_KEYS.map((key) => (
            <FormRow key={key} label={key} hint={UNIT_HINT}>
              <InputNumber
                aria-label={key}
                controls={false}
                min={0}
                value={draft.dimensions[key]}
                disabled={readOnly}
                onChange={(v) => set({ dimensions: { ...draft.dimensions, [key]: v } })}
              />
            </FormRow>
          ))}
          {realRecord?.generalProperties && (
            <div className="manager-properties">
              <b>截面特性（只读原值）</b>
              {PROPERTY_LABELS.filter(([k]) => k in realRecord.generalProperties).map(([k, label]) => (
                <div key={k}>
                  <span>{label}</span>
                  <span>{fmt(realRecord.generalProperties[k])}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function draftFor(kind, rec) {
  if (isSampleRecord(rec)) {
    const { id, ...rest } = rec;
    return kind === 'sectionPresets' ? { ...rest, dimensions: { ...rest.dimensions } } : { ...rest };
  }
  if (kind === 'materialPresets') {
    const values=materialValues(rec);
    const standard=rec.isSteelValid?rec.steelStandard:rec.concreteStandard;
    const database=rec.isSteelValid?rec.steelDatabase:rec.concreteCode;
    return { name: rec.name, category: materialCategory(rec), ...values,
      standard: typeof standard==='string'&&standard.trim()?standard:undefined,
      database: typeof database==='string'&&database.trim()?database:undefined,
      ...(Object.hasOwn(rec,'useMassDensity')?{useMassDensity:rec.useMassDensity}:{}),
    };
  }
  return {
    name: rec.name,
    sectionType: sectionTypeLabel(rec),
    dimensions: Object.fromEntries(SECTION_DIM_KEYS.map((k) => [k, Number(rec.dimensions?.[k]) || 0])),
  };
}

export function MaterialSectionManager({ kind, initialAdd=false, onKindChange, model, projectName, samples = [], onSamplesChange, selectedElementCount = 0, onAssign, onClose }) {
  const materials = kind === 'materialPresets';
  const tabs = materials ? MATERIAL_TABS : SECTION_TABS;
  const [tab, setTab] = useState('全部');
  const [selectedKey, setSelectedKey] = useState(null);
  const [editor, setEditor] = useState(()=>initialAdd?{mode:'add',id:null,draft:materials?emptyMaterial():emptySection(),source:null}:null);
  const [error, setError] = useState('');

  const records = useMemo(() => allRecords(kind, model, samples), [kind, model, samples]);
  const counts = Object.fromEntries(tabs.map((t) => [t, records.filter((r) => classifyRecord(kind, r).includes(t)).length]));
  const shown = tab === '全部' ? records : records.filter((r) => classifyRecord(kind, r).includes(tab));
  const selected = records.find((r) => String(r.id) === selectedKey) || null;
  const selectedSample = selected && isSampleRecord(selected);
  const selectedReal = selected && !selectedSample;
  const noun = materials ? '材料' : '截面';

  const columns = [
    {title:'ID',dataIndex:'id',width:80},
    {title:'名称',dataIndex:'name',render:(name,r)=><span>{name}{isSampleRecord(r)&&<small style={{marginLeft:8,color:'#8190a0'}}>示例</small>}</span>},
    ...(!materials?[{title:'截面类型',render:(_,r)=>sectionTypeLabel(r)}]:[]),
  ];

  const openEditor = (mode, rec, id = null) => {
    setError('');
    setEditor({ mode, id, draft: rec ? draftFor(kind, rec) : materials ? emptyMaterial() : emptySection(), source: rec });
  };
  const closeEditor = () => {
    setEditor(null);
    setError('');
  };
  const setDraft = (update) => setEditor((e) => ({ ...e, draft: typeof update === 'function' ? update(e.draft) : update }));

  const save = () => {
    const message = validateRecord(kind, editor.draft, samples, editor.id);
    if (message) {
      setError(message);
      return;
    }
    const clean = { ...editor.draft, name: editor.draft.name.trim(), sample: true };
    if (editor.mode === 'add' || editor.mode === 'copy') {
      const rec = { ...clean, id: nextSampleId(samples) };
      onSamplesChange([...samples, rec]);
      setSelectedKey(rec.id);
    } else {
      onSamplesChange(samples.map((r) => (r.id === editor.id ? { ...clean, id: editor.id } : r)));
    }
    closeEditor();
  };

  const copyReal = () => {
    const copy = copyAsSample(kind, editor.source, samples);
    setTab('全部');
    // Copying a source record starts an unsaved draft. Cancel must not add a
    // sample row; the copy becomes visible only after Save.
    openEditor('copy', copy);
  };

  const remove = () =>
    Modal.confirm({
      centered: true,
      title: `删除示例${noun}「${selected.name}」？`,
      content: '仅删除评审用示例记录，不影响工程数据。',
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: () => {
        onSamplesChange(samples.filter((r) => r.id !== selected.id));
        setSelectedKey(null);
      },
    });

  const viewing = editor?.mode === 'view';
  const editorTitle = editor && (viewing ? `查看工程记录 · 原字段` : editor.mode === 'add' ? `添加${noun}` : editor.mode === 'copy' ? `复制工程${noun}为示例` : `修改示例${noun}`);

  return (
    <>
      <Modal
        open
        centered
        width={720}
        className="manager-modal"
        title="属性管理器"
        onCancel={onClose}
        footer={<Button onClick={onClose}>关闭</Button>}
      >
        <Tabs activeKey={kind} onChange={(nextKind) => { setTab('全部'); setSelectedKey(null); closeEditor(); onKindChange?.(nextKind); }} items={[{key:'materialPresets',label:'材料'},{key:'sectionPresets',label:'截面'},{key:'isotherms',label:'等温线'}]}/>
        {kind !== 'isotherms' && <Tabs activeKey={tab} onChange={setTab} items={tabs.map((key) => ({ key, label: `${key} (${counts[key]})` }))} />}
        <div className="manager-actions">
          <Button type="primary" disabled={kind==='isotherms'} onClick={() => openEditor('add', null)}>添加</Button>
          <Button disabled={!selected} onClick={() => (selectedSample ? openEditor('edit', selected, selected.id) : openEditor('view', selected))}>{selectedReal ? '查看' : '修改'}</Button>
          <Tooltip title={selectedReal ? '工程记录不可在此删除' : ''}>
            <span>
              <Button danger disabled={!selectedSample} onClick={remove}>删除</Button>
            </span>
          </Tooltip>

        </div>
        <Table
          size="small"
          rowKey={(r) => String(r.id)}
          columns={columns}
          dataSource={shown}
          pagination={{ pageSize: 8, showSizeChanger: false, hideOnSinglePage: true }}
          rowSelection={{ type: 'radio', selectedRowKeys: selectedKey ? [selectedKey] : [], onChange: (ks) => setSelectedKey(ks[0]) }}
          onRow={(r) => ({ onClick: () => setSelectedKey(String(r.id)) })}
          locale={{ emptyText: kind==='isotherms'?'暂无等温线数据，创建参数待原程序确认':`当前页签没有${noun}记录` }}
        />
      </Modal>
      <Modal
        open={!!editor}
        centered
        width={560}
        className="manager-record-modal"
        title={editorTitle}
        onCancel={closeEditor}
        destroyOnHidden
        footer={
          viewing ? (
            <>
              <Button onClick={copyReal}>复制为示例</Button>
              <Button onClick={closeEditor}>关闭</Button>
            </>
          ) : (
            <>
              <Button onClick={closeEditor}>取消</Button>
              <Button type="primary" onClick={save}>保存</Button>
            </>
          )
        }
      >
        {editor && (
          <>
            {viewing && <Alert type="info" showIcon className="manager-view-alert" title="工程记录保留原字段，不在管理器中改写；可复制为示例后修改" />}
            <RecordForm kind={kind} draft={editor.draft} setDraft={setDraft} readOnly={viewing} realRecord={viewing ? editor.source : null} />
            {error && <div role="alert" className="manager-form-error">{error}</div>}
          </>
        )}
      </Modal>
    </>
  );
}
