/**
 * defaults.ts
 * 功能：提供 3-4 个待选基础方案（骨架） + 可自由添加的模块数据，全部来自现有 Folio 九日簿 + 实用订票/住宿调研。
 * 输入：无。
 * 输出：预设行程和可添加的积木模板。
 * 如何运行：import 后在 page.tsx 使用 setState 加载。
 * 依赖了哪些文件：types.ts；被主页面和组件引用。
 * 在整个项目中起到何种作用：解决「难以启动」问题——提供立即可用的情侣版骨架（交通+住宿固定），同时开放吃/玩/观鸟随意拼搭；用户可一键加载后继续自己改，体现「搭积木是比喻」。
 */

import { Block, ItineraryPreset } from './types';

// 核心骨架示例（可扩展）
const coreTransportTskSkd: Block = {
  id: 't1',
  type: 'transport',
  title: 'Afrosiyob 高铁 · 塔什干 → 撒马尔罕',
  subtitle: '约 2 小时 · 推荐早班避热',
  city: '塔什干',
  dayIndex: 1,
  durationHours: 2,
  costCNY: 160,
  isCore: true,
  action: {
    label: '订高铁票（外国人友好）',
    steps: [
      '提前约 60 天（当地时间 10:00 放票）登录 eticket.railway.uz 创建账号 + 填护照',
      '或直接用 12go.asia 订（外国人卡更稳，确认邮件后打印）',
      '选早班（如 07:28 或 08:00），商务座或经济座皆可',
    ],
    links: [
      { label: '官方 eticket.railway.uz', url: 'https://eticket.railway.uz/en/home' },
      { label: '12go.asia（推荐外国人）', url: 'https://12go.asia/en/travel/tashkent/samarkand' },
    ],
    tip: '带打印票 + 护照原件上车。情侣可并排坐，带点零食。',
  },
  notes: 'Folio 推荐：不赶，留时间看车站和窗外',
};

const coreStaySamarkand: Block = {
  id: 's2',
  type: 'stay',
  title: '撒马尔罕住宿 · 靠近雷吉斯坦',
  subtitle: '2-3 晚 · 步行可达主要景点',
  city: '撒马尔罕',
  dayIndex: 1,
  durationHours: 48,
  costCNY: 420,
  isCore: true,
  action: {
    label: '挑 Airbnb / 酒店位置',
    steps: [
      '优先主干道或 Registan 广场附近（步行 5-15 分钟）',
      '筛选：空调 + 好评 9+ + 独立卫浴 + 可取消',
      '8 月中午必须回房间避热，位置决定一天舒适度',
    ],
    links: [
      { label: 'Airbnb 撒马尔罕搜索（Registan 附近）', url: 'https://www.airbnb.com/s/Samarkand--Uzbekistan/homes?tab_id=home_tab&date_picker_type=calendar&checkin=2026-08-17&checkout=2026-08-20&adults=2&query=Samarkand%20Registan&place_id=ChIJ...' },
    ],
    tip: '情侣推荐有小院或阳台的 boutique。早起看鸽群，傍晚散步回酒店。',
  },
  notes: 'Folio 建议：不要住太远，每天中午躲空调',
};

// 更多核心 + 灵活模块（简化示例，实际可扩展）
const coreStayBukhara: Block = { id: 's3', type: 'stay', title: '布哈拉住宿 · 老城步行圈', subtitle: '3 晚 · 两公里见方全包', city: '布哈拉', dayIndex: 3, durationHours: 72, costCNY: 480, isCore: true, action: { label: '订布哈拉老城住宿', steps: ['老城内或 5-10 分钟步行', '选带 Hammam 推荐或附近工坊'], links: [], tip: '布哈拉最适合慢慢走和吃' }, notes: '手工艺 + 古城 + Hammam 三件套齐' };

const eatBeshQozon: Block = { id: 'e1', type: 'eat', title: 'Besh Qozon 抓饭中心', subtitle: '撒马尔罕必吃 · 大锅奇观', city: '撒马尔罕', dayIndex: 2, durationHours: 1.5, costCNY: 80, action: { label: '去吃抓饭', steps: ['中午前去，现场看大锅翻炒', '2 人点一份够饱'], links: [], tip: '情侣共享一盘，配黄瓜番茄' } };

const birdKonigil: Block = { id: 'b1', type: 'bird', title: 'Konigil 观鸟 + 造纸工坊', subtitle: '中亚 specialty 白尾麦鸡可能出现', city: '撒马尔罕', dayIndex: 2, durationHours: 2, costCNY: 40, action: { label: '观鸟小贴士', steps: ['清晨 6-8 点最好', '带 8x32 双筒'], links: [], tip: 'Folio 推荐：桑树水池区' } };

const playRegistan: Block = { id: 'p1', type: 'play', title: '雷吉斯坦广场 + 灯光秀', subtitle: '傍晚 20:00 彩釉最美', city: '撒马尔罕', dayIndex: 2, durationHours: 2, costCNY: 0, action: { label: '看雷吉斯坦', steps: ['白天看细节，晚上看灯'], links: [], tip: '情侣最浪漫的一站' } };

// 基础方案 1：原版从容三城（忠于 Folio）
const presetRelaxed: ItineraryPreset = {
  id: 'relaxed',
  name: '原版从容三城',
  description: '完全忠于现有 Folio 的不赶时间推荐。交通住宿骨架稳，吃玩随意，适度观鸟。',
  blocks: [coreTransportTskSkd, coreStaySamarkand, coreStayBukhara, eatBeshQozon, playRegistan, birdKonigil],
};

// 基础方案 2：观鸟增强（加更多鸟模块）
const presetBird: ItineraryPreset = {
  id: 'bird',
  name: '观鸟增强版',
  description: '在撒马尔罕/布哈拉附近增加已知好点，交通住宿不变，适合你们俩的共同兴趣。',
  blocks: [coreTransportTskSkd, coreStaySamarkand, coreStayBukhara, eatBeshQozon, playRegistan, birdKonigil /* 可再加 1-2 个 */],
};

// 基础方案 3：吃玩极致放松
const presetEatPlay: ItineraryPreset = {
  id: 'eatplay',
  name: '吃玩极致放松版',
  description: '多加美食摊 + 手工艺 + Hammam，景点精简，纯享受两个人时光。',
  blocks: [coreTransportTskSkd, coreStaySamarkand, coreStayBukhara, eatBeshQozon, playRegistan],
};

export const presets: ItineraryPreset[] = [presetRelaxed, presetBird, presetEatPlay];

export const allAvailableBlocks: Block[] = [
  coreTransportTskSkd,
  coreStaySamarkand,
  coreStayBukhara,
  eatBeshQozon,
  birdKonigil,
  playRegistan,
  // 可继续扩展更多吃/玩/鸟/缓冲
];
