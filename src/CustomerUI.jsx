import {VIEW_ARROW_PATH,VIEW_ARROW_ROTATIONS} from "./view-navigation";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Modal, Button, Input, Select, Tooltip, Tree, Empty } from "antd";
import { Chevron } from "./Chevron";
import {validProjectSelection} from "./project-selection";
import { parseIdExpression, formatIdExpression } from "./interaction";

export function DockDialog({
  inlineTarget,
  children,
  title,
  onCancel,
  open,
  ...props
}) {
  if (!inlineTarget)
    return (
      <Modal {...props} open={open} title={title} onCancel={onCancel}>
        {children}
      </Modal>
    );
  if (!open) return null;
  return createPortal(
    <section className={`docked-form ${props.className || ""}`}>
      <header>
        <b>{title}</b>
        <button aria-label="关闭编辑" onClick={onCancel}>
          ×
        </button>
      </header>
      {children}
    </section>,
    inlineTarget,
  );
}
function IdField({ label, ids, max, validIds, active, onTarget, onSelect }) {
  const [text, setText] = useState(formatIdExpression(ids)),
    [error, setError] = useState("");
  useEffect(() => {
    setText(formatIdExpression(ids));
    setError("");
  }, [ids]);
  const apply = () => {
    try {
      onSelect(validIds?validProjectSelection(text,validIds):parseIdExpression(text, max));
      onTarget();
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <div className="id-field">
      <Button type={active ? "primary" : "default"} onClick={onTarget}>
        {label}
      </Button>
      <Input
        aria-label={`${label} ID`}
        value={text}
        placeholder={validIds?`ID ${Math.min(...validIds)}–${Math.max(...validIds)}`:`ID 1–${max}`}
        onChange={(e) => setText(e.target.value)}
        onPressEnter={apply}
        status={error ? "error" : undefined}
      />
      <Tooltip title="应用 ID 选择">
        <Button aria-label={`应用${label} ID`} onClick={apply}>
          ↵
        </Button>
      </Tooltip>
      {error && (
        <span role="alert" className="id-error">
          {error}
        </span>
      )}
    </div>
  );
}
export function StageSelectionBar({
  stages,
  index,
  onStage,
  onManage,
  nodeIds,
  elementIds,
  target,
  onTarget,
  onNodes,
  onElements,
  validNodeIds,validElementIds,
}) {
  return (
    <div className="stage-selection-bar">
      <div className="stage-picker">
        <Button onClick={onManage}>施工阶段</Button>
        <Button
          aria-label="上一施工阶段"
          disabled={!stages.length || index === 0}
          onClick={() => onStage(index - 1)}
        >
          <Chevron dir="left" />
        </Button>
        <Select
          placeholder="未定义阶段" disabled={!stages.length} aria-label="当前施工阶段"
          value={index}
          onChange={onStage}
          options={stages.map((s, i) => ({ value: i, label: s }))}
        />
        <Button
          aria-label="下一施工阶段"
          disabled={!stages.length || index === stages.length - 1}
          onClick={() => onStage(index + 1)}
        >
          <Chevron dir="right" />
        </Button>
      </div>
      <IdField
        label="节点"
        max={101} validIds={validNodeIds}
        ids={nodeIds}
        active={target === "node"}
        onTarget={() => onTarget("node")}
        onSelect={onNodes}
      />
      <IdField
        label="单元"
        max={100} validIds={validElementIds}
        ids={elementIds}
        active={target === "element"}
        onTarget={() => onTarget("element")}
        onSelect={onElements}
      />
    </div>
  );
}
const leaves = (names, prefix) =>
  names.map((title, i) => ({ title, key: prefix + "-" + i }));
export function ProjectBrowser({
  value,
  onChange,
  onItem,
  onTable,
  selectedIds,
  nodeIds,
  definitions,
  empty,
  material,
}) {
  const [query, setQuery] = useState("");
  const trees = {
    表格: [
      {
        title: "结构表格",
        key: "table-structure",
        children: [
          { title: "节点（101）", key: "nodes" },
          { title: "单元（100）", key: "elements" },
          {
            title: "属性",
            key: "table-properties",
            children: leaves(["材料", "截面", "板厚"], "property"),
          },
          {
            title: "边界条件",
            key: "table-boundary",
            children: leaves(["支承", "弹性连接"], "boundary"),
          },
          { title: "质量", key: "mass" },
          { title: "静力荷载", key: "loads" },
        ],
      },
      {
        title: "结果表格",
        key: "results",
        children: leaves(["内力", "位移", "反力"], "result"),
      },
      { title: "设计表格", key: "design" },
      { title: "查询表格", key: "query" },
    ],
    工作: [
      {
        title: "连续梁桥.bridge",
        key: "project",
        children: [
          {
            title: "结构",
            key: "structure",
            children: [
              { title: "节点（101）", key: "nodes" },
              { title: "单元（100）", key: "elements" },
            ],
          },
          {
            title: "属性",
            key: "properties",
            children: leaves(
              [`材料 · ${material || "C50 混凝土"}`, "截面 · 箱梁 01", "板厚"],
              "property",
            ),
          },
          { title: "张拉钢束", key: "tendons" },
          {
            title: "静力荷载",
            key: "loads",
            children: leaves(["恒载", "活载"], "loadcase"),
          },
          { title: `参数定义（${definitions.length}）`, key: "definitions" },
        ],
      },
    ],
    分组: [
      {
        title: "结构组",
        key: "structure-groups",
        children: [
          { title: "节点组 · 全部节点", key: "node-group" },
          { title: "单元组 · 主梁", key: "element-group" },
        ],
      },
      {
        title: "边界组",
        key: "boundary-groups",
        children: [{ title: "支承", key: "boundary-0" }],
      },
      {
        title: "荷载组",
        key: "load-groups",
        children: leaves(["恒载", "活载"], "loadcase"),
      },
    ],
  };
  const filter = (nodes) =>
    nodes.flatMap((n) => {
      const children = n.children ? filter(n.children) : undefined;
      return !query || n.title.includes(query) || children?.length
        ? [{ ...n, children }]
        : [];
    });
  return (
    <div className="project-browser">
      <div className="project-subtabs">
        {["表格", "工作", "分组", "计算书"].map((t) => (
          <button
            key={t}
            className={value === t ? "active" : ""}
            onClick={() => onChange(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {empty ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="尚未打开项目"
        />
      ) : value === "计算书" ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={false} style={{visibility:"hidden"}}
        />
      ) : (
        <>
          <Input.Search
            aria-label="搜索项目菜单"
            placeholder="搜索名称或类型"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Tree
            key={value + query}
            defaultExpandAll
            blockNode
            showLine={{ showLeafIcon: false }}
            treeData={filter(trees[value])}
            onDoubleClick={(event,node)=>{if(value==="表格" && !node.children?.length)onTable(node.key)}}
            onSelect={(keys, info) => {
              if (value !== "表格" && !info.node.children?.length) onItem(keys[0]);
            }}
          />
        </>
      )}
      <div className="project-selection">
        <b>当前选择</b>
        <span>
          节点 {nodeIds.length} · 单元 {selectedIds.length}
        </span>
        <small>
          {formatIdExpression(nodeIds.length ? nodeIds : selectedIds) ||
            "未选择对象"}
        </small>
      </div>
    </div>
  );
}
const views = [
  ["iso-left", "左轴测"],
  ["top", "顶视"],
  ["iso-right", "右轴测"],
  ["left-view", "左视"],
  ["iso", "轴测"],
  ["right-view", "右视"],
  ["front", "前视"],
  ["bottom", "底视"],
  ["back", "后视"],
];
function ViewDirectionGlyph({ id }) {
 if(id==='iso')return <svg viewBox="0 0 24 24" aria-hidden="true"><text className="view-center-label" x="12" y="15.8" textAnchor="middle" textLength="21" lengthAdjust="spacingAndGlyphs">TOP</text></svg>;
 return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={VIEW_ARROW_PATH} transform={`rotate(${VIEW_ARROW_ROTATIONS[id]} 12 12)`}/></svg>;
}
export function NineViews({ active, onView }) {
  function moveFocus(event, index) {
    const offsets = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3};
    let next = event.key === 'Home' ? 0 : event.key === 'End' ? 8 : index + offsets[event.key];
    if (!Number.isFinite(next)) return;
    event.preventDefault();
    const buttons = event.currentTarget.parentElement.querySelectorAll('button');
    buttons[(next + 9) % 9]?.focus();
  }
  return (
    <div className="nine-views view-navigator" role="group" aria-label="标准视图导航">
      <div className="view-nav-grid">
        {views.map(([id, label], index) => (
          <Tooltip key={id} title={`切换到${label}视角`} mouseEnterDelay={0.35}>
            <button type="button" className={`view-nav-button view-nav-${id} ${active === id ? 'active' : ''}`}
              aria-label={`切换${label}视角`} aria-pressed={active === id}
              onKeyDown={event => moveFocus(event,index)} onClick={() => onView?.(id)}>
              <ViewDirectionGlyph id={id}/>
            </button>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}
