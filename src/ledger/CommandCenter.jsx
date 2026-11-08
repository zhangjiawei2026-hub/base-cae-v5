import {FocusedFields,FOCUSED_PROFILES} from '../ReviewForms';
import { DockDialog } from "../CustomerUI";
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Modal,
  Input,
  InputNumber,
  Select,
  Button,
  Tag,
  Checkbox,
  Empty,
  Popconfirm,
  Radio,
  Table,
} from "antd";
import { CommandIcon } from "../CommandIcon";
import { COMMANDS, searchCommands, ribbonFor, byId } from "./commands";
import { schemaFor, defaultsFor, validateValues, mergeSelectedGravityRow } from "./schemas";

export function CommandCenter({ open, onClose, onRun, initialTab }) {
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("全部"),
    [active, setActive] = useState(-1);
  const resultsRef = useRef();
  useEffect(() => {
    if (open) {
      setQuery("");
      setFilter(initialTab || "全部");
    }
  }, [open, initialTab]);
  const commands = useMemo(() => {
    const seen = new Set();
    return searchCommands(query, filter === "全部" ? null : filter).filter(
      (c) => {
        const k = c.label + c.profile;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      },
    );
  }, [query, filter]);
  useEffect(() => setActive(-1), [query, filter, open]);
  useEffect(() => {
    if (active >= 0)
      resultsRef.current?.children[active]?.scrollIntoView({
        block: "nearest",
      });
  }, [active]);
  return (
    <Modal
      open={open}
      centered
      title="全部命令"
      width={850}
      footer={null}
      onCancel={onClose}
      className="command-center"
      destroyOnHidden
    >
      <Input
        autoFocus
        aria-label="搜索全部命令"
        size="large"
        prefix={<CommandIcon name="search" />}
        placeholder="输入功能名称，如：移动荷载、弹性连接、截面…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.keyCode === 229) return;
          if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            setActive((i) =>
              Math.max(
                0,
                Math.min(
                  commands.length - 1,
                  i + (e.key === "ArrowDown" ? 1 : -1),
                ),
              ),
            );
          }
          if (e.key === "Enter" && commands[Math.max(0, active)]) {
            e.preventDefault();
            e.stopPropagation();
            onClose();
            onRun(commands[Math.max(0, active)]);
          }
        }}
      />
      <div className="command-center-tabs">
        {[
          "全部",
          "项目",
          "视图",
          "结构",
          "节点/单元",
          "属性",
          "边界",
          "荷载",
          "分析",
          "结果",
          "设计",
          "脚本",
          "工具",
          "截面设计",
          "预应力",
          "等温线",
        ].map((x) => (
          <button
            key={x}
            className={filter === x ? "active" : ""}
            onClick={() => setFilter(x)}
          >
            {x}
          </button>
        ))}
      </div>
      {filter !== "全部" && (
        <div className="command-filter-hint">
          当前范围：{filter}
          <button onClick={() => setFilter("全部")}>搜索全部模块</button>
        </div>
      )}
      <div className="command-results" ref={resultsRef}>
        {commands.map((c, i) => (
          <button
            key={c.id}
            title={c.label}
            onClick={() => {
              onClose();
              onRun(c);
            }}
            className={`command-result ${active === i ? "keyboard-active" : ""}`}
          >
            <CommandIcon name={c.icon} />
            <span>
              <b>{c.label}</b>
              <small>
                {c.tab} / {c.group}
              </small>
            </span>
            <span className="command-result-arrow">↗</span>
          </button>
        ))}
        {!commands.length && <Empty description="没有找到对应命令" />}
      </div>
      <div className="command-center-foot">
        {commands.length} 个匹配功能
        <span>↑ ↓ 选择 · Enter 打开 · Esc 关闭</span>
      </div>
    </Modal>
  );
}

export function SchemaFields({ command, values, onChange, context }) {
  if(FOCUSED_PROFILES.includes(command.profile))return <FocusedFields command={command} values={values} onChange={onChange} context={context}/>;
  return (
    <div className="engineering-fields">
      {schemaFor(command, context).map((f) => (
        <label key={f.key} className="engineering-field">
          <span>
            {f.label}
            {f.unit && <small>{f.unit}</small>}
          </span>
          {f.type === "boolean" ? <Checkbox aria-label={f.label} checked={!!values[f.key]} onChange={e=>onChange(f.key,e.target.checked)} /> : f.type === "select" ? (
            <Select
              aria-label={f.label}
              value={values[f.key] || undefined}
              placeholder={
                context && !f.options.length
                  ? `当前工程无${f.label}`
                  : "请先选择"
              }
              disabled={(!!context && !f.options.length)||!!(f.enabledBy&&!values[f.enabledBy])}
              options={f.options.map((value) => ({ value, label: value }))}
              onChange={(v) => onChange(f.key, v)}
            />
          ) : f.type === "number" ? (
            <InputNumber
              aria-label={f.label}
              value={values[f.key]}
              min={f.min}
              disabled={!!(f.enabledBy&&!values[f.enabledBy])}
              controls={false}
              onChange={(v) => onChange(f.key, v)}
            />
          ) : (
            <Input
              aria-label={f.label}
              value={values[f.key]}
              placeholder={context && f.key === "objects" ? "请先在画布或编号栏选择" : undefined}
              onChange={(e) => onChange(f.key, e.target.value)}
            />
          )}
          {command.profile==='element'&&['material','section'].includes(f.key)&&context?.onManage&&<Button className="field-create-link" type="link" size="small" onClick={()=>context.onManage(f.key==='material'?'materialPresets':'sectionPresets')}>新建{f.label}</Button>}
        </label>
      ))}
    </div>
  );
}

export function ParameterPreview({
  profile,
  values = {},
  points = [],
  onPoint,
}) {
  const v = values;
  const tendon = ["tendon", "prestress", "suspension", "launching"].includes(
    profile,
  );
  const thermal = [
    "isotherm",
    "temperature",
    "gradient",
    "timeMaterial",
  ].includes(profile);
  const isNode = [
    "node",
    "point",
    "coordinate",
    "translate",
    "selection",
    "remove",
    "renumber",
    "element",
  ].includes(profile);
  const isSupport = [
    "support",
    "spring",
    "rigid",
    "contact",
    "contactProperty",
  ].includes(profile);
  const sag = Math.min(110, Math.max(10, (v.sag ?? 1.2) * 35));
  return (
    <svg
      className="parameter-preview"
      viewBox="0 0 420 250"
      onClick={onPoint}
      role="img"
      aria-label="参数示意预览"
    >
      <defs>
        <pattern
          id={`preview-grid-${profile}`}
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path d="M20 0H0V20" fill="none" stroke="#e3ebf4" strokeWidth=".6" />
        </pattern>
      </defs>
      <rect width="420" height="250" fill="#f7f9fc" />
      <rect width="420" height="250" fill={`url(#preview-grid-${profile})`} />
      {thermal ? (
        <>
          {Array.from(
            { length: Math.min(12, Math.max(2, Math.round(v.bands || 6))) },
            (_, i) => {
              const count = Math.min(12, Math.max(2, Math.round(v.bands || 6)));
              return (
                <rect
                  key={i}
                  x={65 + i * 3}
                  y={70 + (i * 110) / count}
                  width={290 - i * 6}
                  height={110 / count}
                  fill={`hsl(${18 + (i * 190) / count} 65% 78%)`}
                  stroke="#fff"
                  strokeWidth="1"
                />
              );
            },
          )}
          <path
            d="M60 70h300l-35 110H95z"
            fill="none"
            stroke="#51687f"
            strokeWidth="1.7"
          />
          <text x="210" y="48" textAnchor="middle">
            上缘 {v.top ?? v.initial ?? 35} °C
          </text>
          <text x="210" y="209" textAnchor="middle">
            下缘 {v.bottom ?? 20} °C
          </text>
        </>
      ) : tendon ? (
        <>
          <path d="M35 100h350v28H35z" fill="#dce5ee" stroke="#92a9bf" />
          <path
            d={`M45 94Q210 ${94 + sag} 375 94`}
            fill="none"
            stroke="#2468c9"
            strokeWidth="2.4"
          />
          {Array.from(
            { length: Math.min(5, Math.max(1, v.count || 1)) },
            (_, i) => (
              <path
                key={i}
                d={`M45 ${94 + i * 4}Q210 ${94 + sag + i * 4} 375 ${94 + i * 4}`}
                fill="none"
                stroke="#2468c9"
                strokeWidth="1"
                opacity=".7"
              />
            ),
          )}
          <path
            d="M55 128v40m-10 0h20m290-40v40m-10 0h20"
            stroke="#8295a9"
            strokeWidth="2"
          />
          <text x="210" y="204" textAnchor="middle">
            L = {v.span ?? 100} m · 下弯 {v.sag ?? 1.2} m
          </text>
        </>
      ) : isNode ? (
        <>
          <path d="M55 178 360 65" stroke="#879bb0" strokeWidth="2" />
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i}>
              <circle
                cx={55 + i * 50}
                cy={178 - i * 18.5}
                r="5"
                fill={i === 3 ? "#2468c9" : "#fff"}
                stroke="#2468c9"
                strokeWidth="1.5"
              />
              <text x={55 + i * 50} y={200 - i * 18.5} textAnchor="middle">
                {i + 1}
              </text>
            </g>
          ))}
          <text x="210" y="42" textAnchor="middle">
            坐标及编号示意
          </text>
        </>
      ) : isSupport ? (
        <>
          <path d="M50 90h320v20H50z" fill="#dce5ee" stroke="#8295a9" />
          <path
            d="M110 110v26l-24 32h48l-24-32 M88 178h44 M90 178l-6 8m16-8-6 8m16-8-6 8m16-8-6 8m16-8-6 8 M300 110v15l-8 8 16 12-16 12 16 12-8 8v9 M280 186h40"
            fill="none"
            stroke="#2468c9"
            strokeWidth="2"
          />
          <text x="110" y="215" textAnchor="middle">
            约束
          </text>
          <text x="300" y="215" textAnchor="middle">
            连接
          </text>
        </>
      ) : (
        <>
          <path d="M40 144h340v23H40z" fill="#dce5ee" stroke="#92a9bf" />
          <path
            d="M65 168v30m-12 0h24m270-30v30m-12 0h24"
            stroke="#8295a9"
            strokeWidth="2"
          />
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`M${90 + i * 40} 66v60m-4-6 4 6 4-6`}
              fill="none"
              stroke="#2468c9"
              strokeWidth="1.6"
            />
          ))}
          <text x="210" y="42" textAnchor="middle">
            {v.value !== undefined
              ? `${v.value} · ${v.direction || "全局 Z"}`
              : "参数定义示意"}
          </text>
        </>
      )}
      {points.length > 0 && (
        <>
          <polyline
            points={points.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke="#e97857"
            strokeWidth="2"
          />
          {points.map((p, i) => (
            <circle
              key={i}
              cx={p[0]}
              cy={p[1]}
              r="4"
              fill="#fff"
              stroke="#e97857"
              strokeWidth="1.5"
            />
          ))}
        </>
      )}
    </svg>
  );
}

export function EngineeringDialog({
  inlineTarget,
  command,
  record,
  onClose,
  onSave,
  selected = 45,
  context: sourceContext,
}) {
  const [addedOptions,setAddedOptions]=useState({});
  const context={...sourceContext,cases:[...new Set([...(sourceContext?.cases||[]),...(addedOptions.case||[])])],groups:[...new Set([...(sourceContext?.groups||[]),...(addedOptions.group||[])])],boundaryGroups:[...new Set([...(sourceContext?.boundaryGroups||[]),...(addedOptions.boundaryGroup||[])])]};
  const [gravityRows,setGravityRows]=useState([]),[gravityKey,setGravityKey]=useState(null);
  const [operation,setOperation] = useState("添加");
  const [values, setValues] = useState({}),
    [name, setName] = useState(""),
    [error, setError] = useState(""),
    [file, setFile] = useState(null);
  const touched = useRef(new Set());
  useEffect(() => {
    if (command) {
      touched.current = new Set();
      setGravityRows([]);setGravityKey(null);setAddedOptions({});
      setValues({...defaultsFor(command, context),...record?.values});
      setOperation("添加");
      setName(record?.name || `${command.label} 01`);
      setError("");
      setFile(record?.file || null);
    }
  }, [command, record, context?.projectName]);
  useEffect(() => {
    if (!command || record || !context || touched.current.has("objects")) return;
    const f = schemaFor(command, context).find((x) => x.key === "objects");
    if (f) setValues((v) => (v.objects === f.value ? v : { ...v, objects: f.value }));
  }, [context?.objects, context?.nodesText]);
  if (!command) return null;
  const measure = command.profile === "measure";
  const importing = command.profile.startsWith("import");
  const stageGravity = (replace=false) => {
    const problem=validateValues(command,values,context);
    if(problem){setError(problem);return;}
    const row={id:replace?gravityKey:crypto.randomUUID(),commandId:command.id,name:name.trim()||command.label,values:{...values},updatedAt:new Date().toISOString()};
    setGravityRows(rows=>replace?rows.map(r=>r.id===gravityKey?row:r):[...rows,row]);setGravityKey(row.id);setError('');
  };
  const save = () => {
    if(command.profile==='gravity'&&gravityRows.length){
      const problem=validateValues(command,values,context);
      if(problem){setError(problem);return;}
      const nextRows=mergeSelectedGravityRow(gravityRows,gravityKey,name,values);
      onSave(nextRows);return;
    }
    const error = !name.trim()
      ? "请填写定义名称"
      : validateValues(command, values, context);
    if (error) {
      setError(error);
      return;
    }
    if (importing && !file) {
      setError("请选择参考文件");
      return;
    }
    onSave({
      operation,
      id: record?.id || crypto.randomUUID(),
      commandId: command.id,
      name: name.trim(),
      values,
      file,
      updatedAt: new Date().toISOString(),
    });
  };
  return (
    <DockDialog
      inlineTarget={inlineTarget}
      open
      centered
      width={850}
      className={`engineering-dialog ${FOCUSED_PROFILES.includes(command.profile)?"focused-dialog":""}`}
      title={
        <span className="engineering-dialog-title">
          <CommandIcon name={command.icon} />
          {command.label}
        </span>
      }
      onCancel={onClose}
      footer={null}
      destroyOnHidden
    >
      <div className="engineering-context">
        <span>
          {command.tab} / {command.group}
        </span>
        {context?.projectName && (
          <small className="engineering-project">当前工程：{context.projectName}</small>
        )}
        <Tag>参数草稿</Tag>
      </div>
      <div className="engineering-dialog-grid">
        <div className="engineering-form">
          <label className="vertical-field">
            定义名称
            <Input
              aria-label="定义名称"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <SchemaFields
            command={command}
            values={values}
            context={{...context,operation,setOperation,onAddOption:(k,n)=>setAddedOptions(x=>({...x,[k]:[...(x[k]||[]),n]}))}}
            onChange={(k, v) => {
              touched.current.add(k);
              setValues((x) => {
                const next={...x,[k]:v};
                if(command.profile==='beamLoad'&&k==='w1')next.value=v;
                if(command.profile==='rigid'&&k==='constraint'&&v!=='自定义')for(const key of ['DX','DY','DZ','RX','RY','RZ'])next[key]=v==='刚性'||({'XY 平面':['DX','DY','RZ'],'YZ 平面':['DY','DZ','RX'],'XZ 平面':['DX','DZ','RY']}[v]||[]).includes(key);
                return next;
              });
              setError("");
            }}
          />
          {importing && (
            <label className="reference-file">
              选择 {values.format || "参考"} 文件
              <input
                aria-label="选择参考文件"
                type="file"
                accept=".dxf,.json,.csv"
                onChange={async (e) => {
                  const f = e.target.files[0];
                  if (!f) return;
                  const text = await f.text();
                  setFile({
                    name: f.name,
                    size: f.size,
                    preview: text.slice(0, 1200),
                  });
                }}
              />
              {file && (
                <span>
                  {file.name} · {(file.size / 1024).toFixed(1)} KB
                </span>
              )}
            </label>
          )}
        </div>
        <aside className="engineering-preview">
          <div className="preview-label">
            {measure ? "节点距离" : "示意预览"}
            <span>示例模型</span>
          </div>
          <ParameterPreview profile={command.profile} values={values} />
          {measure ? (
            <div className="measurement-value">
              {Number.isFinite(values.first) && Number.isFinite(values.last)
                ? Math.abs(values.last - values.first).toFixed(3)
                : "—"}{" "}
              <small>m</small>
              <p>示例节点沿 X 轴等间距 1 m 排列</p>
            </div>
          ) : (
            <p>
              {command.description ||
                "设置参数并保存，稍后可在“参数定义”中继续编辑。"}
              {importing
                ? " 文件作为参考保存；不会自动转换或覆盖当前模型。"
                : ""}
            </p>
          )}
          <div className="engineering-selection">
            当前选择 <b>梁单元 {selected || "—"}</b>
          </div>
        </aside>
      </div>
      {measure && inlineTarget && (
        <div className="measurement-value">
          {Number.isFinite(values.first) && Number.isFinite(values.last)
            ? Math.abs(values.last - values.first).toFixed(3)
            : "—"}{" "}
          <small>m</small>
          <p>示例节点沿 X 轴等间距 1 m 排列</p>
        </div>
      )}
      {error && (
        <div role="alert" className="field-error">
          {error}
        </div>
      )}
      {command.profile==='gravity'&&<div className="gravity-draft-table">
        <div style={{display:'flex',gap:6,marginBottom:8}}><Button size="small" onClick={()=>stageGravity()}>添加到表格</Button><Button size="small" disabled={!gravityKey} onClick={()=>stageGravity(true)}>修改</Button><Button size="small" danger disabled={!gravityKey} onClick={()=>{setGravityRows(rows=>rows.filter(r=>r.id!==gravityKey));setGravityKey(null)}}>删除</Button></div>
        <Table size="small" rowKey="id" pagination={false} scroll={{x:330,y:160}} dataSource={gravityRows} locale={{emptyText:'添加后在此暂存，应用时保存参数草稿'}} rowSelection={{type:'radio',selectedRowKeys:gravityKey?[gravityKey]:[],onChange:keys=>{setGravityKey(keys[0]);const r=gravityRows.find(r=>r.id===keys[0]);if(r){setValues({...r.values});setName(r.name)}}}} columns={[{title:'工况',render:(_,r)=>r.values.case},...['gx','gy','gz'].map((k,i)=>({title:['X','Y','Z'][i],render:(_,r)=>r.values[k]})),{title:'组',render:(_,r)=>r.values.group}]}/>
      </div>}
      {command.tab === "荷载" && !FOCUSED_PROFILES.includes(command.profile) && (
        <div className="load-operation">
          <span>操作</span>
          <Radio.Group
            value={operation}
            onChange={(e) => setOperation(e.target.value)}
            optionType="button"
            size="small"
            options={["添加", "替换", "删除"]}
          />
        </div>
      )}
      <div className="engineering-dialog-footer">
        <span>
          {command.profile === "selection"
            ? "按编号范围选择当前模型中的单元。"
            : "保存参数定义；几何生成与求解待接入。"}
        </span>
        <Button onClick={onClose}>取消</Button>
        <Button type="primary" onClick={save}>
          {command.profile === "selection" ? "选中范围" : FOCUSED_PROFILES.includes(command.profile) || command.tab === "荷载" ? "应用" : "保存参数草稿"}
        </Button>
      </div>
    </DockDialog>
  );
}

export function DefinitionsManager({
  open,
  records,
  onClose,
  onEdit,
  onDelete,
  onExport,
  onImport,
  onNew,
}) {
  const [query, setQuery] = useState("");
  const filtered = records.filter(
    (r) => r.name.includes(query) || byId[r.commandId]?.label.includes(query),
  );
  return (
    <Modal
      open={open}
      centered
      title="参数定义"
      width={850}
      onCancel={onClose}
      footer={null}
    >
      <div className="definitions-toolbar">
        <Input
          placeholder="搜索定义名称…"
          aria-label="搜索参数定义"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <label className="definition-import">
          导入定义
          <input
            type="file"
            aria-label="导入参数定义"
            accept=".json"
            onChange={async (e) => {
              const f = e.target.files[0];
              if (f) onImport(await f.text());
              e.target.value = "";
            }}
          />
        </label>
        <Button
          icon={<CommandIcon name="export" />}
          disabled={!records.length}
          onClick={onExport}
        >
          导出定义
        </Button>
        <Button type="primary" onClick={onNew}>
          新建定义
        </Button>
      </div>
      <div className="definitions-table">
        <table>
          <thead>
            <tr>
              <th>名称</th>
              <th>功能</th>
              <th>模块</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td>
                  <CommandIcon name={byId[r.commandId]?.icon || "property"} />
                  {r.name}
                </td>
                <td>{byId[r.commandId]?.label}</td>
                <td>{byId[r.commandId]?.tab}</td>
                <td>
                  <span className="draft-status">参数草稿</span>
                </td>
                <td>
                  <Button type="link" size="small" onClick={() => onEdit(r)}>
                    编辑
                  </Button>
                  <Popconfirm
                    title="删除该参数草稿？"
                    onConfirm={() => onDelete(r.id)}
                    okText="删除"
                    cancelText="取消"
                  >
                    <Button type="link" danger size="small">
                      删除
                    </Button>
                  </Popconfirm>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && <Empty description="暂无参数定义" />}
      </div>
      <div className="command-center-foot">
        {records.length} 项定义<span>草稿通过本管理器单独导出，与工程数据分开保存</span>
      </div>
    </Modal>
  );
}

export function DisplayDialog({ open, onClose, value, onChange, engineeringProject=false, panel="options" }) {
  return (
    <Modal
      open={open}
      centered
      title={panel==="settings"?"显示设置":"显示选项"}
      width={480}
      onCancel={onClose}
      footer={
        <Button type="primary" onClick={onClose}>
          完成
        </Button>
      }
    >
      <div className="display-options">
        {panel==='settings'?<><label>单元线颜色<input type="color" aria-label="单元线颜色" value={value.lineColor||'#4b779b'} onChange={e=>onChange({...value,lineColor:e.target.value})}/></label><label>单元线宽<InputNumber aria-label="单元线宽" min={1} max={6} value={value.lineWidth||1} onChange={n=>onChange({...value,lineWidth:n||1})}/> px</label><label>节点颜色<input type="color" aria-label="节点颜色" value={value.nodeColor||'#7392ad'} onChange={e=>onChange({...value,nodeColor:e.target.value})}/></label><label>节点尺寸<InputNumber min={1} max={12} value={value.nodeSize||3} onChange={n=>onChange({...value,nodeSize:n||3})}/> px</label><Button onClick={()=>onChange({...value,lineColor:'#4b779b',nodeColor:'#7392ad',nodeSize:3,lineWidth:1})}>恢复默认样式</Button></>:<>

        <label>
          显示模式
          <Select
            disabled={engineeringProject} aria-label="显示模式"
            value={engineeringProject?"wireframe":value.wireframe ? "wireframe" : "solid"}
            onChange={(v) =>
              onChange({ ...value, wireframe: v === "wireframe" })
            }
            options={[
              { value: "solid", label: "实体着色" },
              { value: "wireframe", label: "线模型（非截面实体）" },
            ]}
          />
        </label>
        {[
          ...(!engineeringProject?[["mesh", "单元边线"]]:[]),
          ["nodes", "节点符号"],
          ["supports", "约束位置符号"],
          ["loads", "荷载位置与节点力方向"],
          ...(engineeringProject
            ? [
                ["nodeLabels", "节点编号"],
                ["elementLabels", "单元编号"],
                ["origin", "模型原点标记（轻量 XYZ，与角落朝向指示不同）"],
                ["corner", "角落方向指示（随视角变化，非模型原点）"],
              ]
            : []),
        ].map(([k, label]) => (
          <Checkbox
            key={k}
            checked={!!value[k]}
            onChange={(e) => onChange({ ...value, [k]: e.target.checked })}
          >
            {label}
          </Checkbox>
        ))}
        {engineeringProject && (
          <small className="display-helper">
            高密度时仅显示选中对象编号，放大后显示更多。
          </small>
        )}
      </>}
      </div>
    </Modal>
  );
}

export function ModuleWorkbench({
  module,
  onClose,
  onCommand,
  onSave,
  records,
  onExport,
}) {
  const profile = module === "预应力" ? "tendon" : "isotherm";
  const base =
    byId[module === "预应力" ? "m-tendon-position" : "m-isotherm-settings"];
  const [values, setValues] = useState({}),
    [points, setPoints] = useState([]),
    [drawing, setDrawing] = useState(false),
    [changed, setChanged] = useState(false),
    [error, setError] = useState("");
  const [activeRecord, setActiveRecord] = useState(null);
  const [confirm, confirmHolder] = Modal.useModal();
  useEffect(() => {
    if (module) {
      const previous = records.findLast((r) => r.commandId === base.id);
      setActiveRecord(previous || null);
      setValues(previous?.values || defaultsFor(base));
      setPoints(previous?.points || []);
      setChanged(false);
      setDrawing(false);
      setError("");
    }
  }, [module]);
  if (!module) return null;
  const exit = () => {
    if (!changed) {
      onClose();
      return;
    }
    confirm.confirm({
      centered: true,
      title: "放弃未保存的参数？",
      content: "当前参数和控制点尚未保存为定义。",
      okText: "放弃并退出",
      cancelText: "继续编辑",
      okButtonProps: { danger: true },
      onOk: onClose,
    });
  };
  const command = (action) => {
    const c = byId[action.replace("ledger:", "")];
    if (c.id.endsWith("-select")) {
      setDrawing(false);
      return;
    }
    if (c.id.endsWith("-draw")) {
      setDrawing(true);
      return;
    }
    if (c.profile === "export") {
      onExport();
      return;
    }
    onCommand(c);
  };
  const save = () => {
    const error = validateValues(base, values);
    if (error) {
      setError(error);
      return;
    }
    const record = {
      id: activeRecord?.id || crypto.randomUUID(),
      commandId: base.id,
      name:
        activeRecord?.name ||
        `${module}设计 ${records.filter((r) => r.commandId === base.id).length + 1}`,
      values,
      points,
      updatedAt: new Date().toISOString(),
    };
    onSave(record);
    setActiveRecord(record);
    setChanged(false);
  };
  return (
    <Modal
      open
      centered
      width="min(1160px, calc(100vw - 48px))"
      title={
        <span className="engineering-dialog-title">
          <CommandIcon name={base.icon} />
          {module}设计 <Tag>参数草稿</Tag>
        </span>
      }
      onCancel={exit}
      footer={null}
      className="module-workbench"
      destroyOnHidden
    >
      {confirmHolder}
      <div className="module-ribbon">
        {ribbonFor(module).map(([g, items]) => (
          <div className="ribbon-group" key={g}>
            {items.map(([icon, label, action]) => (
              <button
                key={action}
                title={label}
                aria-label={label}
                onClick={() => command(action)}
              >
                <CommandIcon name={icon} />
              </button>
            ))}
          </div>
        ))}
        <Button type="primary" onClick={save}>
          保存定义
        </Button>
      </div>
      <div className="module-editor">
        <aside>
          <h4>{module === "预应力" ? "钢束参数" : "温度分布"}</h4>
          <SchemaFields
            command={base}
            values={values}
            onChange={(k, v) => {
              setValues((x) => {
                const next={...x,[k]:v};
                if(command.profile==='beamLoad'&&k==='w1')next.value=v;
                if(command.profile==='rigid'&&k==='constraint'&&v!=='自定义')for(const key of ['DX','DY','DZ','RX','RY','RZ'])next[key]=v==='刚性'||({'XY 平面':['DX','DY','RZ'],'YZ 平面':['DY','DZ','RX'],'XZ 平面':['DX','DZ','RY']}[v]||[]).includes(key);
                return next;
              });
              setChanged(true);
            }}
          />
          {error && <div className="field-error">{error}</div>}
          <p className="muted">
            修改参数实时更新示意图。绘制工具可添加控制点。
          </p>
          <Button
            disabled={!points.length}
            onClick={() => {
              setPoints([]);
              setChanged(true);
            }}
          >
            清除控制点
          </Button>
        </aside>
        <section className={drawing ? "drawing" : ""}>
          <div className="preview-label">
            {module === "预应力" ? "钢束立面" : "截面温度分布"}
            <span>{drawing ? "绘制模式 · 点击添加控制点" : "参数示意"}</span>
          </div>
          <ParameterPreview
            profile={profile}
            values={values}
            points={points}
            onPoint={
              drawing
                ? (e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const matrix = e.currentTarget.getScreenCTM();
                    const p = new DOMPoint(
                      e.clientX,
                      e.clientY,
                    ).matrixTransform(matrix.inverse());
                    setPoints((a) => [
                      ...a,
                      [Math.round(p.x), Math.round(p.y)],
                    ]);
                    setChanged(true);
                  }
                : undefined
            }
          />
          <div className="module-status">
            {points.length} 个控制点
            <span>{changed ? "参数待保存" : "参数已就绪"}</span>
          </div>
        </section>
      </div>
      <div className="engineering-dialog-footer">
        <span>示意图用于交互预览，保存为参数定义。</span>
        <Button danger onClick={exit}>
          退出{module}
        </Button>
        <Button type="primary" onClick={save}>
          保存定义
        </Button>
      </div>
    </Modal>
  );
}
