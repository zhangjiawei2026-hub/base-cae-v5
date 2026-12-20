# Prototype Instructions

## Compact review variant

- Customer feedback: slightly smaller spacing feels more refined. Keep this version moderately compact by reducing whitespace, not globally scaling typography or icons.
- `src/compact.css` is the final style layer. Preserve the existing splitter resizing, icon artwork, readable type sizes and functional behavior.

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Durable design decisions from this task

- The user selected the first, light Base CAE workstation direction.
- Keep the titlebar, navigation, and ribbon white. Use Ant Design typography, neutral text hierarchy, outlined icons, and compact component styling. Blue belongs in focused/selected states and the primary action, not a filled top navigation band.
- Keep ribbon commands in a compact, aligned icon grid: one consistent icon stage and text baseline, quiet group dividers, and visible selected states for toggles.
- This is a Qt-oriented Windows desktop design. The HTML prototype should preserve dockable panels, a large bridge-engineering viewport, persistent units and coordinates, and a compact bottom log.
- Use the supplied SIPESC 星派仿真 brand logo from the Illustrator PDF-compatible file. Preserve the actual mark.
- The HTML deliverable should be interactive and clearly distinguish illustrative model/analysis/AI data from real calculations.
- The latest feedback makes the ribbon icon-only: remove command captions and group captions from the strip, keep accessible names and hover tooltips, and use the recovered height for the model workspace. Keep the primary “运行分析” action labeled.
- Use a consistent 24-unit outline icon family with 1.6-unit strokes and 21px ribbon glyphs.
- Keep the model canvas quiet: grouped floating viewport tools, reduced mesh-line contrast, direct axonometric/front/top view controls, and compact model metadata.
- All modal dialogs, including confirmation dialogs, must be horizontally and vertically centered in the application viewport.
- Hover and selected states use one pale-blue background on the button only; the nested icon stage stays transparent with no border. AI entry uses stronger blue icon and semibold text for prominence.
- Close and exit actions use red foreground for both labels and icons, including the “退出截面” button. Hover may use a single pale-red background.
- Keep a single pale-blue button background on the AI assistant entry even at rest, with a modestly deeper blue on hover or active. Do not create a second nested icon background.
- Information commands use the same 24-unit, 1.6-stroke outline family as the rest of the ribbon; avoid filled information icons.
- The model viewport grid needs visible but restrained contrast; keep major and minor grid lines distinguishable. The 3D axes should be legible with X/Y/Z labels at their tips.
- The AI icon in the top entry should be smaller and finer than the welcome illustration: 18px with about 1.45px outline strokes.
- The AI modeling mark is the vector cube-and-star in `src/ledger/icons.js` (`AI_MARK`), used consistently in the top entry, AI panel header, welcome card and messages (superseded the PNG asset on 2026-09-28). The central empty-workspace illustration must remain the pale-blue outline cube without a sparkle, at approximately 50px; these are distinct icons.
- In the bottom information table, maintain a clear 10px gap between severity icons and the 信息/警告/错误 labels.

## Workbook-driven extension (2026-09-26)

- Use the supplied MIDAS workbook for bridge-workbench navigation and the general ledger for shared structural commands, not unrelated product modules. Keep provenance in `src/ledger/catalog.json`.
- Preserve the current icon-only Ribbon; uncommon commands remain accessible through the command center.
- Advanced engineering forms save parameter drafts with explicit status. Do not imply geometry generation or real solver execution. Definitions must remain editable and importable/exportable as JSON.
- Keep the empty-workspace pale-blue outline cube distinct from the generated AI icon.
- Run `node --test tests/ledger.test.mjs` after command/schema changes, then the build and existing packaging tests. Browser visual/WebGL QA remains required; do not treat DOM-only checks as visual signoff.

## Target desktop resolutions
- Primary targets: 1920×1080 and 2560×1440. Keep 14px readable desktop text and 21px fine outline Ribbon icons; allocate additional space to the canvas instead of globally zooming the interface.
- Default left panel is 19%, AI panel 20% capped at 480px; bottom log 20%. Preserve manual splitter resizing. Verify both resolutions with AI open and centered dialogs, plus effective smaller viewport at system scaling.

## Customer titlebar revision
- Customer now requests a colored top titlebar, superseding the earlier all-white titlebar requirement. Current review version uses pale blue-gray #E4EDF7 with #CAD8E8 bottom divider and dark text. Menu and Ribbon stay white. This specific hue is a design proposal, not a confirmed customer color.

## Icon system v2 and competitor-aligned polish (2026-09-28)
- User asked to align UI with current industry competitors (MIDAS Civil NX, Ansys, Fusion, RFEM-style CAE) with icons as the focus. Icons are now duotone: neutral outline (currentColor, #3A475A) plus fixed semantic accents, still on the 24-unit grid with 1.6 strokes and 21px Ribbon glyphs.
- Semantic accents: model/view #2468C9, properties/sections #1496DB, boundaries #2E9E6A (matches viewport supports), loads #E97857, selection gold #D99A1E/#F5B544 (matches viewport selection), results use the contour gradient, delete/error #E5484D, confirm #2BA471. Add/remove/confirm modifiers are always blue +, red ×, green ✓.
- Single source of truth: `src/ledger/icons.js` (GLYPHS, AI_MARK, CATEGORIES) rendered by `src/CommandIcon.jsx` and `src/ledger/glyph-svg.js`. Primary/danger/disabled buttons fall back to single colour. New UI glyphs replace Ant Design icons in the shell.
- AI mark: brand-blue gradient cube (#1496DB → #123F91) with a gold-orange star (#F5B544 → #E97857), echoing 星派. Stroke 1.5 at 16–18px, 1.6 at 24px, 1.4 at 32px and above.
- AI panel follows copilot conventions: suggestion cards with icons, a context chip showing the current selection, one bordered composer with an inline send button, right-aligned user bubbles, a new-conversation button, and a thin brand gradient line on the panel top.
- Viewport uses a vertical gradient backdrop (#FBFCFE → #E7EDF4); orientation buttons carry view-face icons. Model tree icons are semantic (geometry, element, material, section, support, loads, cases).
- Polish styles live in `src/refresh.css`, loaded last. The icon library page is generated with `node scripts/build-icon-gallery.mjs` into `../Base-CAE-图标库.html`; regenerate it after any icon change. Pre-change backup: `../_backup-20260928-图标优化前/`.

## Customer revision 2026-10-10 (supersedes older icon-only/SIPESC instructions)
- Use 大桥局 text identity pending official logo artwork; title Base CAE v1.0.0. (2026-10-13: the client documents only say "修改logo为大桥局"; no artwork was supplied. The invented blue "桥" badge was removed — show the 大桥局 wordmark in 深科技蓝 #123F91, a divider, then Base CAE v1.0.0. Never draw a substitute mark; swap in the official file when provided.)
- Compact labeled Ribbon with collapse; project/edit tabs replace the separate property dock. Project secondary tabs: tables, work, groups, calculation book. Non-manager forms open in edit sidebar.
- Right vertical canvas tools; centered stage/node/element ID toolbar. Support comma-separated to-ranges with validation and canvas synchronization.
- Nine-view selector uses nine proposed labeled directions pending exact client mapping. Stage activation is demonstrator state only, never a solver result.
- Customer CSS is the final layer. Preserve separate compact version and original source. No deployment implied.

## Spacing repair 2026-10-10
- Labeled Ribbon must override inherited icon-only fixed group/tool heights. Keep two button rows and a separate caption track with a real gap. Long groups scroll separately from fixed run/collapse controls.
- Title project filename and save state use separate flex items with a divider. Never rely on spaces or absolute positioning to separate them.
- Compactness must not cause label overlap; check every Ribbon tab at desktop and scaled dimensions.

## Video checklist revision 2026-10-10
Latest video brief supersedes historical instructions: labeled Ribbon; AI letters; default grid off; activate/deactivate mean show/hide independent of stage. Two identical menu docks share data and have independent tabs. Tables open via double-click in editable central tabs. Manager dialogs and side editors retain existing workflows. Special symbols and nine-view mappings are proposals pending supplied references. Preserve previous version.

## v3 audit implementation (2026-10-11)
- All five imported projects stay in App's full workbench. ProjectCanvas, ProjectData and project-model are the actual data paths; do not restore the standalone ProjectReview early return.
- Coordinate and two-endpoint edits plus assignments use immutable project snapshots and undo/redo. Per-project session copies persist across switching, but reload requires an exported file to preserve edits; source .bridge files are never overwritten.
- Keep raw engineering fields intact. Unit metadata, node offsets, section orientation/extrusion, special-element enums, and exact nine-view mappings remain unconfirmed. Do not label the line model as a section solid or execute fake results.
- Project node/support/load visibility follows visible connected elements; hiding every element removes associated symbols. Preserve unmatched load records in read-only tables.
- UI fixes must be exercised through CUA browser use; raw CDP is not authorized. Layout sampling is not customer acceptance.
- Generated v3 icon gallery stays inside the v3 folder; never overwrite the v2/old gallery.

## v4 customer-comment alignment (2026-10-12)
- Baseline is v3; v4 fixes handoff items 01–10. Do not overwrite v2/v3/original .bridge/icon galleries. v4 node_modules is a symlink (do not copy it into zips).
- Managers (`Managers.jsx`, `manager-records.js`): material and section managers have tabs, table, add/modify/delete and a secondary parameter form. Records added there are 示例 (sample, session-only, marked); real engineering records are read-only with "复制为示例". Cancel never changes rows. Ordinary editing stays in the side dock.
- Per-side editing (`SideDock.jsx`, `sideEdit.{left,right}` + `activeDockRef`): left/right docks have independent pane, category, command and form. Clicking the other dock must never move a form. Switching project clears both sides' forms and drafts-in-flight.
- Load forms take engineering context (`loadContext` → `schemas.js` ctx): 作用对象 follows the selection, 工况/荷载组 come from the current project, no sample leakage. Order: 类型 → 工况 → 荷载组 → 作用对象 → 参数 → 添加/替换/删除.
- Save semantics: project (`dirty`) exports exactly `{model, version}` as `*-v4.bridge`; parameter drafts (`draftDirty`) export `{definitions, illustrative:true}` as `Base-CAE-参数定义.json`. Each indicator clears only after its own export. Imported `.bridge` files go through `parseBridgeText`; invalid files are rejected.
- Table editing: Esc restores and never commits; Enter/blur commit once; invalid values are rejected (`cellCommitAction`). Row highlight is separate from object selection (`rowState`): load records highlight by their own record, the owning element/node is selected in the model.
- Sample post-processing (结果 → 示例后处理): everything is labelled 示例 · 非真实求解结果, exports a CSV with the same note, and exiting restores the real unsolved state (`hasResult` stays false). Never write sample values into model data.
- Display: node/element labels default off; planLabels density rule (>120 labels in view → selected only, with hint). Model-origin marker (0,0,0) is distinct from the corner direction indicator (default: origin off, corner on). New/Open/Measure open their own dialogs (new = 暂不支持 template, open = project list + file import, measure = node A/B distance in source units).
- Density: low-frequency canvas tools fold behind 更多工具; compactness comes from removing whitespace, never from shrinking type/icons (12/11/10/12 px unchanged).
- Browser verification in this round used Playwright (headless Chromium, local dist only; user chose it explicitly) instead of CUA; WebGL ran on swiftshader. Scripts live outside the repo. Layout checks are not customer acceptance.
- Still unconfirmed: units, local coordinates, node offsets, section rotation/solid, special-element enums, exact nine-view mapping, real solver results, Qt/Windows.
- AI welcome tile (2026-10-12): 64px brand-blue gradient tile with white bold "Ai"; the gold spark is the dot of the i. No node dots or line-model letterforms (rejected as fragmented). Header/titlebar small AI marks are separate and unchanged.
- The centered stage/node/element ID toolbar floats on the canvas without a white panel, border or shadow; only the individual controls carry borders.
- The collapse toggle uses an SVG chevron flex-centered with its label, never a text glyph such as ⌄.
- Canvas overlay layout (2026-10-13): one 12px gutter on all sides of the free canvas (right gutter = rail 37px + 12px). Top band `.viewport-top`: centered stage/ID toolbar, then one left-aligned `.viewport-header` row (file caption · count | display controls without a box, separated by a rule | restore/pending tags, wrapping). Bottom-left: corner direction indicator, then `.viewport-status-row` (selection chip + stage caption) centered on it. Bottom-right: nine-view card with its caption inside as header. In sample post-processing the bar spans the bottom gutters, the legend sits under the top band, nine views move to the bottom-left slot and the status row is hidden. Never position these overlays with independent magic offsets again.
- Ribbon-end controls + arrows (2026-10-13): collapse toggle, table (全部命令) button and 运行分析 share one height (36px expanded / 28px collapsed) and one centre line; the two icon buttons are square. All arrow/chevron glyphs are the shared SVG `<Chevron dir="left|right|up|down"/>` (src/Chevron.jsx) — never type text glyphs such as ‹ › ⌄ because their size/weight/baseline differ per font.
- Chevron weight: stroke 1.3, glyph 10px (9px in list rows / back link); do not enlarge.
- AI welcome icon (2026-10-13, customer screenshot): the blue circle stands on white with no backing. The `aih-glow` radial halo behind `AiHero` was removed — the pale blue wash reads as a stray light-blue plate. Do not re-add a glow, tile or plate behind the welcome icon; the circle's own rim highlight is enough.

## 2026-10-15 客户改版
以在线 brief 中大桥局意见为主稿：二级单排、三级下拉、保留组名与快捷工具条；图标蓝色主体（色值暂用现有品牌蓝，正式铁建蓝待确认）。移除搜索、折叠和全部命令按钮及重复画布信息。脚本改特色；材料、截面、等温线统一管理器。保留 v4 数据、撤销和保存逻辑。新版本在独立目录编辑，不覆盖原 v4。原程序不存在的功能不得凭 MIDAS 参考加入。未接入的执行能力明确反馈。

## 2026-10-16 图标布局最终纠正
- 用户明确以 10.15 文档 1.2 的 WPS 排布截图为准：左侧一个大按钮，右侧两个小按钮上下排列。此指令覆盖此前对“二级单排”的理解。
- Ribbon 混排标准大按钮、带下拉大按钮及双层小按钮。大按钮图上文下跨两行；右侧小按钮左图右文、上下配对。组名独立在底部，保留快捷工具条与三级下拉。
- 节点组：创建节点为大按钮，平移/删除上下排列，重新编号为独立大按钮。单元组：创建单元为大按钮，平移/删除为一对小按钮，重新编号/修改单元为另一对小按钮。
- 24px 大图标与 17px 小图标；命令区 58px，两个 27px 小按钮中间间隔 4px；禁止再统一成全大按钮或全横向按钮。

### 用户补图明确“丰富的排版模式”
以 image(2).png 标注为准：标准大图标、带下拉的大图标、双层小图标混排，并保留显示控制复选框。不是所有组强制“一大两小”。现使用逐功能组显式配置，禁止根据按钮数量/奇偶自动决定大小：文件组新建/打开为大按钮、保存/另存为上下小按钮；数据交换两层小按钮；结构助手并列大按钮；节点与单元采用主创建大按钮+辅助小按钮；显示/选择等下拉为大按钮，视图工具辅助命令双层排列。

### 10.16 紧凑调整（用户 image(3).png）
移除 Ribbon 底部分组名称整排及占位，覆盖此前保留可见组名的要求。保留细分隔线与 aria-label 分组语义；大小按钮混排及下方快捷工具条不变。Ribbon 高度从 94px 收紧至 70px，释放 24px 画布空间。

### 10.16 19:54 最新截图 image(4).png
用户指定按大桥局通用意见继续：二级统一一排、三级统一下拉。本次按最新截图覆盖此前 WPS 双层小按钮排布，删除大小混排配置，二级均为上图下文的单排按钮；视图方向收至“视点”下拉（保留已有等轴测/前视/顶视功能，不虚增参考软件功能）。保留上一轮明确要求的无组名紧凑布局（70px）与快捷工具条。

## 2026-10-17 遗漏项补齐
- 属性删除塑性材料组和指派截面相关命令；体外力仅指定荷载工况，放在预应力荷载，未指定默认体内力，不保留重复的体内力参数表单。
- 支承表与树计数共用 projectRows，从 nodes.defineSupport 派生；未提供的弹性连接集明确标为未提供，不解释成已核实为零。
- 显示设置控制颜色和像素尺寸/线宽，显示选项控制可见性；工具高亮与画布模式一致。新选项仍遵循参数草稿与真实工程数据隔离。
- REVIEW-1015.md 为当前状态清单，历史排版记录不代表当前版本。

## 2026-10-17 下午 Workbuddy 复核
- 保留本轮 52px Ribbon、#123F91 主题与 13px 工具条反馈优化。
- 九视图：主视图右上、后处理左下，始终显式清除相反方向定位，不能为修复 post 拉伸而回退客户主视图要求。
- 动态可访问名称不能作为宽度样式的精确选择器；选择按钮使用 quick-selection。
- 标准视图的程序切换、复位与用户旋转均须同步高亮。
- ALIGN-1017.md 是下午复核记录，不能沿用上午“全部已对齐/仅需刷新”的结论。

## 2026-10-17 智能体团队一致性整治
用户明确要求 GPT-6.1 Sol 总控设计与审核、多个 GPT-6 Luna 并行修复，未通过退回重修。本轮以 UI-CONTRACT-1017.md 为统一验收标准；不能把编译通过当作 UI 交互验收。

## 2026-10-17 21:38 用户截图7–9细化
- “去掉左侧”指后处理设置条内左侧的示例说明标签，不是左侧项目/编辑菜单。移除该标签；图例和导出继续标示示例语义。
- 后处理设置条不使用横向滚动条，设置紧凑单行排列，导出与退出常驻。PostPanel高度变化通过CSS变量同步抬高九视图/坐标指示，保留12px间距。
- 右侧AI欢迎图标与标题间距收紧：h3上边距4px；测量/选择两个下拉箭头统一当前主题蓝。

## 21:48 最新截图10与134422（覆盖自动换行方案）
用户明确后处理设置仍须单行。压缩组间距、单选按钮内距与下拉框宽度；保留字号完整值、显示图例、导出/退出和无横向滚动条。选择方式菜单统一浅蓝底#edf4fe、蓝色图标文字#123f91，触发器只有一层选中底色，鼠标焦点不叠加外圈，键盘焦点保留。Chrome在AI展开和示例后处理同时打开时已走查单行布局，点选单元后重新展开菜单核对选中态。

## 21:58 用户标注135654 / 135735 / 135830
去掉顶部菜单/Ribbon/快捷工具栏横向分隔线、Ribbon分组竖线、Ribbon与快捷工具选中边框，以及项目/编辑侧栏顶部装饰线；顶层菜单激活改用浅蓝底与蓝字，键盘焦点保留。节点/单元数据编辑块取消重复水平内边距，与下方说明及功能卡片共用左边缘。后处理保持单行无横滚，组间距常规12px、窄画布10px，组内小间距不变。

## 22:03 用户标注140232
后处理设置栏的标签、选择值、单选项、复选框及操作按钮统一12px，下拉选项同步12px；覆盖旧后处理13px要求。保持控件高度、单行排布及10–12px组间距。此处的字号控件仍控制画布图例，不能把界面文字调整误写入图例参数。

## 22:05 分隔线恢复（最新截图140427优先）
恢复顶层菜单、Ribbon与快捷工具栏的横向细分隔线，以及Ribbon功能分组之间的竖向细分隔线。上一轮把布局分隔线也去掉的范围过大；只保留选中按钮无描边、浅蓝底蓝字，以及侧栏顶部装饰线移除。后处理设置栏统一12px的调整同时保留。

## 22:20 下拉状态全局复查与修复（用户141013）
- 根因已复现：仅配置colorPrimary=#123F91时，AntD6自动派生colorPrimaryBg/controlItemBgActive=#c0c9d1，selected-hover=#95acc4。此前只针对选择方式加CSS，未覆盖所有入口。
- App的主题显式固定primaryBg、controlItemBgHover/Active/ActiveHover为#edf4fe，并配置Select/Menu/Tree/Table状态；危险红#c5464a、禁用灰#94a3b8独立。
- 删除revision-v5.css重复的全局Dropdown/Select/Menu hover/selected强制覆盖；旧checkbox hover限定非禁用。ui-consistency统一portal普通/选中/活动、危险、禁用状态，菜单键盘焦点仍可见。移除只适用于selection-dropdown的重复修补。
- GPT-6 Luna两组只读审查，互相同步：检查组件token、CSS优先级、disabled/danger边界；总控修复并复审通过。
- 验证：68/68现有回归测试通过；生产构建通过；从App.jsx实际主题表达式计算AntD tokens，选中/悬停均为#edf4fe。首次主题断言因AntD把十六进制正规化小写而失败，按颜色小写比较后通过，无产品行为故障。
- CUA浏览器：消隐“显示线框”选中；选择方式切为点选节点并重新展开；前视图切换后重新展开；激活菜单的禁用项灰色；后处理结果类型Select当前项及键盘Up活动项；测量、布局、显示入口。均未再出现灰蓝重底。右侧结构组树选中也为浅蓝。
- 本轮针对状态颜色，未把历史待验的全部工程/分辨率/复杂框选组合宣称通过。截图仅内部验收，不收入交接包。

## 22:27 用户截图141119
显示设置等快捷栏文本按钮选中只用浅蓝底/蓝字，无描边及外发光；鼠标焦点不出外圈，键盘焦点保留单层内侧1px细线。按钮左右内边距6px、图文间距4px，快捷栏相邻间距9→6px，透明度标签与下拉间距6→4px。不改此前恢复的横竖布局分隔线。

## 22:35 用户截图142759与143508（已完成）
- 密集编号提示不再固定左下：移到画布左上top52px/left12px，最大宽度预留右侧250px安全区域，避免与主视图九视图或后处理图例重叠。后处理九视图仍左下，坐标轴在其左侧，底部单行设置栏不变。
- Ribbon所有下拉入口从当前有效子项派生图标/文字；瞬时命令记录该分组最后一次选择。例：边界表格选弹性连接数据表后，入口改为spring图标+弹性连接数据表。实时状态优先于旧选择，切工程重置记忆，不跨分组串项。下拉展开与动作语义不变。
- 新增ribbon-state.js与3项行为回归：所选图标/文字回显，外部当前状态覆盖旧记忆，不同分组不串项。当前完整回归71/71，生产构建通过。
- CUA：边界表格→弹性连接数据表，已截图确认入口图文更新；切换PBC工程，开启节点/单元编号和示例后处理，密集提示在顶部、左下九视图/坐标/设置条互不叠加；退出示例后普通九视图恢复右上，与提示分离。浏览器截图仅内部检查，不入交接包。

## 2026-10-17 等轴测图标全量转换

- 客户选定等轴测（伪 3D）风格：`src/ledger/icons.js` 中 116 个图标已改为静态等轴测路径串（保持 24 栅格、1.6 描边、圆头、`{c,d,n,f,gf,a,h,s,b,r,g}` 条目形状与全部导出名）。
- 14 个界面字形（close/search/plus/minimize/maximize/chevron*/panelLeft/send/user/undo/redo）、AI 标识与共享 Chevron 保持平面。
- `cube` 是空工作区 hero（50px 浅蓝），必须保持纯轮廓立方体（只有 d、f），不得加其它元素。
- 原平面版本备份在 `iso-icon-preview/backup/`；生成器 `iso-icon-preview/build-iso-preview.mjs` + `bake-icons.mjs`（烘焙）+ `check-rollout.mjs`（校验）。改图标后需重新生成 `Base-CAE-v3-图标库.html`。

## 2026-10-18 图标识别度修复：等轴测 / 平面混合（覆盖上一条“全量等轴测”）

- 用户反馈“很多图标很乱没有识别度”。策略改为混合：等轴测只用于真正的三维工程对象；文档、状态、图表、表格、界面、二维绘图/截面设计工具、桥型立面、机构符号一律用平面原版（逐字取自 `iso-icon-preview/backup/icons.flat.original.js`）。
- 分类唯一来源：`iso-icon-preview/hybrid.json`（bake / build / check / 测试都读它）。要改某个键的风格，只改这个列表再重新 `build-iso-preview.mjs --strict` → `bake-icons.mjs` → `check-rollout.mjs`，不要手改 icons.js。
- 等轴测（18）：cube wireframe mesh axes material shape node nodeAdd nodeDelete element elementAdd elementDelete thickness boundary load selfweight nodeLoad externalForce。
- 平面（112）：其余全部，包括 steel/composite（等轴测 18px 下同为斜工字团块）、nodeMove/elementMove（等轴测 18px 成点/锤形，第 2 轮评审后回平面）、六视图 front/back/leftView/rightView/top/bottom（斜二测 OB 立方体 + 单面着色，本身已是伪 3D 且六个可区分）、section 及截面设计工具（GIRDER 基形 + 各自标记）、draw/edit、displacement/force/stress/strain（stress/strain 保留 gf）、文件/状态/图表/界面字形、用户已恢复的 18 个视图/选择工具。
- 家族约定：节点族共用同一实心节点方块 + 坐标短轴，新增 = 蓝 +（b）、删除 = 红 ×（r）；单元族同理；平移节点/平移单元用平面原版。cube 仍为纯轮廓（只有 d、f），与修复前完全一致。
- 修复前快照：`iso-icon-preview/backup/icons.before-recognizability-fix.js`。报告：`iso-icon-preview/RECOGNIZABILITY-FIX-REPORT.md`。联系表：`node iso-icon-preview/contact-sheet.mjs`。

## 2026-10-19 工具栏单双混排（最新用户标注优先）
- 顶部 Ribbon 恢复单双混排，覆盖 10.16 二级统一单排与 10.17 全部44px按钮的排布。以本轮用户红色示意为准：创建节点为左侧大按钮（图上文下），平移节点/删除节点为右侧上下两个小按钮（左图右文）；创建单元同理。
- 布局按功能语义在 `src/ribbon-layout.js` 显式配置，禁止按数量/奇偶自动分配。节点重新编号为大按钮；单元重新编号/修改单元上下排列。其他已配置辅助操作按对排列，未配置命令保持大按钮。
- Ribbon 64px，命令区56px；大图标24px，小图标17px，标签12px。保留无分组标题、细分隔线、快捷工具条、下拉选择回显及浅蓝交互状态。
- 保留当前18个等轴测＋112个平面图标方案；本次仅改排布，不改图标路径。
- 本轮验证：12个主工具栏页签在1280×720浏览器中逐页检查，按钮文字未溢出；创建节点、平移节点侧栏打开正常；边界表格选择弹性连接数据表后入口图文回显正常。现有71项回归通过，生产构建通过。尚未将此局部布局检查视为完整工程或多分辨率验收。

## 2026-10-19 客户参考：图形化标准视图导航
- 参考客户方框、蓝色边线与斜向箭头控件，以及 Autodesk ViewCube 的面/角与当前方向反馈，改为图形+短中文标签的3×3导航。
- 九个既有方向ID和相机映射保持；中央为轴测，不能将客户参考的TOP字样硬贴到轴测按钮。顶部当前方向随画布同步，自由旋转时显示自由视角。
- 主视图右上、后处理左下的位置规则保持；支持方向键移动按钮焦点、Enter/Space切换，悬停提示完整方向。专用导航图形不修改130个工具栏图标。
- 已验证：1280×720本地浏览器九个方向切换与选中/当前名称同步、方向键和Enter、自由旋转变为自由视角、示例后处理左下定位且与底部设置条分离；71项回归和生产构建通过。未进行Qt/Windows或完整多分辨率验收。
- 调研来源：https://help.autodesk.com/cloudhelp/2024/ENU/PWRS-ReferenceHelp/files/GUID-05E56E7D-7A49-4CC9-8CBA-FB71F2A61F1A.htm （ViewCube面/边/角、右上定位与当前方向同步）。

## 2026-10-19 视图导航颜色与标题精简
- 用户要求导航颜色与当前界面统一：深科技蓝图标/文字、浅蓝悬停与选中背景，去掉灰蓝/青蓝混色与选中描边，键盘焦点保留单层内侧细线。
- 移除顶部“标准视图”和当前方向标签整行及占位；方向通过按钮标签和选中态表达，保留无障碍名称与aria-pressed。

- 10.19 最新截图：仅视图导航默认图标调整为灰蓝 #7B8798；悬停/选中/键盘焦点时恢复主题蓝，文字和其他工具栏沿用当前配色。

- 10.19 最新补充：视图导航默认文字也使用灰蓝 #7B8798，与默认图标一致；选中和悬停文字保持主题蓝。

- 10.19 最新要求：去掉九宫格方向文字，只保留图标；保留方向悬停提示、无障碍名称、选中态及键盘操作。按钮高度收紧至36px。

- 10.19 客户要求图标区域更紧凑、正方形包裹：导航外框110×110px，4px内边距；3×3等宽等高32px按钮、2px间隔、24px图标，去掉外框阴影。沿用纯图标、灰蓝默认色、主题蓝交互态。

## 2026-10-19 客户参考九宫格进一步收紧
- 按客户参考采用104×104px正方形、30px按钮、2px间距、四角内向细线箭头和四边浅蓝边线；中央方框内保留轴测立方体，不能把轴测命令标为TOP。
- 九个方向ID/相机映射、悬停名称、键盘操作及主视图/后处理位置保持。四角为现有左轴测、右轴测、前视、后视的图形入口，具体名称由提示表达；不声称已确认客户原软件的方向映射。
- 本轮构建成功、71项既有回归通过；CUA返回Work设置禁用本地浏览器操作，未进行本轮浏览器视觉及点击验收。

## 2026-10-19 九视图视觉精修（覆盖上一版粗空心箭头）
- 用户认为上一版粗空心箭头和大方框不美观；改为22px细线单箭头、缩小方向面和柔和蓝色边线，中央仅保留21px轴测立方体，不再套方框。
- 保留104px正方形及30px点击区域；外框轻描边6px圆角，无阴影。浅蓝交互背景、方向提示及键盘操作沿用。

## 2026-10-19 九视图颜色归一
- 用户指出方向边线的青蓝色不符合整体；删除导航专用青蓝/中蓝色，所有图形通过currentColor继承同一状态色。默认保留灰蓝#7B8798，悬停/选中统一--ui-brand（#123F91）与--ui-hover（#EDF4FE）；不再为方向边线单独配色。
- 鼠标选中不加描边/外光晕，键盘焦点保留内侧细线。尺寸、布局和方向逻辑不变。

- 2026-10-19 用户要求去掉施工阶段/节点单元编号工具栏下方横向滚动条：仅隐藏viewport-top滚动条外观，保留原水平滚动及键盘聚焦可达性，不影响其他表格/侧栏滚动条。

## 2026-10-19 导航图形精度调整
- 九视图统一24单位网格、22px显示尺寸和1.35单位主线宽；箭头缩短并统一头部比例，轴测立方体上下居中。
- 四个正交方向面使用同一圆角方框旋转，方向通过同色低透明度面带和细分界线表示，替代此前空方框及加粗边；仅继承当前灰蓝/主题蓝，不引入额外蓝色。
- 104px布局、工具栏隐藏滚动条、方向ID及交互不变。

## 2026-10-19 导航整体层级调整（最新）
- 用户继续要求更精致：面带方案撤回，四向圆角轮廓降为62%同色线条，仅用顶部/对应方向的短实线强调面向；避免读成小窗口。
- 外框100px正方形，九个30px触区无额外间隙；四角20px图形、四边和中央24px图形，按视觉重量分配尺寸。中央轴测仅有同色4%/8%的面填充，仍沿用灰蓝常态及主题蓝交互。
- 方向映射、提示、键盘操作及隐藏工具栏滚动条保持。

## 2026-10-19 标注间距与日志对齐
- 标题品牌组单独flex居中，大桥局/分隔线/Base CAE间距各8px，移除分隔线历史margin叠加；版本号与名称基线对齐。
- 日志类型列用inline-flex统一图标与文字垂直居中，14px图标、6px图文间距，取消旧负vertical-align；列宽和日志语义不变。

## 2026-10-29 客户在线修改意见
- 依据《BaseCAE UI设计修改建议 1029》https://www.kdocs.cn/l/cvfJtD6IUptX 的三项意见：菜单溢出箭头更明显；九视图参考原程序箭头形状并改色、提供清晰SVG；主视图区调整底色并交付色值。
- OverflowStrip统一顶部菜单、Ribbon、项目分类及编辑分类的横向溢出。28px独立左右按钮、18px箭头、蓝色边框/浅蓝底，不遮挡内容；边界停用，Tab焦点到达隐藏项时自动滚动。无溢出时隐藏翻页按钮。
- 九视图保持既有相机ID和方向逻辑，改成主题蓝#123F91的八向实心箭头、108px正方形；中央ISO使用路径化字形，与轴测命令一致。参考截图的中心Top不用于误标轴测，原程序映射仍待确认。
- 本轮底色提案#EDF2F7（CSS及Three.js同值），工具栏/侧栏/表格仍白色。色值为本轮方案，未声称客户已确认。
- 新样式末层为src/customer-1029.css。修改前备份位于本次聊天work/customer-1029-before，历史图标压缩包不覆盖。

## 2026-11-08 客户标注深蓝标题区
- 按客户红框及OSIS参考，将顶部标题栏/菜单栏、左右项目编辑标题栏、中央文档标签栏和底部信息标题栏统一深蓝#07376B。白色文字图标，选中标签白底深蓝字；Ribbon与内容区域配色保持。
- 最新覆盖层为src/customer-1108.css，main.jsx最后加载。主视图区#EDF2F7。
- 11.08补充标注：侧栏/文档/信息栏选中标签也用深蓝白字，仅细浅蓝底线表达选中；AI返回项目/编辑菜单栏同步深蓝，栏内图标图层全部白色（覆盖全局蓝红主题）。顶部主菜单选中白底规则保持。

## 2026-11-08 客户图标优化汇总（32 项）
- 依据《Base CAE图标优化汇总.docx》，只改文档点名的图标，其余不动。`src/ledger/icons.js` 手工改动，**不要再跑 `iso-icon-preview/bake-icons.mjs`**，否则会覆盖。
- 替换 15 个：activate、deactivate、tendon、bridgeType、suspension、launching、archBridge、verticalBridge、nodeAdd/Move/Delete、renumber、elementAdd/Move/Delete。新增 19 个：displaySettings、hiddenLine、outline、nodeId、elementId、springId、extremum、distP2P、distP2L、nodeMerge、elementEdit、elementRenumber、unstressedLength、materialProps、isotherm、elasticLink、tableSupport、tableSpring、tableRigid。
- 新增字形文字层 `t:[[x,y,fontSize,'text',accent?]]`（CommandIcon.jsx、glyph-svg.js、customer-1108.css 的 `.gl-tx`）。
- 表格类图标 = 表体 + 右下角功能角标；悬索桥/拱桥/结构类型纯蓝；仅顶推、竖转用红色箭头表示施工方向。
- nodeId、elementId、springId、extremum、distP2L、nodeMerge 目前只有图标，应用内无对应命令，未自行添加。

## 2026-11-08 标签样式统一
- 海军蓝标题带内的标签（侧栏主标签、三维模型文档标签、底部信息/警告/错误/Python）统一为：无边框方角，选中态 = 半透明白底 + 底部 3px 浅蓝线（#A7D5FF），标签 `flex:none` 不压缩，避免"警告"被相邻标签覆盖。
- 侧栏子标签（表格/工作/分组/计算书）选中态 = 深蓝文字 + 底部 2px 深蓝线，无填充块。
- 规则写在 `src/customer-1108.css` 末尾；改标签样式只改这一处。

## 2026-12-20 选择与激活图标
- 全部激活使用四角框内的方块，激活保留勾号。
- 交叉线选择用斜线穿过两条构件线并标出交点。点选取消保留光标加叉，框选取消用虚线框加叉。
