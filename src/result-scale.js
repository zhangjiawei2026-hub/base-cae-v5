import { sampleValue, resultUnit } from './model.js';

export const RESULT_STOPS = ['#2c5fd4', '#2f9be0', '#3fc4b5', '#79c84e', '#e4d343', '#f0a030', '#e0523c'];
export const RESULT_SYMBOL = { 内力: 'My', 位移: 'Uz', 应力: 'σ', 应变: 'ε' };
export const symbolFor = (type) => RESULT_SYMBOL[type] || RESULT_SYMBOL.内力;
export const unitFor = resultUnit;

const RGB = RESULT_STOPS.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const hex = (v) => Math.round(v).toString(16).padStart(2, '0');

export function colorAt(t, { bands = 0 } = {}) {
  let x = Math.min(1, Math.max(0, Number.isFinite(t) ? t : 0));
  if (bands > 0) {
    const idx = Math.min(bands - 1, Math.floor(x * bands));
    x = bands === 1 ? 0.5 : idx / (bands - 1);
  }
  const pos = x * (RGB.length - 1);
  const i = Math.min(RGB.length - 2, Math.floor(pos));
  const f = pos - i;
  const [a, b] = [RGB[i], RGB[i + 1]];
  return '#' + [0, 1, 2].map((k) => hex(a[k] + (b[k] - a[k]) * f)).join('');
}

const rangeCache = {};
export function resultRange(type) {
  if (!rangeCache[type]) {
    const values = Array.from({ length: 100 }, (_, i) => sampleValue(i / 99, type, '恒载'));
    rangeCache[type] = { min: Math.min(...values), max: Math.max(...values) };
  }
  return rangeCache[type];
}

export function valueToT(value, type) {
  const { min, max } = resultRange(type);
  return Math.min(1, Math.max(0, (value - min) / (max - min || 1)));
}

export function legendTicks(type, n = 9) {
  const { min, max } = resultRange(type);
  return Array.from({ length: n }, (_, i) => +(max + ((min - max) * i) / (n - 1)).toFixed(1));
}

export function elementValues(elements, type) {
  const last = Math.max(1, elements.length - 1);
  return new Map(elements.map((e, i) => [e.id, sampleValue(elements.length === 1 ? 0 : i / last, type, '恒载')]));
}
