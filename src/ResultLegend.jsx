import React from 'react';
import { colorAt, legendTicks, symbolFor, unitFor, RESULT_STOPS } from './result-scale';

const ROW = 22;
const ROWS = 9;
const HALF = (ROW / 2 / (ROW * ROWS)) * 100;

// Top of the bar is the maximum (last ramp colour), so stops run from the end of the ramp backwards.
const gradientCss = () => {
  const n = RESULT_STOPS.length;
  const parts = [...RESULT_STOPS]
    .reverse()
    .map((c, i) => `${c} ${(HALF + ((100 - 2 * HALF) * i) / (n - 1)).toFixed(2)}%`);
  return `linear-gradient(to bottom, ${parts.join(', ')})`;
};

export default function ResultLegend({ type = '内力', legendStyle = 'band', fontSize = 12, visible = true, sample = true }) {
  if (!visible) return null;
  const size = [12, 13, 14].includes(fontSize) ? fontSize : 12;
  const ticks = legendTicks(type, ROWS);
  const gradient = legendStyle === 'gradient';
  return (
    <div
      className="result-legend-v4"
      role="group"
      aria-label={`${type}图例`}
      data-legend-style={gradient ? 'gradient' : 'band'}
      data-legend-font={size}
    >
      <b className="legend-title">
        {symbolFor(type)} ({unitFor(type)})
      </b>
      <div className="legend-body">
        <div className="legend-bar" style={{ height: ROW * ROWS, background: gradient ? gradientCss() : undefined }}>
          {!gradient &&
            ticks.map((_, i) => (
              <i key={i} style={{ height: ROW, background: colorAt(1 - i / (ROWS - 1), { bands: ROWS }) }} />
            ))}
        </div>
        <div className="legend-ticks" style={{ fontSize: size }}>
          {ticks.map((value, i) => (
            <span key={i} style={{ height: ROW, lineHeight: `${ROW}px` }}>
              {value.toFixed(1)}
            </span>
          ))}
        </div>
      </div>
      {sample && <span className="legend-sample">示例数据 · 非真实求解</span>}
    </div>
  );
}
