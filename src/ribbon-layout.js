// Each pair is one small-button column, ordered top to bottom.
// Unlisted commands stay large; grouping never depends on item count or parity.
const pairs = {
 文件: [['保存','另存为']],
 数据交换: [['导入','导出']],
 节点: [['平移节点','删除节点']],
 单元: [['平移单元','删除单元'],['单元重新编号','修改单元']],
 视图工具: [['测量','当前视图截图']],
 面板: [['项目菜单','信息区']],
 连接: [['弹性连接','刚性连接']],
 材料: [['材料特性值','时变特性']],
 专项工具: [['定滑轮组属性','无应力长度']],
 '结构荷载/质量': [['节点荷载','指定位移']],
 温度荷载: [['单元温度','温度梯度']],
 分析: [['悬索桥控制数据','施工方式']],
 查看结果: [['应力','应变']],
 评审示例: [['显示图例','导出结果']],
 组合截面: [['钢','组合截面']],
 特征线: [['悬臂线','分梁线']],
 控制点: [['应力点','应力点汇总']],
};

export function ribbonColumns(group, items) {
 const byLabel = new Map(items.map(item => [item[1], item]));
 const used = new Set();
 const columns = [];
 for (const item of items) {
  if (used.has(item[1])) continue;
  const pair = (pairs[group] || []).find(labels => labels[0] === item[1] && labels.every(label => byLabel.has(label)));
  const column = pair ? pair.map(label => byLabel.get(label)) : [item];
  column.forEach(command => used.add(command[1]));
  columns.push(column);
 }
 return columns;
}
