/* 日期与通用格式化工具 */

export const pad = (n) => String(n).padStart(2, '0');

export const fmtDate = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** 今天（YYYY-MM-DD），模块加载时取一次即可 */
export const TODAY = fmtDate(new Date());

/** 相对今天偏移 n 天 */
export const shift = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return fmtDate(d);
};

const WEEK_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const WEEK_CN_MON = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

/** 周一为一周起点 */
export const weekStartOffset = (d = new Date()) => (d.getDay() + 6) % 7;

export const weekdayCN = (dateStr) => WEEK_CN[new Date(`${dateStr}T00:00:00`).getDay()];
export const weekText = () => WEEK_CN_MON[weekStartOffset()];

/** 本周一起止 */
export function weekRange() {
  const d = new Date();
  const s = new Date(d);
  s.setDate(d.getDate() - weekStartOffset(d));
  const e = new Date(s);
  e.setDate(s.getDate() + 6);
  return [fmtDate(s), fmtDate(e)];
}

export const daysBetween = (a, b) =>
  Math.round((new Date(`${b}T00:00:00`) - new Date(`${a}T00:00:00`)) / 86400000);

export const num = (v) => Number(v) || 0;
export const fmtN = (n) => num(n).toLocaleString('zh-CN');
export const money = (n) => '¥' + num(n).toLocaleString('zh-CN');
export const uid = (p) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** 宽屏判定，与 CSS 断点保持一致 */
export const isNarrow = () => window.matchMedia('(max-width: 820px)').matches;
