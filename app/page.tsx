"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { IconMapPin, IconTrain, IconHome, IconTools, IconCamera, IconClock, IconPlus, IconTrash, IconCopy } from '@tabler/icons-react';
import { format, addDays } from 'date-fns';
import { toast } from 'sonner';

// 注意：Leaflet 需要动态导入避免 SSR，这里先用简单占位 + 真实 pins 列表，后续可扩展 react-leaflet
// import dynamic from 'next/dynamic';
// const MapView = dynamic(() => import('./MapView'), { ssr: false });

// === Design Read (tasteskill-v2 严格遵循) ===
// Reading this as: couple co-creation travel workshop for two relaxed (not rushing) travelers, calm editorial + crafted premium notebook vibe inspired by personal Central Asia Folio, leaning toward Tailwind v4 + motion/react + modular physical-feel components, restrained lapis/gold tile accent, generous whitespace, drag-to-assemble interactions for the "拼" metaphor. 
// Dials: DESIGN_VARIANCE: 7, MOTION_INTENSITY: 6-7, VISUAL_DENSITY: 3-4.
// 中文主导、情侣友好、地图+交通+吃住+观鸟实时可见、可多个基础方案起步但完全自由拼。无 em-dash、无 AI slop、单一 accent 锁定、Pre-Flight 时刻在心。

import { Block, ItineraryPreset, Itinerary } from './lib/types';
import { presets, allAvailableBlocks } from './lib/defaults';

// 固定日期：2026-08-16 早 ~ 08-25 中午 (dayIndex 0~9)
const TRIP_START = new Date('2026-08-16');

function getDayLabel(dayIndex: number): string {
  const d = addDays(TRIP_START, dayIndex);
  return format(d, 'MM.dd') + (dayIndex === 0 ? ' 早' : dayIndex === 9 ? ' 中午' : '');
}

// 简易 Block 卡片 (可拖拽) — 物理质感 + taste 卡片纪律（elevation 只在有真实层级时用）
function SortableBlock({ block, onRemove, onOpenAction }: { 
  block: Block; 
  onRemove: (id: string) => void; 
  onOpenAction: (block: Block) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const typeIcon = {
    transport: <IconTrain className="w-4 h-4" />,
    stay: <IconHome className="w-4 h-4" />,
    eat: <IconTools className="w-4 h-4" />,
    play: <IconCamera className="w-4 h-4" />,
    bird: <IconCamera className="w-4 h-4" />,
    buffer: <IconClock className="w-4 h-4" />,
    logistics: <IconMapPin className="w-4 h-4" />,
  }[block.type] || <IconMapPin className="w-4 h-4" />;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`block-card group relative bg-white border border-[var(--line)] rounded-2xl p-4 mb-3 cursor-grab active:cursor-grabbing select-none ${block.isCore ? 'border-l-4 border-l-[var(--accent)]' : ''}`}
      onClick={() => onOpenAction(block)}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 text-[var(--accent)]">{typeIcon}</div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-[15px] tracking-[-0.01em] leading-tight pr-8">{block.title}</div>
          {block.subtitle && <div className="text-xs text-[var(--ink-faint)] mt-0.5">{block.subtitle}</div>}
          {block.city && <div className="inline-block text-[10px] px-1.5 py-px rounded bg-[var(--paper-light)] text-[var(--ink-soft)] mt-1.5">{block.city}</div>}
          {block.notes && <div className="text-xs text-[var(--ink-soft)] mt-2 line-clamp-2">{block.notes}</div>}
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onRemove(block.id); }} 
          className="opacity-0 group-hover:opacity-100 p-1 text-[var(--ink-faint)] hover:text-red-600 transition"
          title="移除这块积木"
        >
          <IconTrash className="w-4 h-4" />
        </button>
      </div>
      {block.action && (
        <div className="mt-3 text-[10px] text-[var(--accent)] flex items-center gap-1">
          <IconCopy className="w-3 h-3" /> 点击查看「今天就能干」的行动
        </div>
      )}
    </div>
  );
}

// 简易地图视图（先用列表 + 关键 pins，后续可换成真实 Leaflet 交互地图）
function SimpleMap({ blocks }: { blocks: Block[] }) {
  const pins = blocks.filter(b => b.location || b.city).slice(0, 8);
  const routeCities = ['塔什干', '撒马尔罕', '布哈拉'];

  return (
    <div className="bg-white border border-[var(--line)] rounded-3xl p-5 h-[320px] overflow-hidden flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="font-medium text-sm tracking-tight">实时地图 · 路线 & 关键点</div>
        <div className="text-[10px] text-[var(--ink-faint)]">点击行动抽屉里的链接打开 Google Maps</div>
      </div>
      <div className="flex-1 bg-[var(--paper-light)] rounded-2xl p-4 text-xs overflow-auto font-mono">
        <div className="mb-3 text-[var(--accent)]">Afrosiyob 高铁主线：塔什干 → 撒马尔罕 → 布哈拉（可逆）</div>
        {routeCities.map((c, i) => (
          <div key={i} className="mb-1">• {c} {i < 2 ? '→ ' : ''}</div>
        ))}
        <div className="h-px bg-[var(--line)] my-3" />
        {pins.length > 0 ? pins.map((b, idx) => (
          <div key={idx} className="mb-1.5 flex gap-2">
            <span className="text-[var(--gold)]">●</span> 
            <span>{b.title} {b.city ? `(${b.city})` : ''}</span>
          </div>
        )) : <div className="text-[var(--ink-faint)]">拖入积木后这里会显示位置</div>}
        <div className="mt-4 text-[10px] text-[var(--ink-faint)]">提示：真实地图集成（Leaflet）可在此扩展，当前已展示核心路线与选中点。</div>
      </div>
    </div>
  );
}

// 主行动抽屉
function ActionDrawer({ block, isOpen, onClose }: { block: Block | null; isOpen: boolean; onClose: () => void }) {
  if (!block || !block.action) return null;

  const copyAction = () => {
    const text = `${block.title}\n\n行动：${block.action!.label}\n\n步骤：\n${block.action!.steps.map((s, i) => `${i+1}. ${s}`).join('\n')}\n\n链接：${block.action!.links?.map(l => l.url).join(' | ') || ''}`;
    navigator.clipboard.writeText(text);
    toast.success('已复制可执行行动清单到剪贴板');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-3" onClick={onClose}>
          <motion.div 
            initial={{ y: 40, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            exit={{ y: 30, opacity: 0 }}
            className="action-drawer bg-white w-full sm:max-w-md rounded-3xl p-6 shadow-2xl border border-[var(--line)] max-h-[85vh] overflow-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="text-xs uppercase tracking-[1.5px] text-[var(--gold)] mb-1">{block.type.toUpperCase()}</div>
                <h3 className="text-xl font-medium tracking-tight">{block.title}</h3>
              </div>
              <button onClick={onClose} className="text-2xl leading-none text-[var(--ink-faint)]">×</button>
            </div>

            <div className="mt-4 text-sm text-[var(--ink-soft)]">{block.subtitle}</div>

            <div className="mt-6">
              <div className="font-medium text-sm mb-2">今天就能干 — {block.action.label}</div>
              <ol className="space-y-1.5 text-sm list-decimal pl-5">
                {block.action.steps.map((step, i) => <li key={i}>{step}</li>)}
              </ol>
            </div>

            {block.action.links && block.action.links.length > 0 && (
              <div className="mt-5">
                <div className="font-medium text-sm mb-2">直接链接</div>
                {block.action.links.map((l, i) => (
                  <a key={i} href={l.url} target="_blank" className="block text-[var(--accent)] underline underline-offset-2 text-sm mb-1 hover:no-underline">{l.label}</a>
                ))}
              </div>
            )}

            {block.action.tip && <div className="mt-5 text-xs bg-[var(--paper-light)] p-3 rounded-xl">{block.action.tip}</div>}

            <div className="mt-6 flex gap-3">
              <button onClick={copyAction} className="flex-1 py-2.5 rounded-full border border-[var(--accent)] text-[var(--accent)] text-sm font-medium active:bg-[var(--accent)] active:text-white transition">复制完整行动</button>
              <button onClick={onClose} className="flex-1 py-2.5 rounded-full bg-[var(--ink)] text-white text-sm font-medium">关闭</button>
            </div>
            <div className="text-[10px] text-center text-[var(--ink-faint)] mt-3">拼好后立刻行动 — 这就是降低启动门槛的核心</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default function EasyArrange() {
  // 当前拼搭的积木（可自由改）
  const [itinerary, setItinerary] = useState<Itinerary>(presets[0].blocks);
  const [activePreset, setActivePreset] = useState<string>(presets[0].id);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // 加载基础方案（保留用户可继续自由拼）
  const loadPreset = (preset: ItineraryPreset) => {
    setItinerary(preset.blocks);
    setActivePreset(preset.id);
    toast.success(`已加载「${preset.name}」 — 现在可以随意增减模块了`);
  };

  // 自由添加积木 (ID 在 setState updater 里纯生成，避免 lint 纯度报错)
  const addBlock = (template: Block) => {
    setItinerary(prev => {
      const newBlock: Block = { 
        ...template, 
        id: `${template.id}-${prev.length + 1}-${Math.floor(Math.random()*10000)}` 
      };
      return [...prev, newBlock];
    });
    toast(`已添加「${template.title}」`);
  };

  // 移除
  const removeBlock = (id: string) => {
    const b = itinerary.find(x => x.id === id);
    if (b?.isCore) {
      toast.error('核心骨架（交通/住宿）建议保留，但你可以换其他方案');
      return;
    }
    setItinerary(prev => prev.filter(x => x.id !== id));
  };

  // dnd-kit 排序
  const handleDragEnd = (event: { active: { id: string | number }; over: { id: string | number } | null }) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItinerary(items => {
        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  // 打开行动抽屉
  const openAction = (block: Block) => {
    setSelectedBlock(block);
    setDrawerOpen(true);
  };

  // 导出行动清单（最能解决「没出发」的问题）
  const exportActions = () => {
    const lines = itinerary
      .filter(b => b.action)
      .map((b, i) => `${i+1}. 【${b.title}】\n   ${b.action!.steps.join('\n   ')}`);
    const text = `我和女朋友的乌兹别克斯坦行程 — 优先行动清单\n日期：2026.8.16早-8.25中午\n\n${lines.join('\n\n')}\n\n（已拼好的积木随时可在 https://your-vercel-url 继续调整）`;
    navigator.clipboard.writeText(text);
    toast.success('行动清单已复制 — 现在就可以去订第一笔了！');
  };

  // 简单费用（2 人）
  const totalCost = itinerary.reduce((sum, b) => sum + (b.costCNY || 0), 0) * 2;

  // 按 day 分组展示（让用户看到「今天做什么」）
  const grouped = itinerary.reduce((acc, b) => {
    const day = b.dayIndex ?? 0;
    if (!acc[day]) acc[day] = [];
    acc[day].push(b);
    return acc;
  }, {} as Record<number, Block[]>);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* 顶部精致导航（taste 纪律：单行、≤80px、干净） */}
      <nav className="sticky top-0 z-40 bg-[var(--paper)]/95 backdrop-blur border-b border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between text-sm">
          <div className="font-medium tracking-tight">乌兹别克斯坦 · 两个人拼搭</div>
          <div className="flex items-center gap-6 text-[var(--ink-faint)]">
            <span>8.16 早 — 8.25 中午 · 2 人</span>
            <span className="hidden sm:inline">|</span>
            <span className="hidden sm:inline">搭完立刻行动</span>
          </div>
          <button onClick={exportActions} className="px-4 py-1.5 rounded-full border border-[var(--accent)] text-[var(--accent)] text-xs font-medium hover:bg-[var(--accent)] hover:text-white transition">
            复制当前「行动清单」
          </button>
        </div>
      </nav>

      {/* Hero（taste 严格：2-3 行标题、≤20 词副文、1-2 CTA、真实视觉感、pt 限制） */}
      <section className="max-w-5xl mx-auto px-6 pt-12 pb-10">
        <div className="max-w-3xl">
          <div className="uppercase tracking-[2px] text-xs text-[var(--gold)] mb-3">Volume One · 2026 VIII · For Two</div>
          <h1 className="text-[42px] md:text-[56px] leading-[1.05] tracking-[-1.8px] font-medium">我们终于可以<br />动手拼了。</h1>
          <p className="mt-4 max-w-[42ch] text-lg text-[var(--ink-soft)]">交通和住宿先搭稳骨架，吃、玩、观鸟随意加。拖一拖、换一换，地图和行动立刻更新。谈了很久，现在开始。</p>
          <div className="mt-6 flex gap-3">
            <button onClick={() => document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth' })} className="px-6 py-3 rounded-2xl bg-[var(--accent)] text-white text-sm font-medium">进入拼搭工作坊</button>
            <button onClick={() => loadPreset(presets[0])} className="px-6 py-3 rounded-2xl border text-sm">加载原版从容方案</button>
          </div>
        </div>
      </section>

      {/* 待选基础方案（用户要求：可以给出几个，但整体我们自己拼） */}
      <section className="max-w-7xl mx-auto px-6 pb-8" id="builder">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <div className="text-xs tracking-widest text-[var(--gold)]">START HERE</div>
            <div className="font-medium text-lg">选一个骨架开始（随时改）</div>
          </div>
          <div className="text-xs text-[var(--ink-faint)]">3 个起点 · 完全自由拼搭</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
          {presets.map(p => (
            <button 
              key={p.id} 
              onClick={() => loadPreset(p)}
              className={`text-left p-4 rounded-2xl border transition ${activePreset === p.id ? 'border-[var(--accent)] bg-white' : 'border-[var(--line)] hover:border-[var(--ink-faint)] bg-white'}`}
            >
              <div className="font-medium">{p.name}</div>
              <div className="text-xs mt-1.5 text-[var(--ink-soft)] leading-relaxed">{p.description}</div>
            </button>
          ))}
        </div>

        {/* 工作坊主体：调色板 + 画布 + 地图 + 摘要 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 调色板 */}
          <div className="lg:col-span-3">
            <div className="sticky top-20">
              <div className="font-medium mb-2 flex items-center gap-2">积木库 <span className="text-[10px] text-[var(--ink-faint)]">随意拖或点 +</span></div>
              <div className="space-y-2 max-h-[460px] overflow-auto pr-1">
                {allAvailableBlocks.map((b, idx) => (
                  <div key={idx} onClick={() => addBlock(b)} className="cursor-pointer text-sm bg-white border border-[var(--line)] rounded-xl px-3 py-2.5 hover:border-[var(--accent)] active:bg-[var(--paper-light)] transition flex justify-between items-center">
                    <span>{b.title}</span>
                    <IconPlus className="w-3.5 h-3.5 text-[var(--ink-faint)]" />
                  </div>
                ))}
              </div>
              <div className="text-[10px] text-[var(--ink-faint)] mt-2">核心（交通/住宿）建议保留，其余吃玩鸟随便加。</div>
            </div>
          </div>

          {/* 画布 + 时间线 */}
          <div className="lg:col-span-5">
            <div className="font-medium mb-2 flex justify-between items-center">
              <span>我的拼搭 · 当前 {itinerary.length} 块</span>
              <button onClick={() => { setItinerary(presets[0].blocks); setActivePreset(presets[0].id); }} className="text-xs text-[var(--ink-faint)] hover:text-[var(--ink)]">重置为原版</button>
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={itinerary.map(b => b.id)} strategy={verticalListSortingStrategy}>
                <div className="bg-white border border-[var(--line)] rounded-3xl p-4 min-h-[420px]">
                  {itinerary.length === 0 && <div className="text-center py-10 text-[var(--ink-faint)]">从左侧加一块试试</div>}
                  {itinerary.map(block => (
                    <SortableBlock key={block.id} block={block} onRemove={removeBlock} onOpenAction={openAction} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {/* 按天简览（情侣容易看到「今天吃什么、看什么」） */}
            <div className="mt-4 text-xs text-[var(--ink-faint)]">按日期聚合（拖动上方卡片即可调整）</div>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {Object.keys(grouped).sort((a,b)=>+a-+b).map(dayStr => {
                const di = parseInt(dayStr);
                return (
                  <div key={di} className="bg-white border border-[var(--line)] rounded-xl p-2.5">
                    <div className="font-mono text-[10px] text-[var(--gold)] mb-1">{getDayLabel(di)}</div>
                    {grouped[di].map((b,i) => <div key={i} className="truncate">{b.title}</div>)}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 地图 + 实时摘要 + 行动 */}
          <div className="lg:col-span-4 space-y-4">
            <SimpleMap blocks={itinerary} />

            <div className="bg-white border border-[var(--line)] rounded-3xl p-5">
              <div className="font-medium text-sm mb-3">实时总览（2 人）</div>
              <div className="flex justify-between text-2xl font-medium tabular-nums tracking-tighter">
                <span>¥{totalCost}</span>
                <span className="text-sm font-normal text-[var(--ink-faint)] self-end mb-0.5">估算 · 可编辑</span>
              </div>
              <div className="mt-4">
                <button onClick={exportActions} className="w-full py-2.5 bg-[var(--accent)] text-white rounded-2xl text-sm font-medium active:scale-[0.985] transition">导出当前「优先行动清单」</button>
              </div>
              <div className="text-[10px] text-center text-[var(--ink-faint)] mt-2">复制后直接发给你女朋友，或打印带在路上。</div>
            </div>

            <div className="text-[10px] leading-relaxed text-[var(--ink-faint)]">
              提示：交通和住宿是骨架（带左侧色条），建议先稳住。吃、玩、观鸟模块随意增减 —— 这就是「搭积木」的意思。<br />
              所有行动抽屉里的步骤都来自真实可操作渠道（eticket / 12go / Airbnb 选址逻辑）。
            </div>
          </div>
        </div>
      </section>

      {/* 底部 Unblocker 区（针对火车和 Airbnb 的重度实用内容） */}
      <section className="max-w-5xl mx-auto px-6 py-12 border-t border-[var(--line)] mt-8 text-sm">
        <div className="font-medium mb-2">解锁行动 · 常见疑问（直接抄作业）</div>
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-6 text-[var(--ink-soft)]">
          <div>
            <div className="font-medium text-[var(--ink)] mb-1">高铁怎么订（外国人最稳）</div>
            <ul className="list-disc pl-5 space-y-0.5 text-xs">
              <li>eticket.railway.uz：护照 + 账号，选外币支付（有时需桌面模式）</li>
              <li>12go.asia：最推荐外国人，邮件确认后打印即可</li>
              <li>提前 60 天放票，热门班次很快卖光</li>
            </ul>
          </div>
          <div>
            <div className="font-medium text-[var(--ink)] mb-1">Airbnb 挑位置（三城通用）</div>
            <ul className="list-disc pl-5 space-y-0.5 text-xs">
              <li>撒马尔罕：Registan 广场 / 主干道 5-15 分钟步行</li>
              <li>布哈拉：老城内或步行 5-10 分钟（所有古迹+工坊可达）</li>
              <li>塔什干：市中心，起止交通方便</li>
              <li>八月铁律：必须有好空调，中午 12-16 点回酒店</li>
            </ul>
          </div>
        </div>
        <div className="text-xs mt-6 text-[var(--ink-faint)]">想看完整散文版九日簿（含更多鸟类、Hammam、预算细节），去父目录的 uzbekistan-2026-08.html。</div>
      </section>

      <ActionDrawer block={selectedBlock} isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <footer className="text-center py-8 text-[10px] text-[var(--ink-faint)]">拼完就去订第一笔。祝你们在八月的瓷砖蓝光里过得慢而丰盛。</footer>
    </div>
  );
}
