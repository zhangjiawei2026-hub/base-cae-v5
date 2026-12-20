import {OverflowStrip} from "./OverflowStrip";
import {ribbonColumns} from './ribbon-layout';
import {ribbonDropdownState} from './ribbon-state';
import {SelectionDialog} from './SelectionDialog';
import {DesignReview} from './DesignReview';
import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  ConfigProvider,
  Button,
  Input,
  InputNumber,
  Select,
  Tree,
  Tabs,
  Tooltip,
  Splitter,
  Modal,
  Progress,
  Checkbox,
  Tag,
  Empty,
  Dropdown,
  Alert,
  Descriptions,
  Radio,
  message,
} from "antd";
import * as I from "@ant-design/icons";
import { Bridge } from "./Bridge";
import {
  normalizeIds,
  formatIds,
  sameSelection,
  resolveAiTargets,
} from "./interaction";
import { CommandIcon, hasCommandIcon, GlyphDefs, AiHero } from "./CommandIcon";
import { COMMANDS, byId, ribbonFor } from "./ledger/commands";
import { validateValues } from "./ledger/schemas";
import {
  CommandCenter,
  EngineeringDialog,
  DefinitionsManager,
  DisplayDialog,
  ModuleWorkbench,
} from "./ledger/CommandCenter";
import {
  DEFAULT_SECTION,
  validateSection,
  sampleValue,
  resultUnit,
  resultColor,
  resultLegend,
  filterTree,
} from "./model";
import {
  DockDialog,
  ProjectBrowser,
  StageSelectionBar,
  NineViews,
} from "./CustomerUI";
import { formatIdExpression } from "./interaction";
import { EditableModelTable, MaterialManager, VisualSamples } from "./VideoUI";
import baseProjects from './engineering-projects.json';
import { BRAND_BLUE } from './brand';
import {ProjectCanvas} from './ProjectCanvas';
import {ProjectTree,ProjectTable,SourceDialog,ProjectObjectEditor} from './ProjectData';
import {TABLE_NAMES,editProjectCell,referenceIssues,visibleProject} from './project-model';
import {MaterialSectionManager} from './Managers';
import {ProjectOpenDialog,ProjectNewDialog,MeasureDialog} from './ProjectDialogs';
import {SideDock} from './SideDock';
import {Chevron} from './Chevron';
import {PostPanel} from './PostPanel';
import ResultLegend from './ResultLegend';
import {elementValues,unitFor,symbolFor} from './result-scale';
import {bridgeExportName,bridgeExportText,DRAFT_EXPORT_NAME,draftExportText,postCsv} from './export-files';
import logo from "./assets/logo-mark.svg";
import wordmark from "./assets/logo-words.svg";
const ICONS = {
  node: "PlusOutlined",
  cube: "CodeSandboxOutlined",
  shape: "BlockOutlined",
  copy: "CopyOutlined",
  delete: "DeleteOutlined",
  material: "BuildOutlined",
  section: "ColumnWidthOutlined",
  thickness: "VerticalAlignMiddleOutlined",
  property: "ProfileOutlined",
  boundary: "VerticalAlignBottomOutlined",
  spring: "SlidersOutlined",
  contact: "DeploymentUnitOutlined",
  mesh: "RadarChartOutlined",
  check: "ApartmentOutlined",
  run: "CaretRightOutlined",
  open: "FolderOpenOutlined",
  save: "SaveOutlined",
  new: "FileAddOutlined",
  undo: "UndoOutlined",
  redo: "RedoOutlined",
  settings: "SettingOutlined",
  load: "ArrowDownOutlined",
  chart: "LineChartOutlined",
  export: "ExportOutlined",
  eye: "EyeOutlined",
  layout: "LayoutOutlined",
  ai: "RobotOutlined",
  zoomIn: "ZoomInOutlined",
  zoomOut: "ZoomOutOutlined",
  select: "SelectOutlined",
  pan: "DragOutlined",
  rotate: "SyncOutlined",
  fit: "FullscreenOutlined",
  close: "CloseOutlined",
  help: "QuestionCircleOutlined",
  info: "InfoCircleFilled",
  warning: "WarningFilled",
  error: "CloseCircleFilled",
  grid: "TableOutlined",
  python: "CodeOutlined",
  edit: "EditOutlined",
};
// 快捷工具条「选择方式」分裂按钮菜单：[action, label, icon]。前四项是持续模式（选中后主按钮图标跟随切换），
// 后四项是一次性动作（执行后主按钮自动回到当前持续模式图标）。
const SELECT_MENU_ITEMS=[
 ['select-element','点选单元','select'],
 ['node-selection','点选节点','node'],
 ['range-select','框选','boxSelect'],
 ['polygon-select','多边形选','polygon'],
 ['cross-select','交叉线选择','crossSelect'],
 ['point-deselect','点选取消','deselect'],
 ['box-deselect','框选取消','boxDeselect'],
 ['select-property','按属性选择','property'],
 ['select-position','按位置选择','axes'],
 ['previous-selection','前次选择','historySelect'],
 ['clear-selection','解除选择','deselect'],
];
const selectionTools = ['cross-select', 'point-deselect', 'box-deselect'];
function Icon({ name, ...props }) {
  if (hasCommandIcon(name)) return <CommandIcon name={name} {...props} />;
  const C = I[ICONS[name] || name] || I.AppstoreOutlined;
  return <C {...props} />;
}
const MENUS = [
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
  "特色",
  "工具",
];
const time = () => new Date().toLocaleTimeString("zh-CN", { hour12: false });
const initialLogs = [
  {
    id: 1,
    time: "10:24:17",
    type: "info",
    text: "示例项目 连续梁桥.bridge 已打开。",
  },
  {
    id: 2,
    time: "10:24:21",
    type: "warning",
    text: "单元 45 的网格长宽比偏大，请检查。",
  },
  {
    id: 3,
    time: "10:24:26",
    type: "info",
    text: "已加载交互示例：100 个梁单元。分析结果为演示数据。",
  },
];
const scriptDefault =
  '# 示例脚本（仅预览，不执行 Python）\nmodel = project.current_model()\nselection = model.elements[21:41]\nselection.add_uniform_load(direction="Z", value=-30.0)\nprint("已生成 20 个单元的荷载建议")';
function download(name, data, type = "application/json") {
  const b = new Blob([data], { type });
  const u = URL.createObjectURL(b);
  const a = document.createElement("a");
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
export function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          // 品牌蓝单一来源：src/brand.js 的 BRAND_BLUE。与 revision-v5.css 的 --brand 同步替换
          colorPrimary: BRAND_BLUE,
          // Dark brand blue derives a grey primary palette in AntD; pin every list state.
          colorPrimaryBg: "#edf4fe",
          colorPrimaryBgHover: "#edf4fe",
          controlItemBgHover: "#edf4fe",
          controlItemBgActive: "#edf4fe",
          controlItemBgActiveHover: "#edf4fe",
          controlItemBgActiveDisabled: "#f8fafc",
          colorBgTextHover: "#edf4fe",
          colorBgTextActive: "#edf4fe",
          colorTextDisabled: "#94a3b8",
          colorError: "#c5464a",
          colorErrorBg: "#fff1f0",
          colorText: "#1f1f1f",
          colorTextSecondary: "#595959",
          // 品牌色板（05-原始资料/品牌色板-PPT主题.png）要求中英文均为微软雅黑；
          // -apple-system 置前保持 macOS 预览不变，Windows 目标平台落到微软雅黑
          fontFamily:
            '-apple-system,BlinkMacSystemFont,"Microsoft YaHei","PingFang SC","Segoe UI",sans-serif',
          fontSize: 13,
          borderRadius: 4,
          controlHeight: 30,
        },
        components: {
          Tree: { titleHeight: 25, nodeSelectedBg: "#edf4fe", nodeSelectedColor: BRAND_BLUE },
          Select: { optionSelectedBg: "#edf4fe", optionActiveBg: "#edf4fe", optionSelectedColor: BRAND_BLUE },
          Menu: {
            itemSelectedBg: "#edf4fe", itemActiveBg: "#edf4fe", itemHoverBg: "#edf4fe",
            itemSelectedColor: BRAND_BLUE, itemHoverColor: BRAND_BLUE,
            dangerItemColor: "#c5464a", dangerItemHoverColor: "#c5464a",
            dangerItemSelectedColor: "#c5464a", dangerItemSelectedBg: "#fff1f0", dangerItemActiveBg: "#fff1f0",
          },
          Table: { rowSelectedBg: "#edf4fe", rowSelectedHoverBg: "#edf4fe", rowHoverBg: "#edf4fe" },
          Tabs: { horizontalItemGutter: 24 },
          Button: { defaultShadow: "none", primaryShadow: "none" },
          Splitter: { splitBarSize: 5 },
          Modal: { titleFontSize: 16 },
        },
      }}
    >
      <Workspace />
    </ConfigProvider>
  );
}
function Workspace() {
  const [iconTone,setIconTone]=useState(import.meta.env.VITE_ICON_TONE === 'accent' ? 'accent' : 'blue');
  // 图标配色方案同步到 body：antd 下拉菜单/弹窗 portal 到 body，accent 方案需覆盖 portal 内的图标
  useEffect(()=>{document.body.classList.toggle('icon-accent',iconTone==='accent');return()=>document.body.classList.remove('icon-accent')},[iconTone]);
  // 下拉展开状态：展开时箭头翻转（chevron down→up），收起恢复
  const [quickSelOpen,setQuickSelOpen]=useState(false),[quickMeasureOpen,setQuickMeasureOpen]=useState(false),[layoutOpen,setLayoutOpen]=useState(false),[ribbonOpen,setRibbonOpen]=useState({});
  const [ribbonChoices,setRibbonChoices]=useState({});
  const [selectionDialog,setSelectionDialog]=useState(null),[displayPanel,setDisplayPanel]=useState('options'),[activeView,setActiveView]=useState('front');
  const [msg, contextHolder] = message.useMessage();
  const [modal, modalHolder] = Modal.useModal();
  const [tab, setTab] = useState("节点/单元"),
    [section, setSection] = useState({ ...DEFAULT_SECTION }),
    [draft, setDraft] = useState({ ...DEFAULT_SECTION }),
    [selected, setSelected] = useState(45),
    [treeKey, setTreeKey] = useState("section"),
    [query, setQuery] = useState(""),
    [expanded, setExpanded] = useState([
      "project",
      "geometry",
      "materials",
      "sections",
      "boundary",
      "loads",
      "analysis",
    ]),
    [resultExpanded, setResultExpanded] = useState(["results"]),
    [treeMode, setTreeMode] = useState("模型树"),
    [propertyTab, setPropertyTab] = useState("属性编辑");
  const [projects,setProjects]=useState(baseProjects);
  const [projectIndex,setProjectIndex]=useState(0);
  const [projectCopies,setProjectCopies]=useState(()=>baseProjects.map(p=>p.model));
  const project=projects[projectIndex], projectModel=projectCopies[projectIndex];
  const allElementIds=projectModel.elements.map(e=>e.id),allNodeIds=projectModel.nodes.map(n=>n.id);
  const [sourceDialog,setSourceDialog]=useState(null),[projectCase,setProjectCase]=useState('all');
  const sessionCache=useRef({});
  function replaceProjectModel(model){setProjectCopies(v=>v.map((m,i)=>i===projectIndex?model:m))}
  function editCell(kind,id,field,value){try {const model=editProjectCell(projectModel,kind,id,field,value);commit({projectModel:model},`已修改${TABLE_NAMES[kind]} ${id} 的 ${field}；可撤销。`);return true}catch(e){msg.warning(e.message);return false}}
  function selectTableRow(kind,row){setActiveRow({kind,id:row.id});if(kind==='nodes'){chooseTarget('node');canvasNodes([row.id])}else if(kind==='elements'||row.elementId!=null){setNodeIds([]);selectRange([kind==='elements'?row.id:row.elementId]);chooseTarget('element')}else if(row.nodeId!=null){chooseTarget('node');canvasNodes(allNodeIds.includes(row.nodeId)?[row.nodeId]:[])}}
  function switchProject(i,nameOverride){
    sessionCache.current[projectIndex]={history,future,dirty,draftDirty,definitions,openTables,dataTable,hiddenIds,selectedIds,nodeIds,stageIndex,projectCase};
    const next=sessionCache.current[i]||{};
    setProjectIndex(i);setSelectedIds(next.selectedIds||[]);setNodeIds(next.nodeIds||[]);setHiddenIds(next.hiddenIds||[]);setHistory(next.history||[]);setFuture(next.future||[]);setDefinitions(next.definitions||[]);setDirty(next.dirty||false);setDraftDirty(next.draftDirty||false);setOpenTables(next.openTables||[]);setDataTable(next.dataTable||null);setStageIndex(next.stageIndex??0);setProjectCase(next.projectCase||'all');setSourceDialog(null);setOpenDlg(null);setManagerKind(null);setPost(null);setActiveRow(null);setDialog(null);clearAllEdits();setResult(false);setHasResult(false);setMode('model');setEmpty(false);setPreviousIds([]);setPreviousNodeIds([]);setAppendSelection(false);setRibbonOpen({});setRibbonChoices({});setQuickMeasureOpen(false);setQuickSelOpen(false);setTool("rotate");setSelectionTarget("element");resetAi();setDisplay(v=>({...v,loads:false}));log(`已切换至 ${nameOverride||projects[i].name}；同一工作台，未执行求解。`);
  }
  function importProject(parsed){
    const idx=projects.length;
    setProjects(v=>[...v,parsed]);
    setProjectCopies(v=>[...v,parsed.model]);
    switchProject(idx,parsed.name);
    log(`已导入工程文件 ${parsed.name}（${parsed.model.nodes.length} 节点、${parsed.model.elements.length} 单元）；仅在本页读取，原文件未改动。`);
  }
  function assignSource(type,id){const field=type==='materialPresets'?'materialPresetId':'sectionPresetId';commit({projectModel:{...projectModel,elements:projectModel.elements.map(e=>selectedIds.includes(e.id)?{...e,[field]:id}:e)}},`已指派${TABLE_NAMES[type]} ${id} 至 ${selectedIds.length} 个单元；不改变线模型显示。`)}
  const [ai, setAi] = useState(false),
    [left, setLeft] = useState(true),
    [info, setInfo] = useState(true),
    [grid, setGrid] = useState(false),
    [dirty, setDirty] = useState(false),
    [empty, setEmpty] = useState(false),
    [load, setLoad] = useState(null),
    [result, setResult] = useState(false),
    [resultType, setResultType] = useState("内力"),
    [loadCase, setLoadCase] = useState("恒载"),
    [legend, setLegend] = useState(true),
    [labels, setLabels] = useState(true),
    [progress, setProgress] = useState(null),
    [logs, setLogs] = useState([{id:1,time:time(),type:"info",text:"DT(2).bridge 已读取；编辑与显示操作不执行求解。"}]),
    [logTab, setLogTab] = useState("信息"),
    [dialog, setDialog] = useState(null),
    [mode, setMode] = useState("model"),
    [error, setError] = useState(""),
    [tool, setTool] = useState("rotate"),
    [history, setHistory] = useState([]),
    [future, setFuture] = useState([]),
    [layoutKey, setLayoutKey] = useState(0),
    [hasResult, setHasResult] = useState(false),
    [units, setUnits] = useState("kN · m");
  const [aiInput, setAiInput] = useState(""),
    [aiConversation, setAiConversation] = useState([]),
    [aiPending, setAiPending] = useState(false),
    [aiProposal, setAiProposal] = useState(null),
    [aiLoading, setAiLoading] = useState(false),
    [script, setScript] = useState(scriptDefault),
    [scriptOutput, setScriptOutput] = useState(""),
    [command, setCommand] = useState(""),
    [loadDraft, setLoadDraft] = useState(-30),
    [analysisType, setAnalysisType] = useState("线性静力分析"),
    [moduleName, setModuleName] = useState("箱梁 02"),
    [stages, setStages] = useState(["阶段 1 · 梁段架设", "阶段 2 · 成桥状态"]);
  const [definitions, setDefinitions] = useState([]),
    [commandCenter, setCommandCenter] = useState(false),
    [centerTab, setCenterTab] = useState(null),
    [definitionManager, setDefinitionManager] = useState(false),
    [displayOpen, setDisplayOpen] = useState(false),
    [specialModule, setSpecialModule] = useState(null),
    [jobManager, setJobManager] = useState(false);
  const [display, setDisplay] = useState({
      wireframe: false,
      mesh: true,
      nodes: true,
      supports: true,
      loads: false,
      nodeLabels: false,
      elementLabels: false,
      origin: false,
      corner: true,
    }),
    [selectedIds, setSelectedIds] = useState([]),
    [previousIds, setPreviousIds] = useState([]),
    [previousNodeIds, setPreviousNodeIds] = useState([]),
    [previousSelectionTarget, setPreviousSelectionTarget] = useState("element"),
    [hiddenIds, setHiddenIds] = useState([]);
  const [selectionDraft, setSelectionDraft] = useState(45),
    [materialDraft, setMaterialDraft] = useState("C50");
  const aiBody = useRef(),
    followAi = useRef(true);
  const [leftWidth, setLeftWidth] = useState(() =>
    Math.round(Math.min(480, Math.max(245, window.innerWidth * 0.19))),
  );
  const [aiWidth, setAiWidth] = useState(() =>
    Math.round(Math.min(480, Math.max(320, window.innerWidth * 0.2))),
  );
  const lastWindowWidth = useRef(window.innerWidth);
  useEffect(() => {
    const resize = () => {
      if (lastWindowWidth.current === window.innerWidth) return;
      lastWindowWidth.current = window.innerWidth;
      setLeftWidth(
        Math.round(Math.min(480, Math.max(245, window.innerWidth * 0.19))),
      );
      setAiWidth(
        Math.round(Math.min(480, Math.max(320, window.innerWidth * 0.2))),
      );
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    if (followAi.current && aiBody.current)
      aiBody.current.scrollTop = aiBody.current.scrollHeight;
  }, [aiConversation, aiProposal, aiLoading, ai]);
  const [sidePane, setSidePane] = useState("project"),
    [projectTab, setProjectTab] = useState("工作");
  const [editorTargetLeft, setEditorTarget] = useState(null);
  const [editorTargetRight, setEditorTargetRight] = useState(null);
  const [activeDock, setActiveDockState] = useState("left");
  const activeDockRef = useRef("left");
  const [sideEdit, setSideEdit] = useState({
    left: { kind: "截面", engineering: null, record: null },
    right: { kind: "截面", engineering: null, record: null },
  });
  const [dialogSide, setDialogSide] = useState("left");
  const side = () => activeDockRef.current;
  function activateDock(s) { activeDockRef.current = s; setActiveDockState(s); }
  function patchSide(s, patch) { setSideEdit((v) => ({ ...v, [s]: { ...v[s], ...patch } })); }
  const engineering = sideEdit[activeDock].engineering,
    editingRecord = sideEdit[activeDock].record,
    editorKind = sideEdit[activeDock].kind;
  const setEngineering = (c) => patchSide(side(), { engineering: c });
  const setEditingRecord = (r) => patchSide(side(), { record: r });
  const setEditorKind = (k) => patchSide(side(), { kind: k });
  function clearAllEdits() {
    setSideEdit((v) => ({
      left: { ...v.left, engineering: null, record: null },
      right: { ...v.right, engineering: null, record: null },
    }));
  }
  const [post, setPost] = useState(null),
    [activeRow, setActiveRow] = useState(null),
    [openDlg, setOpenDlg] = useState(null),
    [managerKind, setManagerKind] = useState(null),
    [sampleStore, setSampleStore] = useState({}),
    [draftDirty, setDraftDirty] = useState(false),
    [railMore, setRailMore] = useState(false);

  const [rightMenu, setRightMenu] = useState(true), [sidePaneRight, setSidePaneRight] = useState("project"), [projectTabRight, setProjectTabRight] = useState("分组");
  const targetFor = (s) => (s === "right" ? editorTargetRight : editorTargetLeft);
  const [openTables, setOpenTables] = useState([]), [tableValues, setTableValues] = useState({nodes:{},elements:{}});
  const [materialsOpen, setMaterialsOpen] = useState(false), [samplesOpen, setSamplesOpen] = useState(false);
  function openTable(key) {if(!TABLE_NAMES[key]){msg.info("当前没有此类工程数据表");return;}setOpenTables(v=>v.includes(key)?v:[...v,key]);setDataTable(key);}
  function revealEditor(s = side()) { if(s === "right") {setSidePaneRight("edit");setRightMenu(true);setAi(false);} else {setSidePane("edit");setLeft(true);} }
  const [ribbonCollapsed, setRibbonCollapsed] = useState(false);
  const [nodeIds, setNodeIds] = useState([]),
    [selectionTarget, setSelectionTarget] = useState("element");
  const loadContext = useMemo(
    () => ({
      projectName: project.name,
      objects: selectedIds.length ? formatIdExpression(selectedIds) : "",
      nodesText: nodeIds.length ? formatIdExpression(nodeIds) : "",
      materials: (projectModel.materialPresets || []).map(r=>`${r.id} · ${r.name}`),
      sections: (projectModel.sectionPresets || []).map(r=>`${r.id} · ${r.name}`),
      boundaryGroups:(projectModel.boundaryGroups||[]).map(r=>r.name),
      cases: (projectModel.loadCases || []).map((c) => c.name),
      groups: (projectModel.loadGroups || []).map((g) => g.name),
    }),
    [project.name, selectedIds, nodeIds, projectModel.loadCases, projectModel.loadGroups, projectModel.materialPresets, projectModel.sectionPresets,projectModel.boundaryGroups],
  );  const [appendSelection, setAppendSelection] = useState(false),
    [stageIndex, setStageIndex] = useState(0);
  const [stageInactive, setStageInactive] = useState({
    0: Array.from({ length: 50 }, (_, i) => i + 51),
    1: [],
  });
  const [managerAutoAdd,setManagerAutoAdd]=useState(false);
  const [modelOpacity, setModelOpacity] = useState(1);
  const [dataTable, setDataTable] = useState(null);
  const inlineTypes = [
    "boundary",
    "beamload",
    "analysis-settings",
    "element",
    "scope",
  ];
  useEffect(() => {
    if (dialog && inlineTypes.includes(dialog.type)) {
      setDialogSide(side());
      patchSide(side(), { engineering: null, record: null });
      revealEditor();
    }
  }, [dialog]);
  function chooseTarget(target) {
    if (target === "node") setDisplay((v) => ({ ...v, nodes: true }));
    setSelectionTarget(target);
    setTool("select");
    bridge.current?.mode("select");
  }
  const removingSelection = tool === 'point-deselect' || tool === 'box-deselect';
  function canvasNodes(ids) {
    if (removingSelection) {
      const remove = new Set(ids);
      setPreviousNodeIds(nodeIds);
      setPreviousIds(selectedIds);
      setPreviousSelectionTarget(selectionTarget);
      setNodeIds(nodeIds.filter(id => !remove.has(id)));
      return;
    }
    if (!appendSelection) {
      setPreviousNodeIds(nodeIds);
      setPreviousIds(selectedIds);
      setPreviousSelectionTarget(selectionTarget);
      setSelectedIds([]);
    }
    setNodeIds(
      appendSelection
        ? [...new Set([...nodeIds, ...ids])].sort((a, b) => a - b)
        : ids,
    );
  }
  function canvasElements(ids) {
    if (removingSelection) {
      const remove = new Set(ids);
      selectRange(selectedIds.filter(id => !remove.has(id)));
      return;
    }
    if (!appendSelection) setNodeIds([]);
    chooseTarget("element");
    selectRange(appendSelection ? [...selectedIds, ...ids] : ids);
  }
  function setActivation(active) {
    if (!selectedIds.length) {
      msg.info("请先选择单元");
      return;
    }
    const ids = active ? hiddenIds.filter(id=>!selectedIds.includes(id)) : [...new Set([...hiddenIds,...selectedIds])];
    setHistory(v=>[...v,currentState()]); setFuture([]); setHiddenIds(ids);
    log(`已${active ? "显示" : "隐藏"} ${selectedIds.length} 个单元。`);
  }

  function projectItem(key, pane = projectTab, s = side()) {
    if(key?.includes(':')) {const [type,id]=key.split(':');const g=projectModel[type]?.find(g=>String(g.id)===id);if(type==='structureGroups'){setNodeIds((g?.nodeIds||[]).filter(id=>allNodeIds.includes(id)));selectRange(g?.elementIds||[]);setDataTable(null)}else {setSourceDialog('details')}return}
    if(['materialPresets','sectionPresets'].includes(key)){setManagerKind(key);return}
    if(TABLE_NAMES[key]){openTable(key);return}

    if (key === "nodes" || key === "elements") {
      if (pane === "表格") {
        openTable(key);
        return;
      }
      revealEditor(s);
      patchSide(s, { kind: key === "nodes" ? "节点" : "单元", engineering: null, record: null });
      setDialog(null);
      return;
    }
    if (key === "node-group") {
      chooseTarget("node");
      canvasNodes(allNodeIds);
      return;
    }
    if (key === "element-group") {
      setNodeIds([]);
      selectRange(allElementIds);
      chooseTarget("element");
      return;
    }
    if (key === "definitions") return setDefinitionManager(true);
    if (key === "result-2") {
      msg.info("当前示例尚未提供反力结果");
      return;
    }
    if (key?.startsWith("result-"))
      return showResult(["内力", "位移"][Number(key.split("-")[1])]);
    if (key?.startsWith("loadcase")) return act("loadcase");
    if (key === "property-1") {
      patchSide(s, { kind: "截面", engineering: null, record: null });
      setDialog(null);
      revealEditor(s);
      return;
    }
    const actions = {
      "property-0": "material",
      "property-2": "thickness",
      "boundary-0": "boundary",
      "boundary-1": "spring",
      mass: "ledger:c-node-mass",
      loads: "beamload",
      tendons: "module:预应力",
    };
    if (actions[key]) return act(actions[key]);
    msg.info("当前示例暂无此类记录");
  }
  const commandsFor = (kind) =>
    COMMANDS.filter(
      (c) =>
        (c.id.startsWith("m-") || c.id.startsWith("c-")) &&
        !c.label.includes("管理器") &&
        {
          节点: c.label.includes("节点"),
          单元: c.label.includes("单元"),
          质量: c.label.includes("质量"),
          荷载: c.tab === "荷载",
          边界: c.tab === "边界",
          截面: c.label.includes("截面"),
        }[kind],
    );
  function selectRange(values) {
    if (empty) return;
    const ids = [...new Set(values)].filter(id=>allElementIds.includes(id)).sort((a,b)=>a-b);
    setPreviousIds(selectedIds);
    setPreviousNodeIds(nodeIds);
    setPreviousSelectionTarget(selectionTarget);
    setSelectedIds(ids);
    if (ids.length) {
      setSelected(ids[0]);
      setTreeKey(`element-${ids[0]}`);
    } else setTreeKey("");
  }
  function openEngineering(c, r = null, s = side()) {
    if (!c) return;
    if(c.id==="m-measure"||c.profile==="measure"){setOpenDlg("measure");return;}
    const kind = c.label.includes("质量")
      ? "质量"
      : c.tab === "荷载"
        ? "荷载"
        : c.tab === "边界"
          ? "边界"
          : c.label.includes("节点")
            ? "节点"
            : c.label.includes("单元")
              ? "单元"
              : "截面";
    setDialog(null);
    activateDock(s);
    revealEditor(s);
    patchSide(s, { kind, record: r, engineering: c });
  }
  function executeCommand(c, s = side()) {
    if (!c) return;
    if (s !== side()) activateDock(s);
    if(["m-material","g-2"].includes(c.id)) {setManagerKind("materialPresets");return;}
    if(["m-section","g-4"].includes(c.id)){setManagerKind("sectionPresets");return;}
    if(c.id==="g-9"){openEngineering(c,null,s);return;}
    if (progress !== null) {
      msg.info("请先等待或取消当前模拟分析");
      return;
    }
    if (c.action) {
      act(c.action);
      return;
    }
    if (c.tab === "预应力" || c.tab === "等温线") {openEngineering(c,null,s);return;}
    if (c.tab === "截面设计") {setManagerKind("sectionPresets");return;}
    openEngineering(c,null,s);
  }
  function saveDefinition(record, s = side()) {
    if(Array.isArray(record)){
      commit({definitions:[...definitions,...record]},`已保存 ${record.length} 条自重参数草稿。`);
      patchSide(s,{engineering:null,record:null});return;
    }
    const c = byId[record.commandId];
    if (c.profile === "selection") {
      const ids = allElementIds.filter(id=>id>=record.values.first&&id<=record.values.last);
      setNodeIds([]);
      chooseTarget("element");
      selectRange(ids);
      log(`已选择单元 ${record.values.first}–${record.values.last}。`);
    } else {
      const matching = definitions.filter(x=>x.commandId===record.commandId && x.values?.group===record.values?.group && x.values?.objects===record.values?.objects && x.values?.case===record.values?.case);
      if(record.operation === "删除") {
        if(!matching.length){msg.info("没有匹配的荷载草稿");return;}
        commit({definitions:definitions.filter(x=>!matching.some(m=>m.id===x.id))},"已删除匹配的荷载草稿");patchSide(s,{engineering:null,record:null});return;
      }
      if(record.operation === "替换") {
        if(!matching.length){msg.warning("没有可替换的荷载草稿，请先添加");return;}
        record={...record,id:matching[0].id};
      }
      const next = definitions.some((x) => x.id === record.id)
        ? definitions.map((x) => (x.id === record.id ? record : x))
        : [...definitions, record];
      commit({ definitions: next }, `已保存参数草稿「${record.name}」。`);
      msg.success("参数草稿已保存，可在参数定义中继续编辑");
    }
    patchSide(s, { engineering: null, record: null });
  }
  function importDefinitions(text) {
    try {
      const data = JSON.parse(text);
      if (!Array.isArray(data.definitions) || data.definitions.length > 1000)
        throw Error("文件中需要包含有效的 definitions 列表（最多 1000 项）");
      const records = data.definitions.map((r) => {
        const c = byId[r.commandId];
        if (!c || !r.name || typeof r.name !== "string" || !r.values)
          throw Error("存在无法识别的功能或定义名称");
        const error = validateValues(c, r.values);
        if (error) throw Error(error);
        return {
          ...r,
          id: crypto.randomUUID(),
          points: Array.isArray(r.points)
            ? r.points.filter(
                (p) =>
                  Array.isArray(p) &&
                  p.length === 2 &&
                  p.every(Number.isFinite),
              )
            : undefined,
        };
      });
      commit(
        { definitions: [...definitions, ...records] },
        `已导入 ${records.length} 项参数草稿。`,
      );
      msg.success(`已导入 ${records.length} 项定义`);
    } catch (e) {
      msg.error(`导入失败：${e.message}`);
    }
  }
  function exportDefinitions() {
    download(DRAFT_EXPORT_NAME, draftExportText(definitions));
    setDraftDirty(false);
    log(`已导出 ${definitions.length} 项参数草稿（独立文件，不含工程数据）。`);
  }
  const bridge = useRef(),
    timer = useRef(),
    aiTimer = useRef(),
    moduleReturn = useRef(),
    logBody = useRef();
  const currentState = () => ({
    section: { ...section },
    load,
    definitions,
    stageInactive,
    hiddenIds,
    projectModel,
  });
  const draftKeys = Object.keys(DEFAULT_SECTION).filter(
    (key) => draft[key] !== section[key],
  );
  const showingResultsTree = result && treeMode === "结果目录";
  const aiStatus = aiProposal
    ? load?.proposalId === aiProposal.id
      ? "applied"
      : aiProposal.appliedOnce
        ? "undone"
        : "pending"
    : null;
  function log(text, type = "info") {
    setLogs((v) =>
      [
        ...v,
        { id: Date.now() + Math.random(), time: time(), type, text },
      ].slice(-150),
    );
  }
  function commit(next, text) {
    setHistory((v) => [...v, currentState()]);
    setFuture([]);
    if (next.projectModel) replaceProjectModel(next.projectModel);
    if (next.section) {
      setSection({ ...next.section });
      setDraft({ ...next.section });
    }
    if ("load" in next) setLoad(next.load);
    if (next.definitions) setDefinitions(next.definitions);
    if (next.stageInactive) setStageInactive(next.stageInactive);
    const onlyDrafts = !!next.definitions && !next.projectModel && !next.section && !("load" in next) && !next.stageInactive;
    if (next.definitions) setDraftDirty(true);
    if (!onlyDrafts) setDirty(true);
    setHasResult(false);
    setResult(false);
    setTreeMode("模型树");
    if (result) setTab("结构");
    log(text);
  }
  function undo() {
    if (!history.length) return msg.info("暂无可撤销操作");
    const prev = history.at(-1);
    setFuture((v) => [...v, currentState()]);
    setHistory((v) => v.slice(0, -1));
    if(prev.projectModel)replaceProjectModel(prev.projectModel);
    setSection(prev.section);
    setDraft(prev.section);
    setLoad(prev.load);
    setDefinitions(prev.definitions || []);
    setStageInactive(prev.stageInactive || { 0: [], 1: [] });
    setHiddenIds(prev.hiddenIds || []);
    if (prev.definitions !== definitions) setDraftDirty(true);
    if (prev.projectModel !== projectModel || prev.section !== undefined) setDirty(true);
    setHasResult(false);
    setResult(false);
    setTreeMode("模型树");
    if (result) setTab("结构");
    log("已撤销上一步模型修改。");
  }
  function redo() {
    if (!future.length) return msg.info("暂无可重做操作");
    const next = future.at(-1);
    setHistory((v) => [...v, currentState()]);
    setFuture((v) => v.slice(0, -1));
    if(next.projectModel)replaceProjectModel(next.projectModel);
    setSection(next.section);
    setDraft(next.section);
    setLoad(next.load);
    setDefinitions(next.definitions || []);
    setStageInactive(next.stageInactive || { 0: [], 1: [] });
    setHiddenIds(next.hiddenIds || []);
    if (next.definitions !== definitions) setDraftDirty(true);
    if (next.projectModel !== projectModel || next.section !== undefined) setDirty(true);
    setHasResult(false);
    setResult(false);
    setTreeMode("模型树");
    if (result) setTab("结构");
    log("已重做模型修改。");
  }
  function applySection() {
    const e = validateSection(draft);
    setError(e);
    if (e) {
      log(e, "error");
      return false;
    }
    commit(
      { section: draft },
      `截面参数已应用：宽 ${draft.width.toFixed(2)} m，梁高 ${draft.height.toFixed(2)} m。`,
    );
    msg.success("参数已应用，可撤销");
    return true;
  }
  function save() {
    download(bridgeExportName(project.name),bridgeExportText(project,projectModel));setDirty(false);log('已导出当前工程副本（仅 model / version），原文件未修改；参数草稿需单独导出。');
  }
  function run() {
    msg.info("未接入真实求解器；当前工程仅支持数据编辑与显示检查。");return;
    if (empty) {
      msg.warning("请先打开示例模型");
      return;
    }
    if (JSON.stringify(draft) !== JSON.stringify(section)) {
      setLeft(true);
      setSidePane("edit");
      patchSide("left", { kind: "截面", engineering: null, record: null });
      setDialog(null);
      setPropertyTab("属性编辑");
      setTreeKey("section");
      setTreeMode("模型树");
      msg.warning("请先应用当前截面参数，再运行分析");
      return;
    }
    if (progress !== null) return;
    setProgress(0);
    setResult(false);
    log(`开始${analysisType}演示，不调用真实求解器。`);
    let n = 0;
    timer.current = setInterval(() => {
      n += 5;
      setProgress(n);
      if (n >= 100) {
        clearInterval(timer.current);
        setProgress(null);
        setHasResult(true);
        setResult(true);
        setTab("结果");
        setTreeMode("结果目录");
        log("模拟分析完成，已展示示例结果。");
        msg.success("模拟分析完成");
      }
    }, 120);
  }
  function cancel() {
    clearInterval(timer.current);
    setProgress(null);
    log("模拟分析已取消，模型参数保持不变。", "warning");
  }
  useEffect(
    () => () => {
      clearInterval(timer.current);
      clearTimeout(aiTimer.current);
    },
    [],
  );
  useEffect(() => {
    const h = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCenterTab(null);
        setCommandCenter(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        save();
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "z" &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
      }
      if (e.key === "Escape") {
        if (progress !== null) cancel();
        else setDialog(null);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });
  function selectElement(id) {
    setNodeIds([]);
    chooseTarget("element");
    selectRange([id]);
    setSelected(id);
    setTreeKey(`element-${id}`);
    setTreeMode("模型树");
    setExpanded((v) => [...new Set([...v, "project", "geometry", "elements"])]);
    log(`已选择梁单元 ${id}。`);
  }
  function enterModule() {
    moduleReturn.current = { tab, result, ai, tool, section: { ...section } };
    setDraft({ ...section });
    setModuleName("箱梁 02");
    setSidePane("edit");
    setLeft(true);
    patchSide("left", { kind: "截面", engineering: null, record: null });
    setDialog(null);
    setMode("section");
    setAi(false);
    setTool("pan");
    bridge.current?.mode("pan");
    setError("");
    setResult(false);
    log("已进入二维截面编辑，主界面布局已保留。");
  }
  function exitModule(saveIt) {
    if (saveIt && !applySection()) return;
    const previous = moduleReturn.current;
    setMode("model");
    setTab(previous?.tab || "结构");
    setAi(previous?.ai || false);
    setResult(saveIt ? false : previous?.result || false);
    setTool(previous?.tool || "rotate");
    bridge.current?.mode(previous?.tool || "rotate");
    setDraft(saveIt ? { ...draft } : { ...section });
    bridge.current?.reset();
    log(
      saveIt
        ? `截面「${moduleName}」已保存并返回主界面。`
        : "已放弃截面草稿并返回主界面。",
    );
  }
  function requestExit() {
    if (JSON.stringify(draft) !== JSON.stringify(section)) {
      const confirm = modal.confirm({
        centered: true,
        title: "保存截面修改？",
        content: "保存后返回主界面，或放弃本次草稿。",
        okText: "保存并返回",
        cancelText: "继续编辑",
        onOk: (close) => {
          const e = validateSection(draft);
          if (e) {
            setError(e);
            msg.error(e);
            return;
          }
          exitModule(true);
          close();
        },
        footer: (_, { OkBtn, CancelBtn }) => (
          <>
            <Button
              danger
              onClick={() => {
                confirm.destroy();
                exitModule(false);
              }}
            >
              放弃修改
            </Button>
            <CancelBtn />
            <OkBtn />
          </>
        ),
      });
    } else exitModule(false);
  }
  function enterPost() {
    setPost({ type: "内力", style: "line", legendStyle: "band", fontSize: 12, legend: true });
    setTab("结果");
    log("进入示例后处理展示：数据为示例，不是真实求解结果；退出后恢复未求解状态。");
  }
  function exitPost() {
    setPost(null);
    log("已退出示例后处理，恢复真实工程未求解状态。");
  }
  function exportPostCsv() {
    if (!post) return;
    const vals = elementValues(projectModel.elements, post.type);
    const rows = projectModel.elements.map((e) => [e.id, Number(vals.get(e.id)).toFixed(3)]);
    download("示例后处理.csv", postCsv(rows, post.type, unitFor(post.type)), "text/csv;charset=utf-8");
    log("已导出示例后处理 CSV（示例数据，非真实求解结果）。");
  }
  function showResult(type) {
    if (post) { setPost((v) => ({ ...v, type })); return; }
    if (!hasResult) {
      msg.info("请先运行一次模拟分析");
      return;
    }
    setResultType(type);
    setResult(true);
    setTab("结果");
    setTreeMode("结果目录");
  }
  function resetAi() {
    clearTimeout(aiTimer.current);
    setAiLoading(false);
    setAiConversation([]);
    setAiProposal(null);
    setAiPending(false);
    setAiInput("");
    followAi.current = true;
  }
  function askAi(text = aiInput) {
    msg.info("当前工程未连接执行后端；此入口仅保留工作台布局。");return;
    if (!text.trim() || aiLoading) return;
    if (empty) {
      msg.warning("请先打开示例模型");
      return;
    }
    let ids;
    try {
      ids = resolveAiTargets(text, selectedIds);
    } catch (e) {
      msg.warning(e.message);
      return;
    }
    const selectionAtRequest = [...selectedIds],
      range = formatIds(ids);
    followAi.current = true;
    setAiConversation((v) => [...v, { role: "user", text }]);
    setAiInput("");
    setAiProposal(null);
    setAiPending(false);
    setAiLoading(true);
    aiTimer.current = setTimeout(() => {
      setAiLoading(false);
      if (/离线|失败/.test(text)) {
        setAiConversation((v) => [
          ...v,
          { role: "error", text: "演示失败状态：暂时无法生成建议，请重试。" },
        ]);
        return;
      }
      setAiConversation((v) => [
        ...v,
        {
          role: "assistant",
          text: `已为 ${ids.length} 个单元生成均布活载建议。请核对作用对象、方向与单位。`,
        },
      ]);
      setAiProposal({
        id: Date.now(),
        value: -30,
        range,
        ids,
        first: ids[0],
        last: ids.at(-1),
        selectionAtRequest,
        direction: "全局 Z",
        case: "活载",
        appliedOnce: false,
      });
      setAiPending(true);
    }, 850);
  }
  const aiStale =
    !!aiProposal && !sameSelection(selectedIds, aiProposal.selectionAtRequest);
  function applyAi() {
    if (
      !aiProposal ||
      aiStatus === "applied" ||
      empty ||
      aiStale ||
      !Number.isFinite(aiProposal.value)
    )
      return;
    commit(
      { load: { ...aiProposal, proposalId: aiProposal.id } },
      `已应用 AI 演示建议：单元 ${aiProposal.range}，均布活载 ${aiProposal.value} kN/m。`,
    );
    setAiProposal((p) => ({ ...p, appliedOnce: true }));
    setAiPending(false);
    followAi.current = true;
    setAiConversation((v) => [
      ...v,
      {
        role: "assistant",
        text: `已应用到 ${aiProposal.ids.length} 个单元。可撤销或重做。`,
      },
    ]);
    msg.success("荷载已应用");
  }
  const controls = [
    "iso",
    "front",
    "back",
    "left-view",
    "right-view",
    "top",
    "bottom",
    "fit",
  ];
  function act(action) {
    if(action.startsWith('boundary-table:')){openTable(action.split(':')[1]);return}
    if(action==='boundary-table'){openTable('supports');return}
    if(action==='select-property'||action==='select-position'){setSelectionDialog(action==='select-property'?'property':'position');return}
    if (selectionTools.includes(action)) {
      if (action === 'cross-select') setSelectionTarget('element');
      setTool(action);
      bridge.current?.mode(action);
      return;
    }
    if(action==='polygon-select'){setTool('polygon');bridge.current?.mode('polygon');msg.info('拖动手绘闭合区域，松开后选择区域内对象');return}
    if(action==='display-settings'||action==='display-options'){setDisplayPanel(action==='display-settings'?'settings':'options');setDisplayOpen(true);return}
    if(action==='measure'){setOpenDlg('measure');return}
    if(action==='zoom-out'){bridge.current?.zoom(1/1.2);return}
    if(action==='append-selection'){setAppendSelection(v=>!v);return}
    if(action==='isotherm-manager'){setManagerKind('isotherms');return}
    if(action==='preprocess'){exitPost();return}
    if(action==='open'){setOpenDlg('open');return}
    if(action==='new'){setOpenDlg('new');return}
    if(action==='post-sample'){post?exitPost():enterPost();return}
    if(['stages','loadcase','material','section'].includes(action)){const t={stages:'stages',loadcase:'details',material:'materialPresets',section:'sectionPresets'}[action];if(t==='materialPresets'||t==='sectionPresets')setManagerKind(t);else setSourceDialog(t);return}
    if(['solid','wireframe'].includes(action)){msg.info('当前工程使用线模型；截面实体、偏移及旋转约定待确认');return}
    if(action==='check'){const x=referenceIssues(projectModel);log(`引用检查：连接 ${x.connections} 项、梁荷载 ${x.beam} 条、节点荷载 ${x.node} 条未匹配。`);setSourceDialog('details');return}

    if(action === "section-create"){setManagerKind("sectionPresets");return;}
    if(action === "beamload") {openEngineering(byId["m-beam-load"] || COMMANDS.find(c=>c.profile==="beamLoad"));return;}
    if(action === "material") {setManagerKind("materialPresets");return;}
    if(action === "right-menu") {setRightMenu(v=>!v);setAi(false);return;}
    if(action === "visual-samples") {setSamplesOpen(true);return;}
    if (action === "node-selection") {
      chooseTarget("node");
      return;
    }
    if (action === "select-element") {
      chooseTarget("element");
      return;
    }
    if (action === "clear-selection") {
      setNodeIds([]);
      selectRange([]);
      return;
    }

    if (action.startsWith("ledger:"))
      return executeCommand(byId[action.slice(7)]);
    if (action.startsWith("module:")) return setSpecialModule(action.slice(7));
    const alias = {
      nodes: "m-create-node",
      elements: "m-create-element",
      geometry: "g-10",
      spring: "m-elastic-link",
      contact: "g-18",
      temperature: "m-temperature",
      prestress: "m-beam-prestress",
      gradient: "m-gradient",
      selfweight: "m-selfweight",
      combination: "m-combination",
      copy: "m-tendon-copy",
      delete: "m-delete-element",
    };
    if (alias[action]) return openEngineering(byId[alias[action]]);
    const extra = {
      "definition-manager": () => setDefinitionManager(true),
      "job-manager": () => setJobManager(true),
      display: () => setDisplayOpen(true),
      solid: () => setDisplay((v) => ({ ...v, wireframe: false })),
      wireframe: () => setDisplay((v) => ({ ...v, wireframe: !v.wireframe })),
      "previous-selection": () => {
        const p = previousIds, pn = previousNodeIds, pt = previousSelectionTarget;
        setPreviousIds(selectedIds);
        setPreviousNodeIds(nodeIds);
        setPreviousSelectionTarget(selectionTarget);
        setSelectedIds(p);
        setNodeIds(pn);
        setSelectionTarget(pt);
        setTool("select");
        bridge.current?.mode("select");
        setTreeKey(p.length ? `element-${p[0]}` : "");
        if (p.length) setSelected(p[0]);
      },
      "range-select": () => {
        setTool("box");
        bridge.current?.mode("box");
        msg.info("在模型区域拖动矩形框选单元");
      },
      "node-selection": () =>
        openEngineering({
          ...byId["m-box-select"],
          label: "节点编号查询",
          profile: "measure",
        }),
      "body-selection": () =>
        selectRange(allElementIds),
      "invert-selection": () =>
        selectRange(
          allElementIds.filter(
            (i) => !selectedIds.includes(i),
          ),
        ),
      "isolate-selection": () => {
        if (!selectedIds.length) return msg.info("请先选择单元");
        setHiddenIds(
          allElementIds.filter(
            (i) => !selectedIds.includes(i),
          ),
        );
      },
      "hide-selection": () =>
        setHiddenIds((v) => [...new Set([...v, ...selectedIds])]),
      "show-all": () => setHiddenIds([]),
      "inverse-activation": () => setHiddenIds(v=>allElementIds.filter(id=>!v.includes(id))),
      "rotate-tool": () => {
        setTool("rotate");
        bridge.current?.mode("rotate");
      },
      "pan-tool": () => {
        setTool("pan");
        bridge.current?.mode("pan");
      },
      "zoom-in": () => bridge.current?.zoom(1.2),
      screenshot: () => bridge.current?.screenshot(),
      "export-definitions": exportDefinitions,
    };
    if (extra[action]) {
      if (progress !== null) {
        msg.info("请等待当前模拟分析完成");
        return;
      }
      return extra[action]();
    }

    if (progress !== null && !["help", "ai", "info", "left"].includes(action)) {
      msg.info("请等待模拟分析完成，或先取消");
      return;
    }
    if (controls.includes(action)) {
      if(action!=="fit")setActiveView(action);
      action === "fit" ? bridge.current?.reset() : bridge.current?.view(action);
      return;
    }
    const simple = {
      save,
      undo,
      redo,
      run,
      ai: () => {setAi(v=>!v);},
      grid: () => setGrid((v) => !v),
      left: () => setLeft((v) => !v),
      info: () => setInfo((v) => !v),
      python: () => {
        setInfo(true);
        setLogTab("Python");
      },
      "reset-layout": () => {
        setLeft(true);
        setAi(false);
        setInfo(true);
        setLeftWidth(
          Math.round(Math.min(480, Math.max(245, window.innerWidth * 0.19))),
        );
        setAiWidth(
          Math.round(Math.min(480, Math.max(320, window.innerWidth * 0.2))),
        );
        setLayoutKey((x) => x + 1);
        bridge.current?.reset();
      },
      "section-create": enterModule,
      model: () => {
        setResult(false);
        setTab("结构");
      },
      legend: () => (post ? setPost((v) => ({ ...v, legend: !v.legend })) : setLegend((x) => !x)),
      labels: () => setLabels((x) => !x),
      "preview-load": () => {
        setAi(true);
        askAi("为选中的梁单元施加均布活载");
      },
      "export-project": save,
      "export-result": () => {
        if (post) return exportPostCsv();
        if (!hasResult) return msg.info("请先运行模拟分析");
        download(
          "示例结果.csv",
          "单元,结果类型,工况,数值,单位\n" +
            Array.from(
              { length: 100 },
              (_, i) =>
                `${i + 1},${resultType},${loadCase},${sampleValue(i / 99, resultType, loadCase)},${resultUnit(resultType)}`,
            ).join("\n"),
          "text/csv;charset=utf-8",
        );
        log("已导出示例结果 CSV（非真实求解结果）。");
      },
      check: () => {
        log("示例网格检查：单元 45 需要复核。", "warning");
        setInfo(true);
        setLogTab("警告");
        msg.warning("发现 1 项示例警告，可在底部查看");
      },
      open: () => {
        setEmpty(false);
        setSelected(45);
        setSelectedIds([45]);
        setNodeIds([]);
        setStageIndex(1);
        setStages(["阶段 1 · 梁段架设", "阶段 2 · 成桥状态"]);
        setStageInactive({
          0: Array.from({ length: 50 }, (_, i) => i + 51),
          1: [],
        });
        setPreviousIds([]);
        setTreeKey("section");
        setHiddenIds([]);
        bridge.current?.reset();
        log("已打开连续梁桥示例模型。");
      },
      new: () =>
        modal.confirm({
          centered: true,
          title: "新建空白工作区？",
          content: "当前会话的模型修改将清除，建议先保存参数文件。",
          okText: "新建",
          cancelText: "取消",
          onOk: () => {
            resetAi();
            setMode("model");
            setTreeKey("");
            setQuery("");
            setError("");
            setPreviousIds([]);
            setTool("rotate");
            bridge.current?.mode("rotate");
            bridge.current?.reset();
            setEmpty(true);
            setDirty(false);
            setResult(false);
            setHasResult(false);
            setHistory([]);
            setFuture([]);
            setSection({ ...DEFAULT_SECTION });
            setDraft({ ...DEFAULT_SECTION });
            setLoad(null);
            setDefinitions([]);
            setSelectedIds([]);
            setHiddenIds([]);
            setNodeIds([]);
            setStageIndex(1);
            setStageInactive({
              0: Array.from({ length: 50 }, (_, i) => i + 51),
              1: [],
            });
            setStages(["阶段 1 · 梁段架设", "阶段 2 · 成桥状态"]);
            log("已创建空白工作区，可打开示例继续。");
          },
        }),
    };
    if (simple[action]) return simple[action]();
    if (action.startsWith("result-"))
      return showResult(
        action === "result-displacement"
          ? "位移"
          : action === "result-stress"
            ? "应力"
            : action === "result-strain"
              ? "应变"
              : "内力",
      );
    if (action === "property" || action === "thickness") {
      setLeft(true);
      setSidePane("edit");
      patchSide("left", { kind: "截面", engineering: null, record: null });
      setDialog(null);
      setPropertyTab("属性编辑");
      setTreeKey("section");
      msg.info("在左侧修改参数后点击“应用参数”");
      return;
    }
    if (
      action === "delete" ||
      action === "copy" ||
      [
        "nodes",
        "elements",
        "geometry",
        "spring",
        "contact",
        "temperature",
        "prestress",
        "gradient",
        "selfweight",
        "combination",
      ].includes(action)
    ) {
      setDialog({
        type: "scope",
        title: {
          nodes: "创建节点",
          elements: "创建单元",
          geometry: "几何建模",
          spring: "弹性支座",
          contact: "接触设置",
          temperature: "温度荷载",
          prestress: "预应力",
          gradient: "温度梯度",
          copy: "复制对象",
          delete: "删除对象",
          selfweight: "自重",
          combination: "荷载组合",
        }[action],
        action,
      });
      return;
    }
    if (action === "select-element") {
      setSelectionDraft(selectedIds[0] || 1);
      setDialog({ type: "element", title: "选择梁单元" });
      return;
    }
    if (action === "material") setMaterialDraft(section.material);
    setDialog({
      type: action,
      title:
        {
          section: "截面管理",
          material: "材料属性",
          boundary: "支座约束",
          beamload: "梁单元荷载",
          loadcase: "荷载工况",
          stages: "施工阶段管理",
          "analysis-settings": "分析设置",
          help: "使用说明",
        }[action] || "功能设置",
    });
  }
  const treeData = useMemo(
    () => [
      {
        title: "连续梁桥.bridge",
        key: "project",
        icon: <Icon name="cube" />,
        children: [
          {
            title: "几何",
            key: "geometry",
            icon: <Icon name="geometry" />,
            children: [
              {
                title: "节点（101）",
                key: "nodes",
                icon: <Icon name="node" />,
              },
              {
                title: "单元（100）",
                key: "elements",
                icon: <Icon name="element" />,
                children: Array.from({ length: 100 }, (_, i) => ({
                  title: `梁单元 ${i + 1}`,
                  key: `element-${i + 1}`,
                  icon: <Icon name="element" />,
                })),
              },
            ],
          },
          {
            title: "材料",
            key: "materials",
            icon: <Icon name="material" />,
            children: [
              {
                title: `${section.material} 混凝土`,
                key: "material",
                icon: <Icon name="material" />,
              },
            ],
          },
          {
            title: "截面",
            key: "sections",
            icon: <Icon name="section" />,
            children: [
              {
                title: "箱梁 01",
                key: "section",
                icon: <Icon name="section" />,
              },
            ],
          },
          {
            title: "边界条件",
            key: "boundary",
            icon: <Icon name="boundary" />,
            children: [
              {
                title: "支座（4）",
                key: "supports",
                icon: <Icon name="boundary" />,
              },
            ],
          },
          {
            title: "荷载",
            key: "loads",
            icon: <Icon name="load" />,
            children: [
              {
                title: "恒载（1）",
                key: "dead",
                icon: <Icon name="selfweight" />,
              },
              {
                title: `活载（${load ? 2 : 1}）`,
                key: "live",
                icon: <Icon name="beamLoad" />,
              },
            ],
          },
          {
            title: "分析工况",
            key: "analysis",
            icon: <Icon name="job" />,
            children: [
              {
                title: "工况 1　恒载",
                key: "case1",
                icon: <Icon name="loadcase" />,
              },
              {
                title: "工况 2　活载",
                key: "case2",
                icon: <Icon name="loadcase" />,
              },
            ],
          },
          {
            title: `参数定义（${definitions.length}）`,
            key: "definitions",
            icon: <Icon name="library" />,
            children: definitions.map((r) => ({
              title: r.name,
              key: `definition-${r.id}`,
              icon: <Icon name={byId[r.commandId]?.icon || "property"} />,
            })),
          },
        ],
      },
    ],
    [section.material, load, definitions],
  );
  const resultsTree = [
    {
      title: "分析结果（示例）",
      key: "results",
      icon: <Icon name="chart" />,
      children: ["位移", "内力", "应力", "应变"].map((x) => ({
        title: x,
        key: x,
        icon: (
          <Icon
            name={
              x === "位移"
                ? "displacement"
                : x === "内力"
                  ? "force"
                  : x === "应变"
                    ? "strain"
                    : "stress"
            }
          />
        ),
      })),
    },
  ];
  const filteredLogs = logs.filter((l) =>
    logTab === "警告"
      ? l.type === "warning"
      : logTab === "错误"
        ? l.type === "error"
        : true,
  );
  const warnings = logs.filter((x) => x.type === "warning").length,
    errors = logs.filter((x) => x.type === "error").length;
  const field = (key, label) => (
    <label className="field" key={key}>
      <span>{label}</span>
      <InputNumber
        aria-label={label}
        value={draft[key]}
        precision={2}
        controls={false}
        status={error ? "error" : undefined}
        onChange={(v) => {
          setDraft((s) => ({ ...s, [key]: v }));
          setError("");
        }}
      />
      <span className="field-unit">m</span>
    </label>
  );
  const sectionForm = (
    <>
      <div className="section-fields">
        <div className="property-title">
          {mode === "section" ? moduleName : "箱梁 01 · 共享截面"}
        </div>
        {mode !== "section" && (
          <p className="property-context">
            关联主梁 100 个单元 · 编辑后将影响所有引用该截面的单元
          </p>
        )}
        {draftKeys.length > 0 && (
          <div className="draft-count">
            <Icon name="edit" /> {draftKeys.length} 项参数未应用：
            {draftKeys
              .map(
                (k) =>
                  ({
                    width: "顶板宽度",
                    height: "梁高",
                    top: "顶板厚度",
                    bottom: "底板厚度",
                    web: "腹板厚度",
                    material: "材料等级",
                  })[k],
              )
              .join("、")}
          </div>
        )}
        <label className="field">
          <span>类型</span>
          <Select
            aria-label="截面类型"
            value="单箱单室箱梁"
            options={[{ value: "单箱单室箱梁" }]}
          />
        </label>
        {field("width", "顶板宽度")}
        {field("height", "梁高")}
        {field("top", "顶板厚度")}
        {field("bottom", "底板厚度")}
        {field("web", "腹板厚度")}
        {error && (
          <div role="alert" className="field-error">
            {error}
          </div>
        )}
      </div>
      <div className="form-actions">
        {draftKeys.length > 0 && (
          <Button
            onClick={() => {
              setDraft({ ...section });
              setError("");
            }}
          >
            放弃修改
          </Button>
        )}
        <Button
          type={draftKeys.length ? "primary" : "default"}
          disabled={empty || progress !== null || !draftKeys.length}
          onClick={mode === "section" ? () => exitModule(true) : applySection}
        >
          {mode === "section" ? "保存并返回" : "应用参数"}
        </Button>
      </div>
    </>
  );
  const elementPanel = (
    <>
      <div className="property-title">
        {selectedIds.length > 1
          ? `已选择 ${selectedIds.length} 个梁单元`
          : `梁单元 ${selected}`}
      </div>
      <p className="property-context">主梁 / 梁单元 · 当前画布选中对象</p>
      <Descriptions
        column={1}
        size="small"
        items={[
          {
            key: "id",
            label: "单元编号",
            children: (
              <span className="selection-ids" title={formatIds(selectedIds)}>
                {formatIds(selectedIds)}
              </span>
            ),
          },
          {
            key: "material",
            label: "材料",
            children: `${section.material} 混凝土`,
          },
          { key: "section", label: "引用截面", children: "箱梁 01（共享）" },
          {
            key: "range",
            label: "几何位置",
            children:
              selectedIds.length === 1
                ? `X = ${selected - 51}～${selected - 50} m`
                : "多处位置",
          },
        ]}
      />
      <Alert
        className="element-note"
        type="info"
        showIcon
        title="截面参数由 100 个梁单元共享"
      />
      <Button
        block
        onClick={() => {
          setTreeKey("section");
          setExpanded((v) => [...new Set([...v, "sections"])]);
        }}
      >
        查看并编辑共享截面
      </Button>
    </>
  );
  const collectionPanel = (
    <>
      <div className="property-title">单元集合 · 100</div>
      <p className="property-context">
        展开左侧目录可选择具体梁单元；画布当前选中 {selectedIds.length} 个单元。
      </p>
      <Button
        block
        icon={<Icon name="select" />}
        onClick={() => act("select-element")}
      >
        按编号选择单元
      </Button>
    </>
  );
  const menuItems = mode === "section" ? ["截面绘制", "属性设置"] : MENUS;
  const groups = ribbonFor(mode === "section" ? "截面设计" : tab);
  const ribbonToggles = { grid, left, info, ai, legend: post ? post.legend : hasResult ? legend : false, labels, "post-sample": !!post };
  const actionSelected = (action) => {
    if(action.startsWith("boundary-table:"))return dataTable===action.split(":")[1];
    if(action.startsWith("ledger:")&&Object.values(sideEdit).some(s=>s.engineering?.id===action.slice(7)))return true;
    const actual = action.startsWith("ledger:")
      ? byId[action.slice(7)]?.action
      : action;
    if (selectionTools.includes(actual)) return actual === tool;
    if(actual==='rotate-tool')return tool==='rotate';
    if(actual==='pan-tool')return tool==='pan';
    if(actual==='range-select')return tool==='box';
    if(actual==='polygon-select')return tool==='polygon';
    if(actual==='select-element')return tool==='select'&&selectionTarget==='element';
    if(actual==='node-selection')return tool==='select'&&selectionTarget==='node';
    if(actual==='append-selection')return appendSelection;
    if(controls.includes(actual)&&actual!=='fit')return activeView===actual;
    return actual === "wireframe"
      ? true
      : actual === "solid"
        ? false
        : actual in ribbonToggles
          ? !!ribbonToggles[actual]
          : (post || result) &&
            {
              "result-displacement": "位移",
              "result-force": "内力",
              "result-stress": "应力",
              "result-strain": "应变",
            }[actual] === (post ? post.type : resultType);
  };
  const actualAction = (action) =>
    action.startsWith("ledger:") ? byId[action.slice(7)]?.action : action;
  const isToggleAction = (action) => {
    const a = actualAction(action);
    return (
      [
        "wireframe",
        "solid",
        "rotate-tool",
        "pan-tool",
        "range-select",
        "polygon-select",
        ...selectionTools,
        "select-element",
        "node-selection",
        "grid",
        "left",
        "info",
        "ai",
        "legend",
        "labels",
        "post-sample",
      ].includes(a) || a?.startsWith("result-")
    );
  };
  const commandDisabled = (action) => {
    const a = actualAction(action);
    if(a==='undo')return !history.length;
    if(a==='redo')return !future.length;
    if(['isolate-selection','hide-selection'].includes(a))return !selectedIds.length;
    return progress !== null
      ? !["ai", "info", "left", "help"].includes(a)
      : a === "run"
        ? empty
        : a?.startsWith("result-") || a === "export-result" || a === "legend"
          ? !hasResult && !post
          : false;
  };
  // 快捷按钮与选择方式菜单共享当前模式。
  const selMode = selectionTools.includes(tool) ? tool
    : tool === 'box' ? 'range-select'
    : tool === 'polygon' ? 'polygon-select'
    : tool === 'select' ? (selectionTarget === 'node' ? 'node-selection' : 'select-element')
    : null;
  const selMenuItem = SELECT_MENU_ITEMS.find(([k]) => k === selMode);
  const selLabel = selMenuItem?.[1];
  function quickButton(action,label,icon) {
    const selected = actionSelected(action);
    return (
      <Tooltip title={label} key={action}>
        <button className={`plain ${selected ? 'is-toggled' : ''}`} aria-label={label}
          aria-pressed={isToggleAction(action) ? selected : undefined}
          disabled={commandDisabled(action)} onClick={() => act(action)}>
          <Icon name={icon}/>
        </button>
      </Tooltip>
    );
  }

  return (
    <div className={`app-shell revision-v5 icon-${iconTone}`}>
      <GlyphDefs />
      {contextHolder}
      {modalHolder}
      <header className="titlebar">
        <div className="title-identity">
          <div className="brand" aria-label="大桥局">
            <b className="bridge-brand-name">大桥局</b>
          </div>
          <div className="brand-divider" aria-hidden="true" />
          <strong>Base CAE <span className="version">v1.0.0</span></strong>
        </div>
        <div className="project-name">
          <span className="project-filename">{project.name}{dirty ? " *" : ""}</span>
          <Select className="project-file-select" aria-label="选择工程文件" value={projectIndex} onChange={(i)=>switchProject(i)} options={projects.map((p,i)=>({value:i,label:p.name}))}/><button className="plain text-plain" onClick={()=>setOpenDlg("open")}>打开</button><span className="project-save-state" title="工程文件（.bridge）与参数草稿分开保存">
            <span data-save="project">{JSON.stringify(draft) !== JSON.stringify(section)
              ? "参数待应用"
              : dirty
                ? "工程未保存"
                : "工程已保存"}</span>
            {(definitions.length>0||draftDirty)&&<span data-save="draft" className={draftDirty?"is-dirty":""}>{draftDirty?"草稿未导出":"草稿已导出"}</span>}
          </span>
        </div>
        <Tag variant="filled" className="prototype-tag">
          v5.1 · 逐项修订
        </Tag>
        {import.meta.env.VITE_PREVIEW_NAV === 'true' && <a href="./Base-CAE-导航.html" style={{color:"white",fontSize:12,marginRight:12}}>返回导航</a>}
        <Tooltip title="使用说明">
          <button
            className="plain window-help"
            onClick={() => act("help")}
            aria-label="使用说明"
          >
            <Icon name="help" />
          </button>
        </Tooltip>
        <div className="window-controls" aria-hidden="true">
          <Icon name="minimize" />
          <Icon name="maximize" />
          <Icon name="close" />
        </div>
      </header>
      <nav className="menubar">
        <OverflowStrip className="menu-items" label="顶部菜单">
          {menuItems.map((t) => (
            <button
              key={t}
              className={`menu-item ${(mode === "section" ? t === "截面绘制" : tab === t) ? "active" : ""}`}
              onClick={() => {
                if (mode === "section") {
                  setSidePane("edit");
                  patchSide("left", { kind: "截面", engineering: null, record: null });
                  setDialog(null);
                  setPropertyTab("属性编辑");
                  return;
                }
                setTab(t);
                if (t === "结果" && hasResult) {
                  setResult(true);
                  setTreeMode("结果目录");
                } else if (t !== "结果") {
                  setResult(false);
                  if (treeMode === "结果目录") setTreeMode("模型树");
                }
              }}
            >
              {t}
            </button>
          ))}
        </OverflowStrip>
        <div className="nav-actions">
          <Button
            type="text"
            className={ai ? "ai-on" : ""}
            icon={<Icon name="ai" />}
            aria-label="AI 助手"
            aria-pressed={ai}
            onClick={() => setAi((v) => !v)}
          >
            <span className="ai-word"><span className="ai-en">AI</span>{" "}<span className="ai-zh">助手</span></span>
          </Button>
          {mode === "section" && (
            <Button danger icon={<Icon name="close" />} onClick={requestExit}>
              退出截面
            </Button>
          )}
        </div>
      </nav>
      <div className="ribbon revision-ribbon">
        <OverflowStrip className="ribbon-command-groups" label="功能工具栏">
          {groups.map(([name, items]) => <div className="ribbon-group" key={name} role="group" aria-label={name}>
            <div className="ribbon-tools">{ribbonColumns(name,items).map(column => <div className={`ribbon-column ${column.length === 2 ? 'is-stacked' : 'is-single'}`} key={column[0][1]}>{column.map(([icon,label,action,children]) => {
              const open=!!ribbonOpen[label];
              const choiceKey=`${tab}/${name}/${label}`;
              const dropdown=ribbonDropdownState(children,ribbonChoices[choiceKey],actionSelected);
              const faceIcon=dropdown.item?.[0]||icon,faceLabel=dropdown.item?.[1]||label;
              const button=<button type="button" className={`ribbon-tool ${(actionSelected(action)||children?.some(([, ,a])=>actionSelected(a)))?'is-toggled':''}`} aria-label={faceLabel} title={children?`${label} · ${faceLabel}`:undefined} disabled={!children&&commandDisabled(action)} aria-pressed={isToggleAction(action)?actionSelected(action):undefined} aria-expanded={children?open:undefined} aria-haspopup={children?'menu':undefined} onClick={children?undefined:()=>act(action)}>
                <span className="ribbon-icon"><Icon name={faceIcon}/></span><span className="ribbon-label">{faceLabel}{children&&<Chevron dir={open?'up':'down'}/>}</span>
              </button>;
              return children?<Dropdown key={label} trigger={['click']} open={open} onOpenChange={(o)=>setRibbonOpen(v=>({...v,[label]:o}))} menu={{selectable:true,selectedKeys:dropdown.selectedKeys,items:children.map(([i,l,a])=>({key:a,label:l,icon:<Icon name={i}/>,disabled:commandDisabled(a)})),onClick:({key})=>{setRibbonChoices(v=>({...v,[choiceKey]:key}));act(key);setRibbonOpen(v=>({...v,[label]:false}));}}}>{button}</Dropdown>:<Tooltip key={label} title={label}>{button}</Tooltip>;
            })}</div>)}</div>
          </div>)}
        </OverflowStrip>
        {mode==='section'&&<Button type="primary" onClick={()=>exitModule(true)}>保存截面</Button>}
      </div>
      <div className="quick-toolbar" aria-label="显示快捷工具条">
        {[
          ['fit','适合窗口','fit'], ['rotate','旋转','rotate-tool'], ['pan','平移','pan-tool'],
          ['zoomIn','放大','zoom-in'], ['zoomOut','缩小','zoom-out'],
          ['activate','激活选中','isolate-selection'], ['deactivate','钝化选中','hide-selection'],
          ['invert','反向激活','inverse-activation'], ['activateAll','全部激活','show-all']
        ].map(([icon,label,action]) => quickButton(action,label,icon))}
        <Dropdown trigger={['click']} open={quickMeasureOpen} onOpenChange={setQuickMeasureOpen} menu={{items:[{key:'measure',label:'点到点 · 节点距离',icon:<Icon name="distP2P"/>}],onClick:({key})=>{act(key);setQuickMeasureOpen(false)}}}><button className="plain quick-measure" aria-expanded={quickMeasureOpen} aria-label="测量方式"><Icon name="measure"/>测量<Chevron dir={quickMeasureOpen?'up':'down'}/></button></Dropdown>
        <span className="quick-divider"/>
        {quickButton('undo','撤销','undo')}
        {quickButton('redo','重做','redo')}
        <span className="quick-divider"/>
        {SELECT_MENU_ITEMS.filter(([key]) => key !== 'node-selection' && isToggleAction(key))
          .map(([key,label,icon]) => quickButton(key,label,icon))}
        <Dropdown classNames={{root:'selection-dropdown'}} trigger={['click']} open={quickSelOpen} onOpenChange={setQuickSelOpen} menu={{selectable:true,selectedKeys:selMode?[selMode]:[],items:SELECT_MENU_ITEMS.map(([key,label,icon])=>({key,label,icon:<Icon name={icon}/>})),onClick:({key})=>{act(key);setQuickSelOpen(false)}}}><button className={selMode === 'node-selection' ? 'plain quick-selection is-toggled' : 'plain'} aria-expanded={quickSelOpen} aria-label={selLabel?`选择方式 · 当前${selLabel}`:'选择方式'}>{selMode === 'node-selection' && <Icon name="node"/>}<Chevron dir={quickSelOpen?'up':'down'}/></button></Dropdown>
        <button className={`plain ${appendSelection?'is-toggled':''}`} aria-label="追加选择" aria-pressed={appendSelection} onClick={()=>act('append-selection')}><Icon name="plus"/></button>
        <span className="quick-divider"/>
        <Checkbox checked={display.nodeLabels} onChange={e=>setDisplay(v=>({...v,nodeLabels:e.target.checked}))}>节点编号</Checkbox>
        <Checkbox checked={display.elementLabels} onChange={e=>setDisplay(v=>({...v,elementLabels:e.target.checked}))}>单元编号</Checkbox>
        <Button type="text" className={displayOpen?"is-active":""} icon={<Icon name="displaySettings"/>} onClick={()=>act("display-settings")}>显示设置</Button>
        <label className="quick-opacity">透明度<Select aria-label="模型透明度" value={Math.round((1-modelOpacity)*100)} options={[0,25,50,75].map(value=>({value,label:value+'%'}))} onChange={n=>setModelOpacity(1-n/100)}/></label><span className="grow"/>
        <Button type="text" className={samplesOpen?"is-active":""} onClick={()=>setSamplesOpen(true)}>设计对比</Button><Tooltip title="图标配色对照"><Select aria-label="图标配色" value={iconTone} onChange={setIconTone} options={[{value:'blue',label:'纯蓝图标'},{value:'accent',label:'蓝＋红图标'}]}/></Tooltip>
      </div>
      <main className="workspace">
        <Splitter
          key={layoutKey}
          onResize={(sizes) => {
            if (left && sizes[0] > 0) setLeftWidth(sizes[0]);
            if ((ai || rightMenu) && sizes.at(-1) > 0) setAiWidth(sizes.at(-1));
          }}
          onResizeEnd={() => window.dispatchEvent(new Event("resize"))}
        >
          <Splitter.Panel
            size={left ? leftWidth : 0}
            min={left ? 245 : 0}
            max="35%"
            resizable={left}
          >
            <SideDock side="left" pane={sidePane} onPane={setSidePane} projectTab={projectTab} onProjectTab={setProjectTab}
              onClose={()=>setLeft(false)} closeLabel="收起左侧菜单" model={projectModel} projectName={project.name}
              selectedIds={selectedIds} nodeIds={nodeIds} definitions={definitions} empty={empty} material={section.material}
              onItem={(key)=>projectItem(key,projectTab,"left")} onTable={openTable}
              kind={sideEdit.left.kind} onKind={(k)=>{patchSide("left",{kind:k,engineering:null,record:null});setDialog(null)}}
              engineeringId={sideEdit.left.engineering?.id} engineeringOption={sideEdit.left.engineering}
              editCommands={commandsFor(sideEdit.left.kind)} onRunCommand={(id)=>executeCommand(byId[id],"left")}
              setTarget={setEditorTarget} formOpen={(dialogSide==="left"&&!!dialog&&inlineTypes.includes(dialog.type))}
              onEditCell={editCell} onOpenSectionManager={setManagerKind} onActivate={()=>activateDock("left")}
              footerText={`${project.name} · 源数据单位待确认`}/>
          </Splitter.Panel>
          <Splitter.Panel min="30%">
            <Splitter orientation="vertical">
              <Splitter.Panel min={180}>
                <section className="viewport-pane">
                  <div className="pane-head viewport-head">
                    {!left && (
                      <Tooltip title="展开模型面板">
                        <button
                          className="plain"
                          onClick={() => setLeft(true)}
                          aria-label="展开模型面板"
                        >
                          <Icon name="panelLeft" />
                        </button>
                      </Tooltip>
                    )}
                    <div className={`document-tab ${dataTable ? "inactive" : ""}`} role="tab" aria-selected={!dataTable} tabIndex={0} onClick={()=>setDataTable(null)} onKeyDown={e=>{if(e.key==="Enter")setDataTable(null)}}>
                      <Icon
                        name={
                          mode === "section"
                            ? "section"
                            : result
                              ? {
                                  位移: "displacement",
                                  内力: "force",
                                  应力: "stress",
                                  应变: "strain",
                                }[resultType] || "chart"
                              : "cube"
                        }
                      />
                      {mode === "section"
                        ? "二维截面"
                        : result
                          ? `${resultType}结果`
                          : "三维模型"}
                    </div>
                    {openTables.map(key=><div key={key} role="tab" aria-selected={dataTable===key} tabIndex={0} onKeyDown={e=>{if(e.key==="Enter")setDataTable(key)}} className={`document-tab table-doc-tab ${dataTable===key?"active":"inactive"}`} onClick={()=>setDataTable(key)}><Icon name="table"/>{TABLE_NAMES[key]+"表"}<button aria-label={`关闭${TABLE_NAMES[key]}表`} onClick={e=>{e.stopPropagation();setOpenTables(v=>v.filter(x=>x!==key));if(dataTable===key)setDataTable(null)}}>×</button></div>)}
                    <Tooltip title="工程导入详情">
                      <button
                        className="plain"
                        aria-label="工程导入详情"
                        onClick={() => setSourceDialog("details")}
                      >
                        <Icon name="plus" />
                      </button>
                    </Tooltip>
                    <div className="grow" />
                    <button className="plain" aria-label="显示右侧菜单" title="右侧菜单" onClick={()=>{setRightMenu(v=>!v);setAi(false)}}><Icon name="panelLeft"/></button>
                    <button className="plain" aria-label="图标与单元样例" title="图标与单元样例" onClick={()=>setSamplesOpen(true)}><Icon name="library"/></button>
                    <Dropdown
                      open={layoutOpen}
                      onOpenChange={setLayoutOpen}
                      menu={{
                        items: [
                          { key: "reset-layout", label: "恢复默认布局", icon: <Icon name="layout" /> },
                          {
                            key: "left",
                            label: left ? "隐藏左侧面板" : "显示左侧面板",
                            icon: <Icon name="panelLeft" />,
                          },
                          {
                            key: "info",
                            label: info ? "折叠信息区" : "展开信息区",
                            icon: <Icon name="info" />,
                          },
                          {
                            key: "ai",
                            label: ai ? "关闭 AI 助手" : "打开 AI 助手",
                            icon: <Icon name="cube" />,
                          },
                        ],
                        onClick: ({ key }) => act(key),
                      }}
                    >
                      <button className={`plain layout-trigger ${layoutOpen?'is-open':''}`} aria-label="布局设置">
                        <Icon name="chevronDown" />
                      </button>
                    </Dropdown>
                  </div>
                  {dataTable && <ProjectTable key={projectIndex+dataTable} kind={dataTable} model={projectModel} onEdit={editCell} onSelect={selectTableRow} selectedIds={selectedIds} nodeIds={nodeIds} activeRow={activeRow}/>}

                  <div className="viewport" style={dataTable?{display:"none"}:undefined}>
                    <div className="viewport-top">
                    {!empty && mode === "model" && (
                      <StageSelectionBar
                        stages={(projectModel.constructionStages||[]).map(s=>s.name)}
                        validNodeIds={allNodeIds} validElementIds={allElementIds}
                        index={projectModel.constructionStages?.length?stageIndex:undefined}
                        onStage={i=>{setStageIndex(i);setSourceDialog("stages")}}
                        onManage={() => setSourceDialog("stages")}
                        nodeIds={nodeIds}
                        elementIds={selectedIds}
                        target={selectionTarget}
                        onTarget={chooseTarget}
                        onNodes={canvasNodes}
                        onElements={canvasElements}
                      />
                    )}
                    <div className="canvas-analysis-actions">
                      <Button type="primary" icon={<Icon name="run"/>} disabled={empty||progress!==null} onClick={run}>运行分析</Button>
                      <Button type={!post?'primary':'default'} ghost={!post} onClick={()=>{exitPost();setTab('节点/单元')}}>前处理</Button>
                      <Button onClick={()=>{setTab('结果');enterPost()}}>后处理</Button>
                    </div>
                    <div className="viewport-header">
                    {hiddenIds.length > 0 && (
                      <Button
                        className="show-all-model"
                        onClick={() => setHiddenIds([])}
                      >
                        恢复全部显示（已隐藏 {hiddenIds.length} 个单元）
                      </Button>
                    )}
                    {!empty &&
                      !result &&
                      !aiStale &&
                      aiProposal &&
                      ["pending", "undone"].includes(aiStatus) && (
                        <div className="load-preview-tag">
                          <Tag color="gold">
                            待应用荷载 · 单元 {aiProposal.range}
                          </Tag>
                        </div>
                      )}
                    </div>
                    </div>

                    <ProjectCanvas key={projectIndex} ref={bridge} model={projectModel} nodeIds={nodeIds} selectionTarget={selectionTarget} onSelectNodes={canvasNodes} selectedIds={selectedIds} hiddenIds={hiddenIds} display={display} onSelectRange={canvasElements} opacity={modelOpacity} caseId={projectCase} grid={grid} resultView={post} onViewChange={setActiveView}/>
                    {post&&<PostPanel value={post} onChange={setPost} onExit={exitPost} onExport={exportPostCsv}/>}
                    {post&&<ResultLegend type={post.type} legendStyle={post.legendStyle} fontSize={post.fontSize} visible={post.legend}/>}
                    <div
                      className="viewport-tool-rail"
                      aria-label="视图与选择工具"
                    >
                      {[
                        ["rotate", "旋转", "rotate-tool"],
                        ["pan", "平移", "pan-tool"],
                        ["select", "选择单元", "select-element"],
                        ["box", "框选", "range-select"],
                      ].map(([t, label, action]) => (
                        <Tooltip key={t} title={label} placement="left">
                          <button
                            aria-label={label}
                            aria-pressed={actionSelected(action)}
                            disabled={commandDisabled(action)}
                            className={actionSelected(action) ? "active" : ""}
                            onClick={() => act(action)}
                          >
                            <Icon name={t === "box" ? "boxSelect" : t} />
                          </button>
                        </Tooltip>
                      ))}
                      <hr />
                      {[
                        ["zoomIn", "放大", () => bridge.current?.zoom(1.2)],
                        [
                          "zoomOut",
                          "缩小",
                          () => bridge.current?.zoom(1 / 1.2),
                        ],
                        ["fit", "复位视角", () => bridge.current?.reset()],
                        ["displaySettings", "显示设置", () => act("display-settings")],
                        ["activate", "激活选中单元", () => setActivation(true)],
                        [
                          "deactivate",
                          "钝化选中单元",
                          () => setActivation(false),
                        ],
                        ["eye", "反向激活", () => {setHistory(v=>[...v,currentState()]);setFuture([]);setHiddenIds(allElementIds.filter(id=>!hiddenIds.includes(id)));}],
                        [
                          "invert",
                          "反选",
                          () =>
                            selectionTarget === "node"
                              ? setNodeIds(
                                  allNodeIds.filter((id) => !nodeIds.includes(id)),
                                )
                              : selectRange(
                                  allElementIds.filter((id) => !selectedIds.includes(id)),
                                ),
                        ],
                        [
                          "measure",
                          "测量",
                          () => openEngineering(byId["m-measure"]),
                        ],
                        ["undo", "撤销", undo],
                        ["redo", "重做", redo],
                      ].filter(([, label]) => railMore || !["显示设置", "反向激活", "反选", "测量"].includes(label)).map(([icon, label, fn]) => (
                        <Tooltip key={label} title={label} placement="left">
                          <button
                            aria-label={label}
                            disabled={
                              label === "撤销"
                                ? !history.length
                                : label === "重做"
                                  ? !future.length
                                  : ["激活选中单元", "钝化选中单元"].includes(
                                        label,
                                      )
                                    ? selectionTarget === "node" ||
                                      !selectedIds.length ||
                                      empty
                                    : false
                            }
                            onClick={fn}
                          >
                            <Icon name={icon} />
                          </button>
                        </Tooltip>
                      ))}
                      <hr />
                      <Tooltip title="追加选择" placement="left">
                        <button
                          aria-label="追加选择"
                          aria-pressed={appendSelection}
                          className={appendSelection ? "active" : ""}
                          onClick={() => setAppendSelection((v) => !v)}
                        >
                          <Icon name="plus" />
                        </button>
                      </Tooltip>
                      <Tooltip title="清空选择" placement="left">
                        <button
                          aria-label="清空选择"
                          onClick={() => {
                            setNodeIds([]);
                            selectRange([]);
                          }}
                        >
                          <Icon name="deselect" />
                        </button>
                      </Tooltip>
                      <Tooltip title={railMore ? "收起低频工具" : "更多工具：显示设置、反向激活、反选、测量、透明度"} placement="left">
                        <button
                          aria-label={railMore ? "收起低频工具" : "更多工具"}
                          aria-expanded={railMore}
                          className={railMore ? "active rail-more" : "rail-more"}
                          onClick={() => setRailMore((v) => !v)}
                        >
                          <Icon name={railMore ? "chevronUp" : "chevronDown"} />
                        </button>
                      </Tooltip>
                      {railMore && <label className="opacity-control" title="模型不透明度">
                        <span>透明</span>
                        <input
                          aria-label="模型不透明度"
                          type="range"
                          min="0.15"
                          max="1"
                          step="0.05"
                          value={modelOpacity}
                          onChange={(e) =>
                            setModelOpacity(Number(e.target.value))
                          }
                        />
                      </label>}
                    </div>
                    {!empty && mode === "model" && !post && (
                    <div className="viewport-status-row">
                    {!result && (
                      <div className="selection-chip">
                        <span className="gold-dot" />
                        <span
                          title={formatIdExpression(
                            selectionTarget === "node" ? nodeIds : selectedIds,
                          )}
                        >
                          {selectionTarget === "node" ? "节点" : "单元"} ID ·{" "}
                          {formatIdExpression(
                            selectionTarget === "node" ? nodeIds : selectedIds,
                          ) || "未选择"}
                        </span>
                        <small>
                          {
                            (selectionTarget === "node" ? nodeIds : selectedIds)
                              .length
                          }{" "}
                          个 · {appendSelection ? "追加选择" : "替换选择"}
                        </small>
                      </div>
                    )}
                      <div className="stage-caption">
                        显示{" "}
                        {projectModel.elements.length - hiddenIds.length} / {projectModel.elements.length}
                        单元 <span>阶段仅查阅</span>
                      </div>
                    </div>
                    )}
                    {result && legend && (
                      <div className="result-legend">
                        <b>
                          {resultType === "内力"
                            ? "My"
                            : resultType === "位移"
                              ? "Uz"
                              : resultType === "应变"
                                ? "ε"
                                : "σ"}{" "}
                          ({resultUnit(resultType)})
                        </b>
                        {resultLegend(resultType, loadCase).map((value, i) => (
                          <div key={i}>
                            <i
                              style={{
                                background: resultColor(value, resultType),
                              }}
                            />
                            <span>{value.toFixed(1)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {result && labels && selectedIds.length > 0 && (
                      <div className="result-summary">
                        {selectedIds.length > 1 ? "当前查看 · " : ""}单元{" "}
                        {selected}　
                        {sampleValue((selected - 1) / 99, resultType, loadCase)}{" "}
                        {resultUnit(resultType)} <span>示例值</span>
                      </div>
                    )}
                    {mode === "section" && (
                      <div className="section-dimensions">
                        <Tag>宽 {draft.width} m</Tag>
                        <Tag>高 {draft.height} m</Tag>
                      </div>
                    )}
                    {mode !== "section" && (
                      <NineViews
                        active={activeView}
                        onView={(v) => {
                          setActiveView(v);
                          bridge.current?.view(v);
                        }}
                      />
                    )}

                    <div className="viewport-hint">
                      {mode === "section"
                        ? "滚轮缩放 · 拖动平移"
                        : "拖动旋转 · 右键平移 · 滚轮缩放 · 点击选择"}
                    </div>
                    {empty && (
                      <div className="workspace-overlay">
                        <Icon name="cube" className="empty-state-cube" />
                        <h2>开始新的桥梁模型</h2>
                        <p>打开示例，体验建模与结果分析流程</p>
                        <Button
                          type="primary"
                          icon={<Icon name="open" />}
                          onClick={() => setOpenDlg("open")}
                        >
                          打开连续梁桥示例
                        </Button>
                      </div>
                    )}
                    {progress !== null && (
                      <div className="workspace-overlay solving">
                        <div className="solve-dialog">
                          <b>正在模拟分析</b>
                          <p>
                            {progress < 35
                              ? "检查模型与边界条件"
                              : progress < 75
                                ? "生成演示结果"
                                : "整理结果数据"}
                          </p>
                          <Progress percent={progress} />
                          <span>交互演示 · 不调用真实求解器</span>
                          <Button onClick={cancel}>取消分析</Button>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </Splitter.Panel>
              <Splitter.Panel
                defaultSize="20%"
                size={!info ? 36 : undefined}
                min={info ? 100 : 36}
                max="45%"
                resizable={info}
              >
                <div className="log-pane">
                  <div className="pane-head">
                    <div className="compact-tabs">
                      {["信息", "警告", "错误", "Python"].map((t) => (
                        <button
                          key={t}
                          className={logTab === t ? "active" : ""}
                          onClick={() => {
                            setLogTab(t);
                            setInfo(true);
                          }}
                        >
                          {t}
                          {t === "警告" && (
                            <span className="warning-count">{warnings}</span>
                          )}
                          {t === "错误" && (
                            <span className="muted">{errors}</span>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="grow" />
                    <Tooltip title={info ? "折叠信息区" : "展开信息区"}>
                      <button
                        aria-label={info ? "折叠信息区" : "展开信息区"}
                        className="plain"
                        onClick={() => setInfo((x) => !x)}
                      >
                        <Icon name={info ? "chevronDown" : "chevronUp"} />
                      </button>
                    </Tooltip>
                  </div>
                  {info &&
                    (logTab === "Python" ? (
                      <div className="python-panel">
                        <Input.TextArea
                          aria-label="Python 示例脚本"
                          value={script}
                          onChange={(e) => setScript(e.target.value)}
                          spellCheck={false}
                        />
                        <div className="python-side">
                          <small>Python · 编辑预览</small>
                          <Button
                            size="small"
                            onClick={() => {
                              setScriptOutput(
                                "脚本编辑内容已保留。尚未接入 Python 运行环境，未修改工程。",
                              );
                              log("未接入 Python 环境，脚本未执行。");
                            }}
                          >
                            运行脚本
                          </Button>
                          <pre>{scriptOutput}</pre>
                        </div>
                      </div>
                    ) : (
                      <div className="log-body" ref={logBody}>
                        <table>
                          <thead>
                            <tr>
                              <th>时间</th>
                              <th>类型</th>
                              <th>信息</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredLogs.map((l) => (
                              <tr key={l.id} className={l.type}>
                                <td>{l.time}</td>
                                <td>
                                  <span className="log-severity">
                                    <Icon name={l.type} className="sev-icon" />
                                    <span>{l.type === "warning" ? "警告" : l.type === "error" ? "错误" : "信息"}</span>
                                  </span>
                                </td>
                                <td>{l.text}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {!filteredLogs.length && (
                          <div className="log-empty">暂无{logTab}记录</div>
                        )}
                      </div>
                    ))}
                </div>
              </Splitter.Panel>
            </Splitter>
          </Splitter.Panel>
          {rightMenu && !ai && <Splitter.Panel size={aiWidth} min={245} max="35%">
            <SideDock side="right" pane={sidePaneRight} onPane={setSidePaneRight} projectTab={projectTabRight} onProjectTab={setProjectTabRight}
              onClose={()=>setRightMenu(false)} closeLabel="收起右侧菜单" model={projectModel} projectName={project.name}
              selectedIds={selectedIds} nodeIds={nodeIds} definitions={definitions} empty={empty} material={section.material}
              onItem={(key)=>projectItem(key,projectTabRight,"right")} onTable={openTable}
              kind={sideEdit.right.kind} onKind={(k)=>{patchSide("right",{kind:k,engineering:null,record:null});setDialog(null)}}
              engineeringId={sideEdit.right.engineering?.id} engineeringOption={sideEdit.right.engineering}
              editCommands={commandsFor(sideEdit.right.kind)} onRunCommand={(id)=>executeCommand(byId[id],"right")}
              setTarget={setEditorTargetRight} formOpen={(dialogSide==="right"&&!!dialog&&inlineTypes.includes(dialog.type))}
              onEditCell={editCell} onOpenSectionManager={setManagerKind} onActivate={()=>activateDock("right")}
              footerText={`${project.name} · 源数据单位待确认`}/>
          </Splitter.Panel>}
          {ai && (
            <Splitter.Panel size={aiWidth} min={320} max={480}>
              <aside className="ai-panel"><button className="back-to-menu" onClick={()=>{setAi(false);setRightMenu(true)}}><Chevron dir="left" size={10}/> 返回项目／编辑菜单</button>
                <div className="pane-head ai-head">
                  <b>
                    <Icon name="ai" />
                    <span className="ai-word"><span className="ai-en">AI</span><span className="ai-zh">助手</span></span><span className="ai-badge">演示</span>
                  </b>
                  <div className="ai-head-actions">
                    {aiConversation.length > 0 && (
                      <Tooltip title="新对话">
                        <button
                          className="plain"
                          aria-label="新对话"
                          onClick={resetAi}
                        >
                          <Icon name="plus" />
                        </button>
                      </Tooltip>
                    )}
                    <button
                      className="plain"
                      aria-label="关闭 AI 助手"
                      onClick={() => setAi(false)}
                    >
                      <Icon name="close" />
                    </button>
                  </div>
                </div>
                <div className="ai-subtitle">当前工程 · AI 后端未接入</div>
                <div
                  className="ai-conversation"
                  ref={aiBody}
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    followAi.current =
                      el.scrollHeight - el.scrollTop - el.clientHeight < 48;
                  }}
                >
                  {!aiConversation.length && (
                    <div className="ai-welcome">
                      <div className="ai-welcome-icon">
                        <AiHero />
                      </div>
                      <h3>{empty ? "先打开一个模型" : "让建模更从容"}</h3>
                      <p>
                        {empty
                          ? "打开示例，选择梁单元后即可预览 AI 荷载建议。"
                          : "此版保留 AI 助手布局；尚未生成或应用工程建议。"}
                      </p>
                      {empty ? (
                        <Button
                          block
                          type="primary"
                          icon={<Icon name="open" />}
                          onClick={() => setOpenDlg("open")}
                        >
                          打开连续梁桥示例
                        </Button>
                      ) : (
                        <>
                          <div className="ai-suggest-label">试试这样问</div>
                          <button
                            type="button"
                            className="ai-suggestion"
                            onClick={() => askAi("为选中的梁单元施加均布活载")}
                          >
                            <Icon name="beamLoad" />
                            <span>
                              <b>为梁单元添加均布活载</b>
                              <small>基于当前选中单元，生成荷载参数预览</small>
                            </span>
                            <Icon
                              name="chevronRight"
                              className="ai-suggestion-arrow"
                            />
                          </button>
                          <button
                            type="button"
                            className="ai-suggestion"
                            onClick={() => askAi("模拟离线失败")}
                          >
                            <Icon name="warning" />
                            <span>
                              <b>查看失败与重试状态</b>
                              <small>演示生成失败时的反馈与重试</small>
                            </span>
                            <Icon
                              name="chevronRight"
                              className="ai-suggestion-arrow"
                            />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                  {aiConversation.map((m, i) => (
                    <div className={`chat ${m.role}`} key={i}>
                      {m.role !== "user" && (
                        <span className="chat-avatar">
                          <Icon name="ai" />
                        </span>
                      )}
                      <div>
                        {m.text}
                        {m.role === "error" && (
                          <Button
                            size="small"
                            onClick={() => askAi("重试生成均布荷载建议")}
                          >
                            重试
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                  {aiLoading && (
                    <div className="ai-thinking" role="status">
                      <span className="chat-avatar">
                        <Icon name="ai" />
                      </span>
                      <span className="ai-dots" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      正在准备示例建议…
                      <Button
                        type="text"
                        size="small"
                        onClick={() => {
                          clearTimeout(aiTimer.current);
                          setAiLoading(false);
                          setAiConversation((v) => [
                            ...v,
                            {
                              role: "assistant",
                              text: "已停止生成，你可以修改任务后重试。",
                            },
                          ]);
                        }}
                      >
                        停止
                      </Button>
                    </div>
                  )}
                  {aiProposal && (
                    <div className="proposal">
                      <b>荷载参数预览</b>
                      <Descriptions
                        column={1}
                        size="small"
                        bordered
                        items={[
                          {
                            key: "1",
                            label: "作用对象",
                            children: (
                              <span title={`单元 ${aiProposal.range}`}>
                                单元 {aiProposal.range} · 共{" "}
                                {aiProposal.ids.length} 个
                              </span>
                            ),
                          },
                          { key: "2", label: "荷载工况", children: "活载" },
                          { key: "3", label: "方向", children: "全局 Z" },
                          {
                            key: "4",
                            label: "荷载值",
                            children: (
                              <InputNumber
                                aria-label="AI 建议荷载值"
                                value={aiProposal.value}
                                controls={false}
                                suffix="kN/m"
                                onChange={(value) => {
                                  setAiProposal((p) => ({
                                    ...p,
                                    id: Date.now(),
                                    value,
                                    appliedOnce: false,
                                  }));
                                  setAiPending(true);
                                }}
                              />
                            ),
                          },
                        ]}
                      />
                      {aiStale && aiStatus !== "applied" && (
                        <Alert
                          type="warning"
                          showIcon
                          title="选择范围已改变"
                          description="请基于当前选择重新生成，避免施加到错误对象。"
                          action={
                            <Button
                              size="small"
                              onClick={() =>
                                askAi("为选中的梁单元施加均布活载")
                              }
                            >
                              重新生成
                            </Button>
                          }
                        />
                      )}
                      <Alert
                        type={aiStatus === "applied" ? "success" : "warning"}
                        title={
                          aiStatus === "applied"
                            ? "已应用到模型"
                            : aiStatus === "undone"
                              ? "已撤销，可再次应用"
                              : "尚未修改模型"
                        }
                        showIcon
                      />
                      <Button
                        type="primary"
                        block
                        disabled={
                          aiStatus === "applied" ||
                          aiStale ||
                          !Number.isFinite(aiProposal.value) ||
                          empty
                        }
                        onClick={applyAi}
                      >
                        应用到模型
                      </Button>
                      <Button
                        type="text"
                        block
                        disabled={!history.length}
                        onClick={undo}
                      >
                        撤销上次操作
                      </Button>
                    </div>
                  )}
                </div>
                <div className="ai-composer">
                  <div className="ai-input-box">
                    <div className="ai-context">
                      <span className="gold-dot" />
                      上下文 ·{" "}
                      {empty
                        ? "空白工作区"
                        : selectedIds.length === 1
                          ? `单元 ${selected}`
                          : selectedIds.length
                            ? `${selectedIds.length} 个单元`
                            : "未选择对象"}
                    </div>
                    <Input.TextArea
                      variant="borderless"
                      aria-label="描述建模任务"
                      placeholder="描述建模任务，例如：为单元 21–40 施加均布活载"
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      autoSize={{ minRows: 2, maxRows: 5 }}
                      onPressEnter={(e) => {
                        if (
                          !e.shiftKey &&
                          !e.nativeEvent.isComposing &&
                          e.keyCode !== 229
                        ) {
                          e.preventDefault();
                          askAi();
                        }
                      }}
                    />
                    <div className="ai-input-actions">
                      <span>Enter 发送 · Shift + Enter 换行</span>
                      <Button
                        type="primary"
                        icon={<Icon name="send" />}
                        aria-label="发送 AI 消息"
                        loading={aiLoading}
                        disabled={empty || (!aiInput.trim() && !aiLoading)}
                        onClick={() => askAi()}
                      />
                    </div>
                  </div>
                  <div className="ai-footer">
                    <Icon name="info" /> 建议需确认后应用 · 不连接真实 AI
                  </div>
                </div>
              </aside>
            </Splitter.Panel>
          )}
        </Splitter>
      </main>
      <footer className="statusbar">
        <button
          className="definitions-entry"
          onClick={() => setDefinitionManager(true)}
        >
          <Icon name="library" />
          参数定义 {definitions.length}
        </button>
        <span className="status-divider" />
        <span className="status-dot" />
        {progress !== null
          ? "模拟分析中…"
          : mode === "section"
            ? "截面编辑"
            : "就绪"}
        <div className="grow" />
        <span>源单位待确认</span><span style={{display:"none"}}>单位制：</span>
        <Select
          variant="borderless"
          style={{display:"none"}} aria-label="显示单位制"
          value={units}
          options={[{ value: "kN · m" }]}
          onChange={setUnits}
        />
        <span className="status-divider" />
        全局坐标系{" "}
        <span className="coordinates">
          {nodeIds.length===1?(()=>{const n=projectModel.nodes.find(n=>n.id===nodeIds[0]);return n?`X: ${n.x}  Y: ${n.y}  Z: ${n.z}`:'未选择对象'})():`已选 ${nodeIds.length} 节点 · ${selectedIds.length} 单元`}

        </span>
        <span className="status-divider" />
        <button
          className="removed-status-grid"
          onClick={() => setGrid((x) => !x)}
        >
          <Icon name="grid" /> 网格
        </button>
        <Tooltip title="撤销上一步">
          <button aria-label="撤销" disabled={!history.length} onClick={undo}>
            <Icon name="undo" />
          </button>
        </Tooltip>
        <Tooltip title="重做">
          <button aria-label="重做" disabled={!future.length} onClick={redo}>
            <Icon name="redo" />
          </button>
        </Tooltip>
      </footer>
      <SourceDialog type={sourceDialog} model={projectModel} name={project.name} stage={stageIndex} onClose={()=>setSourceDialog(null)}/>
      <ProjectOpenDialog open={openDlg==="open"} projects={projects} activeIndex={projectIndex} onSwitch={switchProject} onImport={importProject} onClose={()=>setOpenDlg(null)}/>
      <ProjectNewDialog open={openDlg==="new"} onClose={()=>setOpenDlg(null)} onOpenExisting={()=>setOpenDlg("open")}/>
      <MeasureDialog open={openDlg==="measure"} model={projectModel} nodeIds={nodeIds} onClose={()=>setOpenDlg(null)}/>
      {managerKind&&<MaterialSectionManager key={projectIndex+managerKind} kind={managerKind} initialAdd={managerAutoAdd} onKindChange={setManagerKind} model={projectModel} projectName={project.name}
        samples={sampleStore[`${projectIndex}:${managerKind}`]||[]} onSamplesChange={v=>setSampleStore(o=>({...o,[`${projectIndex}:${managerKind}`]:v}))}
        selectedElementCount={selectedIds.length} onAssign={assignSource} onClose={()=>{setManagerKind(null);setManagerAutoAdd(false)}}/>}
      <MaterialManager open={materialsOpen} onClose={()=>setMaterialsOpen(false)} onApply={material=>commit({section:{...section,material}},`已指派材料 ${material}`)}/>
      <DesignReview open={samplesOpen} onClose={()=>setSamplesOpen(false)}/>
      <CommandCenter
        open={commandCenter}
        initialTab={centerTab}
        onClose={() => setCommandCenter(false)}
        onRun={executeCommand}
      />
      {["left", "right"].map((sd) => (
        <EngineeringDialog
          key={`${sd}-${projectIndex}`}
          inlineTarget={sideEdit[sd].engineering?.label.includes("管理器") ? null : targetFor(sd)}
          command={sideEdit[sd].engineering?.label.includes("管理器") || targetFor(sd) ? sideEdit[sd].engineering : null}
          record={sideEdit[sd].record}
          context={{...loadContext,materials:[...loadContext.materials,...(sampleStore[`${projectIndex}:materialPresets`]||[]).map(r=>`${r.id} · ${r.name}`)],sections:[...loadContext.sections,...(sampleStore[`${projectIndex}:sectionPresets`]||[]).map(r=>`${r.id} · ${r.name}`)],onManage:k=>{setManagerAutoAdd(true);setManagerKind(k)}}}
          selected={selectedIds.length ? selected : 0}
          onClose={() => patchSide(sd, { engineering: null, record: null })}
          onSave={(rec) => saveDefinition(rec, sd)}
        />
      ))}
      <DefinitionsManager
        open={definitionManager}
        records={definitions}
        onClose={() => setDefinitionManager(false)}
        onEdit={(r) => {
          setDefinitionManager(false);
          openEngineering(byId[r.commandId], r);
        }}
        onDelete={(id) =>
          commit(
            { definitions: definitions.filter((r) => r.id !== id) },
            "已删除参数草稿。",
          )
        }
        onExport={exportDefinitions}
        onImport={importDefinitions}
        onNew={() => {
          setDefinitionManager(false);
          setCenterTab(null);
          setCommandCenter(true);
        }}
      />
      <SelectionDialog mode={selectionDialog} model={projectModel} visibleElementIds={visibleProject(projectModel,hiddenIds,projectCase).elements.map(e=>e.id)} onApply={ids=>{chooseTarget("element");if(!appendSelection)setNodeIds([]);selectRange(appendSelection?[...selectedIds,...ids]:ids);setSelectionDialog(null)}} onClose={()=>setSelectionDialog(null)}/>
      <DisplayDialog engineeringProject panel={displayPanel}
        open={displayOpen}
        onClose={() => setDisplayOpen(false)}
        value={display}
        onChange={setDisplay}
      />
      <ModuleWorkbench
        module={specialModule}
        records={definitions}
        onClose={() => setSpecialModule(null)}
        onCommand={(c) => openEngineering(c)}
        onSave={saveDefinition}
        onExport={exportDefinitions}
      />
      <Modal
        centered
        open={jobManager}
        title="作业管理器"
        onCancel={() => setJobManager(false)}
        footer={null}
        width={640}
      >
        <div className="manager-row">
          <Icon name="job" />
          <div>
            <b>连续梁桥 · {analysisType}</b>
            <span>
              {progress !== null
                ? "模拟分析进行中"
                : hasResult
                  ? "示例结果可查看"
                  : "等待提交"}
            </span>
          </div>
          {progress !== null ? (
            <Button danger onClick={cancel}>
              取消分析
            </Button>
          ) : (
            <Button
              type="primary"
              onClick={() => {
                setJobManager(false);
                run();
              }}
            >
              运行分析
            </Button>
          )}
        </div>
        {progress !== null && <Progress percent={progress} />}
        <p className="muted">
          模拟作业不连接真实求解器。配置的新作业保存在参数定义中。
        </p>
        <Button
          onClick={() => {
            setJobManager(false);
            openEngineering(byId["g-35"]);
          }}
        >
          创建作业参数
        </Button>
      </Modal>
      <DockDialog
        inlineTarget={inlineTypes.includes(dialog?.type) ? targetFor(dialogSide) : null}
        centered
        open={!!dialog}
        title={dialog?.title}
        onCancel={() => setDialog(null)}
        footer={null}
        width={dialog?.type === "help" ? 660 : 520}
        destroyOnHidden
      >
        {dialog?.type === "scope" ? (
          <>
            <Alert
              type="info"
              showIcon
              title="本轮暂未覆盖此命令"
              description="当前原型已实现截面参数编辑、单元选择、模拟分析、结果切换与 AI 荷载建议。此命令保留入口，尚不修改模型。"
            />
            <div className="modal-actions">
              <Button type="primary" onClick={() => setDialog(null)}>
                知道了
              </Button>
            </div>
          </>
        ) : dialog?.type === "help" ? (
          <div className="help-content">
            <p>
              Base CAE 浏览器交互原型，采用白色导航与 Ant Design 控件，模拟 Qt
              桌面布局。
            </p>
            <ol>
              <li>点击模型选择单元，拖动旋转，右键平移，滚轮缩放。</li>
              <li>在左侧修改截面参数并应用，支持撤销与重做。</li>
              <li>运行模拟分析，切换工况、结果类型、图例与数值标注。</li>
              <li>展开 AI 助手，预览建议后应用至示例模型。</li>
              <li>从“设计 → 创建截面”进入二维编辑并返回。</li>
              <li>拖动面板分隔线调整布局，从视图菜单恢复。</li>
            </ol>
            <Alert
              type="info"
              showIcon
              title="模型、AI 与结果均为交互演示"
              description="不连接求解器或真实 AI；Python 内容不会执行。保存下载参数 JSON，结果可下载 CSV。未覆盖命令会明确提示。"
            />
            <p className="muted">
              Ctrl / ⌘ + S：保存参数　Ctrl / ⌘ +
              Z：撤销　Esc：关闭弹窗或取消分析
            </p>
          </div>
        ) : dialog?.type === "section" ? (
          <>
            <div className="manager-row">
              <Icon name="section" />
              <div>
                <b>箱梁 01</b>
                <span>
                  单箱单室 · {section.width} × {section.height} m ·{" "}
                  {section.material}
                </span>
              </div>
              <Button
                onClick={() => {
                  setDialog(null);
                  setSidePane("edit");
                  patchSide("left", { kind: "截面", engineering: null, record: null });
                  setDialog(null);
                  setPropertyTab("属性编辑");
                  setLeft(true);
                }}
              >
                编辑参数
              </Button>
            </div>
            <div className="modal-actions">
              <Button
                type="primary"
                icon={<Icon name="plus" />}
                onClick={() => {
                  setDialog(null);
                  enterModule();
                }}
              >
                创建截面
              </Button>
            </div>
          </>
        ) : dialog?.type === "material" ? (
          <>
            <label className="vertical-field">
              混凝土等级
              <Select
                aria-label="混凝土等级"
                value={materialDraft}
                onChange={setMaterialDraft}
                options={["C40", "C50", "C60"].map((value) => ({ value }))}
              />
            </label>
            <Descriptions
              column={1}
              items={[
                { key: "a", label: "材料类型", children: "混凝土（示例）" },
                {
                  key: "b",
                  label: "参数状态",
                  children: "用于原型交互，不作为工程材料数据",
                },
              ]}
            />
            <div className="modal-actions">
              <Button
                type="primary"
                onClick={() => {
                  commit(
                    { section: { ...section, material: materialDraft } },
                    `材料已修改为 ${materialDraft}。`,
                  );
                  setDraft({ ...draft, material: materialDraft });
                  setDialog(null);
                }}
              >
                应用材料
              </Button>
            </div>
          </>
        ) : dialog?.type === "boundary" ? (
          <>
            <Alert type="info" title="支座属性（示例只读）" showIcon />
            <Descriptions
              bordered
              column={1}
              style={{ marginTop: 16 }}
              items={[
                { key: "1", label: "支座数量", children: "4" },
                {
                  key: "2",
                  label: "支座位置",
                  children: "X = -48 / -16 / 16 / 48 m",
                },
                { key: "3", label: "类型", children: "示例固定与滑动约束" },
              ]}
            />
          </>
        ) : dialog?.type === "beamload" ? (
          <>
            <Alert
              type="info"
              title="作用范围：单元 21–40，方向：全局 Z"
              showIcon
            />
            <label className="vertical-field" style={{ marginTop: 16 }}>
              均布活载
              <InputNumber
                aria-label="均布活载"
                value={loadDraft}
                onChange={setLoadDraft}
                suffix="kN/m"
              />
            </label>
            <div className="modal-actions">
              <Button
                type="primary"
                disabled={!Number.isFinite(loadDraft) || empty}
                onClick={() => {
                  commit(
                    {
                      load: {
                        value: loadDraft,
                        range: "21–40",
                        direction: "全局 Z",
                        case: "活载",
                      },
                    },
                    `已施加均布活载 ${loadDraft} kN/m（演示）。`,
                  );
                  setDialog(null);
                }}
              >
                应用荷载
              </Button>
            </div>
          </>
        ) : dialog?.type === "loadcase" ? (
          <Descriptions
            bordered
            column={1}
            items={[
              { key: "1", label: "工况 1", children: "恒载" },
              { key: "2", label: "工况 2", children: "活载" },
              {
                key: "3",
                label: "组合 01",
                children: "示例组合，不用于实际设计",
              },
            ]}
          />
        ) : dialog?.type === "element" ? (
          <>
            <label className="vertical-field">
              梁单元编号（1–100）
              <InputNumber
                aria-label="梁单元编号"
                min={1}
                max={100}
                precision={0}
                value={selectionDraft}
                onChange={setSelectionDraft}
              />
            </label>
            <div className="modal-actions">
              <Button
                type="primary"
                disabled={
                  empty ||
                  !Number.isInteger(selectionDraft) ||
                  selectionDraft < 1 ||
                  selectionDraft > 100
                }
                onClick={() => {
                  selectElement(selectionDraft);
                  setDialog(null);
                }}
              >
                选中
              </Button>
            </div>
          </>
        ) : dialog?.type === "analysis-settings" ? (
          <>
            <label className="vertical-field">
              分析类型
              <Select
                aria-label="分析类型"
                value={analysisType}
                onChange={setAnalysisType}
                options={["线性静力分析", "施工阶段分析"].map((value) => ({
                  value,
                }))}
              />
            </label>
            <Alert
              type="info"
              showIcon
              title="本原型仅演示分析进度与结果切换"
            />
            <div className="modal-actions">
              <Button
                type="primary"
                onClick={() => {
                  setDialog(null);
                  run();
                }}
              >
                开始模拟分析
              </Button>
            </div>
          </>
        ) : dialog?.type === "stages" ? (
          <>
            <div className="stage-list">
              {stages.map((s, i) => (
                <div key={i}>
                  <span>{s}</span>
                  <Button
                    type="text"
                    danger
                    icon={<Icon name="delete" />}
                    aria-label={`删除阶段 ${i + 1}`}
                    disabled={stages.length <= 1}
                    onClick={() =>
                      modal.confirm({
                        centered: true,
                        title: "删除该演示阶段？",
                        content: s,
                        okText: "删除",
                        cancelText: "取消",
                        onOk: () => {
                          setStages((v) => v.filter((_, j) => i !== j));
                          setStageInactive(
                            Object.fromEntries(
                              stages
                                .filter((_, j) => j !== i)
                                .map((_, j) => [
                                  j,
                                  stageInactive[j >= i ? j + 1 : j] || [],
                                ]),
                            ),
                          );
                          setStageIndex((n) => Math.max(0, n >= i ? n - 1 : n));
                          setHistory([]);
                          setFuture([]);
                          setDirty(true);
                          log(`已删除演示阶段：${s}`);
                        },
                      })
                    }
                  />
                </div>
              ))}
            </div>
            <Button
              icon={<Icon name="plus" />}
              onClick={() => {
                setStageInactive((v) => ({ ...v, [stages.length]: [] }));
                setDirty(true);
                setStages((v) => [...v, `阶段 ${v.length + 1} · 新建阶段`]);
                log("已添加演示施工阶段。");
              }}
            >
              添加阶段
            </Button>
          </>
        ) : null}
      </DockDialog>
    </div>
  );
}
