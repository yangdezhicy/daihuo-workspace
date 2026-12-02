import { TODAY, shift, daysBetween } from './utils.js';
import { DONE_SHOOT, isOverdueDue, isLateShoot, isLateContent } from '../data/schema.js';

/** 总览页「需要你处理」清单：逾期 + 即将到期 + 在途 */
export function buildAlerts(data) {
  const list = [];

  data.samples.forEach((s) => {
    if (isOverdueDue(s)) {
      list.push({
        level: 'danger', tag: '逾期归还',
        title: `${s.code} 已超归还期限`,
        desc: `期限 ${s.due} · 当前 ${s.status} · 已超 ${Math.abs(daysBetween(s.due, TODAY))} 天`,
        ent: 'sample', id: s.id,
      });
    }
  });

  data.shoots.forEach((t) => {
    if (isLateShoot(t)) {
      list.push({
        level: 'danger', tag: '拍摄延期',
        title: `${t.title} 拍摄已延期`,
        desc: `计划 ${t.date} · 当前 ${t.status} · 延期 ${Math.abs(daysBetween(t.date, TODAY))} 天`,
        ent: 'shoot', id: t.id,
      });
    } else if (t.date && !DONE_SHOOT.includes(t.status) && t.date >= TODAY && t.date <= shift(3)) {
      list.push({
        level: 'warn', tag: '即将拍摄',
        title: `${t.title} 要开拍了`,
        desc: `${t.date === TODAY ? '今天' : t.date} · ${t.status} · ${t.form || ''}`,
        ent: 'shoot', id: t.id,
      });
    }
  });

  data.contents.forEach((c) => {
    if (isLateContent(c)) {
      list.push({
        level: 'danger', tag: '发布逾期',
        title: `${c.title} 还没发`,
        desc: `计划 ${c.planDate} · 已超 ${Math.abs(daysBetween(c.planDate, TODAY))} 天`,
        ent: 'content', id: c.id,
      });
    } else if (c.status === '待发布' && c.planDate && c.planDate >= TODAY && c.planDate <= shift(3)) {
      list.push({
        level: 'warn', tag: '待发布',
        title: c.title,
        desc: `${c.planDate === TODAY ? '今天发' : c.planDate + ' 发'} · ${c.platform || ''}`,
        ent: 'content', id: c.id,
      });
    }
  });

  data.samples.forEach((s) => {
    if (s.status === '待收样') {
      list.push({
        level: 'info', tag: '待收样',
        title: s.code,
        desc: `在途 · ${s.tracking || '无单号'} · 到货后记得排拍`,
        ent: 'sample', id: s.id,
      });
    }
  });

  const order = { danger: 0, warn: 1, info: 2 };
  return list.sort((a, b) => order[a.level] - order[b.level]);
}
