import { TODAY, shift } from '../lib/utils.js';

/** 示例数据：日期相对今天生成，打开即可看到「逾期 / 待拍 / 已发」等完整场景 */
export function seedData() {
  const samples = [
    { id: 's1', code: '柔光三色修容盘', merchant: '花西子', platform: '抖音', shipped: shift(-18), status: '待寄回', due: shift(-3), tracking: 'SF7788192031', value: 268, location: '样品柜 A-1', owner: '我', note: '需寄回，商家催了两次' },
    { id: 's2', code: '云感蚕丝被', merchant: '罗莱生活', platform: '抖音', shipped: shift(-10), status: '已收待拍', due: shift(20), tracking: 'JD0021883374', value: 1299, location: '样品柜 B-2', owner: '我', note: '大件，占地方' },
    { id: 's3', code: '便携胶囊咖啡机', merchant: '摩可纳', platform: '小红书', shipped: shift(-7), status: '拍摄中', due: shift(3), tracking: 'YT7738902215', value: 599, location: '桌面待拍区', owner: '助理小周', note: '今天拍办公室场景' },
    { id: 's4', code: '山茶花沐浴露', merchant: '半亩花田', platform: '抖音', shipped: shift(-5), status: '已收待拍', due: shift(25), tracking: 'SF7720938811', value: 89, location: '样品柜 A-3', owner: '我', note: '' },
    { id: 's5', code: '可视空气炸锅', merchant: '苏泊尔', platform: '抖音', shipped: shift(-21), status: '已拍待寄回', due: shift(-1), tracking: 'JD0029917733', value: 499, location: '已打包待寄', owner: '我', note: '明天叫快递' },
    { id: 's6', code: '舒缓保湿精华水', merchant: '溪木源', platform: '小红书', shipped: shift(-2), status: '待收样', due: shift(30), tracking: 'YT7745512208', value: 229, location: '—', owner: '我', note: '' },
    { id: 's7', code: '冻干猫粮礼盒', merchant: '网易严选', platform: '视频号', shipped: shift(-15), status: '已寄回', due: shift(-10), tracking: 'SF7712003388', value: 199, location: '已寄出', owner: '我', note: '已寄回，单号 SF7712003388' },
    { id: 's8', code: '桌面亚克力收纳盒', merchant: '网易严选', platform: '抖音', shipped: shift(-1), status: '待收样', due: shift(28), tracking: 'JD0031120044', value: 129, location: '—', owner: '我', note: '' },
  ];

  const shoots = [
    { id: 't1', title: '修容盘三色对比口播', sampleId: 's1', form: '口播', date: shift(-2), status: '待剪辑', priority: '中', owner: '我', place: '家里补光区', doneAt: shift(-2), script: '开场 3 秒对比左右脸，重点讲黄皮适配' },
    { id: 't2', title: '蚕丝被连睡 7 天实测', sampleId: 's2', form: '测评', date: shift(1), status: '待拍摄', priority: '高', owner: '我', place: '卧室', doneAt: '', script: '记录起床状态、透气性对比' },
    { id: 't3', title: '咖啡机办公室开箱', sampleId: 's3', form: '开箱', date: TODAY, status: '拍摄中', priority: '高', owner: '助理小周', place: '工位', doneAt: '', script: '静音卖点 + 3 分钟出杯' },
    { id: 't4', title: '沐浴露夏日氛围剧情', sampleId: 's4', form: '剧情', date: shift(3), status: '待排期', priority: '低', owner: '我', place: '浴室', doneAt: '', script: '香气前后对比，结尾挂车' },
    { id: 't5', title: '空气炸锅懒人晚餐', sampleId: 's5', form: '测评', date: shift(-4), status: '待发布', priority: '中', owner: '我', place: '厨房', doneAt: shift(-4), script: '10 分钟三道菜' },
    { id: 't6', title: '精华水 30 天打卡 vlog', sampleId: 's6', form: '测评', date: shift(5), status: '待排期', priority: '中', owner: '我', place: '卧室', doneAt: '', script: '等样品到货后开拍' },
    { id: 't7', title: '冻干猫粮开箱投喂', sampleId: 's7', form: '开箱', date: shift(-12), status: '已完成', priority: '低', owner: '我', place: '客厅', doneAt: shift(-11), script: '猫咪真实反应' },
  ];

  const contents = [
    { id: 'c1', title: '三色修容一支搞定黄皮', shootId: 't1', platform: '抖音', account: '主号', planDate: shift(-1), status: '待发布', pubDate: '', link: '', owner: '我' },
    { id: 'c2', title: '蚕丝被你睡醒的样子', shootId: 't2', platform: '抖音', account: '主号', planDate: shift(2), status: '待发布', pubDate: '', link: '', owner: '我' },
    { id: 'c3', title: '工位角落的咖啡自由', shootId: 't3', platform: '小红书', account: '种草号', planDate: shift(1), status: '待发布', pubDate: '', link: '', owner: '助理小周' },
    { id: 'c4', title: '空气炸锅 10 分钟晚餐', shootId: 't5', platform: '抖音', account: '主号', planDate: shift(-3), status: '已发布', pubDate: shift(-3), link: '', owner: '我' },
    { id: 'c5', title: '猫粮冻干实测', shootId: 't7', platform: '视频号', account: '生活号', planDate: shift(-11), status: '已发布', pubDate: shift(-11), link: '', owner: '我' },
    { id: 'c6', title: '夏日沐浴仪式感', shootId: 't4', platform: '抖音', account: '主号', planDate: shift(4), status: '待发布', pubDate: '', link: '', owner: '我' },
    { id: 'c7', title: '精华水早 C 晚 A 教程', shootId: '', platform: '抖音', account: '主号', planDate: shift(-20), status: '已发布', pubDate: shift(-20), link: '', owner: '我' },
    { id: 'c8', title: '桌面收纳改造前后对比', shootId: '', platform: '小红书', account: '种草号', planDate: shift(-30), status: '已发布', pubDate: shift(-30), link: '', owner: '我' },
    { id: 'c9', title: '沐浴露香气实测（旧版）', shootId: '', platform: '抖音', account: '主号', planDate: shift(-35), status: '已发布', pubDate: shift(-35), link: '', owner: '我' },
  ];

  const reviews = [
    { id: 'r1', title: '空气炸锅 10 分钟晚餐 · 首发', contentId: 'c4', statDate: shift(-2), views: 386000, likes: 12400, orders: 2150, gmv: 214600, commission: 12876, grade: '爆款', conclusion: '前 3 秒出餐画面留人最好，挂车位置放在第 22 秒，可复投' },
    { id: 'r2', title: '猫粮冻干实测 · 视频号', contentId: 'c5', statDate: shift(-10), views: 92000, likes: 2100, orders: 410, gmv: 45800, commission: 2748, grade: '良好', conclusion: '视频号人群转化稳，但播放量偏低，需加强开头钩子' },
    { id: 'r3', title: '精华水早 C 晚 A 教程', contentId: 'c7', statDate: shift(-18), views: 210000, likes: 5600, orders: 980, gmv: 112000, commission: 6720, grade: '良好', conclusion: '教程类完播率高，可做成系列' },
    { id: 'r4', title: '桌面收纳改造对比', contentId: 'c8', statDate: shift(-28), views: 150000, likes: 8900, orders: 620, gmv: 39900, commission: 1995, grade: '一般', conclusion: '点赞高但转化一般，主要客单价过低' },
    { id: 'r5', title: '沐浴露香气实测（旧版）', contentId: 'c9', statDate: shift(-33), views: 68000, likes: 1500, orders: 150, gmv: 8900, commission: 534, grade: '待优化', conclusion: '同质化严重，下次换「香调盲测」形式重做' },
  ];

  return { samples, shoots, contents, reviews };
}
