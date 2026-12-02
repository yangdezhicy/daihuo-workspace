import { TODAY, daysBetween } from '../lib/utils.js';

/** 状态字典：顺序即看板列顺序 / 状态切换浮层顺序 */
export const STATUS = {
  sample: ['待收样', '已收待拍', '拍摄中', '已拍待寄回', '待寄回', '已寄回', '可自留'],
  shoot: ['待排期', '待拍摄', '拍摄中', '待剪辑', '待发布', '已完成'],
  content: ['待发布', '已发布', '已取消'],
};

/** 状态 -> 配色类名 */
export const PILL = {
  待收样: 'gray',
  已收待拍: 'blue',
  拍摄中: 'purple',
  已拍待寄回: 'orange',
  待寄回: 'orange',
  已寄回: 'green',
  可自留: 'teal',
  待排期: 'gray',
  待拍摄: 'blue',
  待剪辑: 'orange',
  已完成: 'green',
  待发布: 'amber',
  已发布: 'green',
  已取消: 'gray',
  高: 'red',
  中: 'amber',
  低: 'gray',
  爆款: 'purple',
  良好: 'green',
  一般: 'blue',
  待优化: 'amber',
};

export const COL = {
  red: '#e5484d',
  gray: '#9aa1ae',
  blue: '#2f6fed',
  purple: '#7c5cff',
  orange: '#e37318',
  amber: '#b7791f',
  green: '#0f9960',
  teal: '#0d9488',
};

export const dotColor = (s) => COL[PILL[s] || 'gray'] || COL.gray;

/** 样品已结束（不再占用样品柜 / 不必催还） */
export const CLOSED_SAMPLE = ['已寄回', '可自留'];
/** 拍摄任务已完成 */
export const DONE_SHOOT = ['已完成'];

/** 看板卡片「下一步」推进目标 */
export const NEXT = {};
STATUS.shoot.forEach((s, i) => {
  if (i < STATUS.shoot.length - 1) NEXT[s] = STATUS.shoot[i + 1];
});

/** 业务实体 -> 数据集合键名 */
export const COLL = { sample: 'samples', shoot: 'shoots', content: 'contents', review: 'reviews' };

/** 表单字段定义 */
export const SCHEMA = {
  sample: {
    name: '样品',
    fields: [
      { k: 'code', label: '商品名称', type: 'text', req: true, ph: '例如：云感蚕丝被' },
      { k: 'merchant', label: '商家 / 品牌', type: 'text' },
      { k: 'platform', label: '平台', type: 'select', opts: ['抖音', '小红书', '视频号', '快手'] },
      { k: 'status', label: '样品状态', type: 'select', opts: STATUS.sample },
      { k: 'shipped', label: '寄样日期', type: 'date' },
      { k: 'due', label: '归还期限', type: 'date' },
      { k: 'tracking', label: '快递单号', type: 'text' },
      { k: 'value', label: '样品价值（元）', type: 'number' },
      { k: 'location', label: '存放位置', type: 'text', ph: '例如：2 号柜第 3 层' },
      { k: 'owner', label: '负责人', type: 'text' },
      { k: 'note', label: '备注', type: 'textarea', full: true },
    ],
  },
  shoot: {
    name: '拍摄任务',
    fields: [
      { k: 'title', label: '任务标题', type: 'text', req: true, ph: '例如：蚕丝被睡眠实测' },
      { k: 'sampleId', label: '关联样品', type: 'entity', entity: 'sample' },
      { k: 'form', label: '拍摄形式', type: 'select', opts: ['口播', '开箱', '测评', '剧情', '直播切片', '图文'] },
      { k: 'date', label: '计划拍摄日期', type: 'date' },
      { k: 'status', label: '拍摄状态', type: 'select', opts: STATUS.shoot },
      { k: 'priority', label: '优先级', type: 'select', opts: ['高', '中', '低'] },
      { k: 'owner', label: '执行人', type: 'text' },
      { k: 'place', label: '拍摄地点', type: 'text' },
      { k: 'doneAt', label: '实际完成日期', type: 'date' },
      { k: 'script', label: '脚本要点', type: 'textarea', full: true },
    ],
  },
  content: {
    name: '内容',
    fields: [
      { k: 'title', label: '内容标题', type: 'text', req: true, ph: '例如：三色修容一支搞定' },
      { k: 'shootId', label: '关联拍摄任务', type: 'entity', entity: 'shoot' },
      { k: 'platform', label: '发布平台', type: 'select', opts: ['抖音', '小红书', '视频号', '快手'] },
      { k: 'account', label: '发布账号', type: 'text' },
      { k: 'planDate', label: '计划发布日期', type: 'date' },
      { k: 'status', label: '发布状态', type: 'select', opts: STATUS.content },
      { k: 'pubDate', label: '实际发布日', type: 'date' },
      { k: 'link', label: '发布链接', type: 'text', ph: '粘贴作品链接' },
      { k: 'owner', label: '负责人', type: 'text' },
    ],
  },
  review: {
    name: '数据复盘',
    fields: [
      { k: 'title', label: '复盘标题', type: 'text', req: true },
      { k: 'contentId', label: '关联内容', type: 'entity', entity: 'content' },
      { k: 'statDate', label: '统计日期', type: 'date' },
      { k: 'views', label: '播放量', type: 'number' },
      { k: 'likes', label: '点赞数', type: 'number' },
      { k: 'orders', label: '成交订单数', type: 'number' },
      { k: 'gmv', label: 'GMV（元）', type: 'number' },
      { k: 'commission', label: '预估佣金（元）', type: 'number' },
      { k: 'grade', label: '数据评级', type: 'select', opts: ['爆款', '良好', '一般', '待优化'] },
      { k: 'conclusion', label: '复盘结论', type: 'textarea', full: true },
    ],
  },
};

/* ===== 业务规则 ===== */

export const isOverdueDue = (s) => !!s.due && s.due < TODAY && !CLOSED_SAMPLE.includes(s.status);
export const isLateShoot = (t) => !!t.date && t.date < TODAY && !DONE_SHOOT.includes(t.status);
export const isLateContent = (c) => c.status === '待发布' && !!c.planDate && c.planDate < TODAY;

/** 逾期天数（非逾期返回 0） */
export const overdueDays = (dateStr) => (dateStr && dateStr < TODAY ? Math.abs(daysBetween(dateStr, TODAY)) : 0);
