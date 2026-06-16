/**
 * types.ts
 * 功能：定义行程拼搭网站的核心 TypeScript 类型（积木、行程、行动等）。
 * 输入：无（类型定义）。
 * 输出：可复用的接口和类型别名，供组件和 defaults 使用。
 * 如何运行：由 TS 编译时使用；无独立运行。
 * 依赖了哪些文件：在整个项目中被 components/* 和 app/page.tsx 导入。
 * 在整个项目中起到何种作用：作为数据模型基础，确保类型安全；支撑「核心骨架（交通+住宿）+ 随意模块（吃/玩/观鸟）」的拼搭逻辑，符合情侣随意偏好和 tasteskill-v2 清晰结构要求。
 */

export type BlockType = 'transport' | 'stay' | 'eat' | 'play' | 'bird' | 'buffer' | 'logistics';

export interface Location {
  lat: number;
  lng: number;
  name: string;
}

export interface Action {
  label: string;           // 中文行动标签
  steps: string[];         // 精确步骤（可复制）
  links?: { label: string; url: string }[]; // 直接链接（eticket, 12go, Airbnb 搜索等）
  tip?: string;            // 情侣/实用小贴士
}

export interface Block {
  id: string;
  type: BlockType;
  title: string;           // 中文主标题
  subtitle?: string;       // 补充（如时长、位置）
  city?: '塔什干' | '撒马尔罕' | '布哈拉';
  dayIndex?: number;       // 0 = 8.16, ... 对应 8.16 早 - 8.25 中午
  durationHours?: number;
  costCNY?: number;        // 估算（2 人或单人，UI 说明）
  location?: Location;
  action?: Action;         // 关键：「今天就能干」的可执行内容
  notes?: string;          // 为什么选 / 观鸟 / 吃玩提示
  isCore?: boolean;        // 交通/住宿骨架 = true，不可随意删（但可换）
}

export interface ItineraryPreset {
  id: string;
  name: string;            // 如「原版从容三城」「观鸟增强版」
  description: string;     // 简短说明
  blocks: Block[];
}

export type Itinerary = Block[]; // 当前拼好的积木列表（可按 day 聚合展示）
