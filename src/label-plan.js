const CELL = 14;

export function planLabels({ items, cap = 120, selectedCap = 300 }) {
  const inView = items.filter((i) => i.inView);
  const total = inView.length;
  const dense = total > cap;
  const placed = new Map();
  const shown = [];
  const collides = (sx, sy) => {
    const cx = Math.floor(sx / CELL), cy = Math.floor(sy / CELL);
    for (let x = cx - 1; x <= cx + 1; x++) {
      for (let y = cy - 1; y <= cy + 1; y++) {
        const bucket = placed.get(`${x},${y}`);
        if (bucket && bucket.some((p) => Math.abs(p[0] - sx) < CELL && Math.abs(p[1] - sy) < CELL)) return true;
      }
    }
    return false;
  };
  const place = (item) => {
    const k = `${Math.floor(item.sx / CELL)},${Math.floor(item.sy / CELL)}`;
    if (!placed.has(k)) placed.set(k, []);
    placed.get(k).push([item.sx, item.sy]);
    shown.push(item.key);
  };
  const selected = inView.filter((i) => i.selected);
  selected.forEach((item, idx) => {
    if (idx < selectedCap || !collides(item.sx, item.sy)) place(item);
  });
  if (!dense) {
    for (const item of inView) {
      if (item.selected) continue;
      if (!collides(item.sx, item.sy)) place(item);
    }
  }
  return { shown, dense, total };
}
