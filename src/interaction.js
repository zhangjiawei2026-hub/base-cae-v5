export function normalizeIds(ids = []) {
  return [
    ...new Set(
      ids.filter((id) => Number.isInteger(id) && id >= 1 && id <= 100),
    ),
  ].sort((a, b) => a - b);
}

export function formatIds(ids) {
  const values = normalizeIds(ids),
    ranges = [];
  for (let i = 0; i < values.length; i++) {
    const start = values[i];
    let end = start;
    while (values[i + 1] === end + 1) end = values[++i];
    ranges.push(start === end ? `${start}` : `${start}–${end}`);
  }
  return ranges.join("、") || "未选择";
}

export function sameSelection(a, b) {
  const first = normalizeIds(a),
    second = normalizeIds(b);
  return (
    first.length === second.length && first.every((id, i) => id === second[i])
  );
}

export function resolveAiTargets(text, selection) {
  const expressions = [
    ...text.matchAll(/单元\s*([+-]?\d[\d.\s、,，–—~\-至到和及与]*)/g),
  ];
  let ids = [];
  if (expressions.length) {
    for (const expression of expressions) {
      const chunks = expression[1]
        .replace(/\s+/g, "")
        .split(/[、,，和及与]+/)
        .filter(Boolean);
      for (const chunk of chunks) {
        const match = chunk.match(/^(\d+)(?:[–—~\-至到](\d+))?$/);
        if (!match)
          throw new Error("单元编号需为 1–100 的整数，可使用 2、3、7 或 21–40");
        const first = Number(match[1]),
          last = Number(match[2] ?? match[1]);
        if (first < 1 || last > 100 || first > last)
          throw new Error("单元范围需为 1–100，且起点不能大于终点");
        ids.push(
          ...Array.from({ length: last - first + 1 }, (_, i) => first + i),
        );
      }
    }
    ids = normalizeIds(ids);
  } else ids = normalizeIds(selection);
  if (!ids.length) throw new Error("请先选择作用单元，或在描述中指定单元编号");
  return ids;
}

// The scheduler only renders a changed frame. OrbitControls change events keep damping alive.
export function createDemandRenderer({ request, cancel, update, render }) {
  let frame = null,
    disposed = false;
  function invalidate() {
    if (disposed || frame !== null) return;
    frame = request(() => {
      frame = null;
      if (disposed) return;
      update();
      render();
    });
  }
  return {
    invalidate,
    dispose() {
      disposed = true;
      if (frame !== null) cancel(frame);
      frame = null;
    },
  };
}

export function parseIdExpression(text, max = 100) {
  if (!text.trim()) return [];
  const ids = [];
  for (const part of text.replace(/，/g, ",").split(",")) {
    const match = part.trim().match(/^(\d+)\s*(?:(?:to|[-–至])\s*(\d+))?$/i);
    if (!match) throw new Error("格式示例：35to42,44to53");
    const start = Number(match[1]),
      end = Number(match[2] || match[1]);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 1 || start > end)
      throw new Error(`ID 范围为 1–${max}，起点不得大于终点`);
    for (let id = start; id <= Math.min(end, max); id++) ids.push(id);
  }
  if (!ids.length) throw new Error(`未找到有效 ID（1–${max}）`);
  return [...new Set(ids)].sort((a, b) => a - b);
}
export function formatIdExpression(ids) {
  const values = [...new Set(ids)].sort((a, b) => a - b),
    parts = [];
  for (let i = 0; i < values.length; i++) {
    const start = values[i];
    let end = start;
    while (values[i + 1] === end + 1) end = values[++i];
    parts.push(start === end ? String(start) : `${start}to${end}`);
  }
  return parts.join(",");
}
