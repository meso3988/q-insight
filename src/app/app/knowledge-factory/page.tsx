'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Search, Trash2, Eye, Presentation, BookOpen, Download,
  Loader2, Palette, Layout, Wand2, Check, TrendingUp,
  Brain, BarChart3, Upload, FolderOpen, Printer,
  X, Lock, Plus, BarChart2, PenLine,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/ui';
import { knowledgeItems, pathwayMetadata, consultationCases, aiQuestions } from '@/data/mock-data';

type ActiveTab = 'analysis' | 'brochures' | 'presentations' | 'repository';
type KnowledgeFileType = 'educational' | 'presentation' | 'image' | 'video' | 'brochure';
type PathwayKey = 'accreditation' | 'committees' | 'patient_safety' | 'risk_management' | 'charters';

interface KnowledgeFile {
  id: string;
  name: string;
  category: PathwayKey;
  type: KnowledgeFileType;
  uploadedAt: string;
}

const pathwayLabels: Record<PathwayKey, string> = {
  accreditation: 'الاعتماد',
  committees: 'اللجان',
  patient_safety: 'سلامة المرضى',
  risk_management: 'إدارة المخاطر',
  charters: 'السياسات والميثاق',
};

const fileTypeConfig: Record<KnowledgeFileType, { label: string; icon: string; color: string }> = {
  educational: { label: 'ملف تعليمي',     icon: '📄', color: 'indigo' },
  presentation: { label: 'عرض تقديمي',    icon: '📊', color: 'violet' },
  image:        { label: 'صورة',           icon: '🖼️', color: 'emerald' },
  video:        { label: 'فيديو',          icon: '🎬', color: 'rose'    },
  brochure:     { label: 'بروشور',         icon: '📋', color: 'amber'   },
};

const brochureTemplates = [
  { id: 'infection',  name: 'مكافحة العدوى',       icon: '🦠', theme: 'emerald' },
  { id: 'safety',     name: 'سلامة المرضى',        icon: '🛡️', theme: 'cyan'    },
  { id: 'medication', name: 'السلامة الدوائية',    icon: '💊', theme: 'violet'  },
  { id: 'handwash',   name: 'نظافة اليدين',        icon: '🧼', theme: 'blue'    },
  { id: 'falls',      name: 'الوقاية من السقوط',   icon: '⚠️', theme: 'amber'  },
  { id: 'fire',       name: 'السلامة من الحريق',   icon: '🔥', theme: 'rose'    },
];

const presentationTemplates = [
  { id: 'cbahi',       name: 'معايير CBAHI',             slides: 25, icon: '🏥' },
  { id: 'quality',     name: 'مؤشرات الجودة',           slides: 18, icon: '📊' },
  { id: 'orientation', name: 'توجيه الموظفين الجدد',    slides: 30, icon: '👥' },
  { id: 'committee',   name: 'تقرير اللجان',            slides: 12, icon: '📋' },
];

const LS_KEY = 'knowledge_factory_files_v2';

function downloadText(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function previewText(content: string) {
  const w = window.open('', '_blank');
  if (w) { w.document.write(`<pre dir="rtl" style="font-family:Arial;padding:24px;white-space:pre-wrap;font-size:14px;line-height:1.7">${content}</pre>`); w.document.close(); }
}

// ─── Brochure types & helpers ─────────────────────────────────────────────────

interface BrochureSection { icon: string; title: string; points: string[]; }
interface BrochureData {
  title: string; subtitle: string;
  sections: BrochureSection[];
  tip: string; footer: string;
}

const themeMap: Record<string, { from: string; to: string; accentBg: string; accentBorder: string; accentText: string; accentHex: string; tipBg: string }> = {
  emerald: { from: 'from-emerald-900', to: 'to-emerald-700', accentBg: 'bg-emerald-500/10', accentBorder: 'border-emerald-500/30', accentText: 'text-emerald-400', accentHex: '#10b981', tipBg: 'bg-emerald-900/40 border-emerald-500/30' },
  cyan:    { from: 'from-cyan-900',    to: 'to-cyan-700',    accentBg: 'bg-cyan-500/10',    accentBorder: 'border-cyan-500/30',    accentText: 'text-cyan-400',    accentHex: '#06b6d4', tipBg: 'bg-cyan-900/40 border-cyan-500/30'    },
  violet:  { from: 'from-violet-900',  to: 'to-violet-700',  accentBg: 'bg-violet-500/10',  accentBorder: 'border-violet-500/30',  accentText: 'text-violet-400',  accentHex: '#8b5cf6', tipBg: 'bg-violet-900/40 border-violet-500/30'  },
  blue:    { from: 'from-blue-900',    to: 'to-blue-700',    accentBg: 'bg-blue-500/10',    accentBorder: 'border-blue-500/30',    accentText: 'text-blue-400',    accentHex: '#3b82f6', tipBg: 'bg-blue-900/40 border-blue-500/30'    },
  amber:   { from: 'from-amber-900',   to: 'to-amber-700',   accentBg: 'bg-amber-500/10',   accentBorder: 'border-amber-500/30',   accentText: 'text-amber-400',   accentHex: '#f59e0b', tipBg: 'bg-amber-900/40 border-amber-500/30'   },
  rose:    { from: 'from-rose-900',    to: 'to-rose-700',    accentBg: 'bg-rose-500/10',    accentBorder: 'border-rose-500/30',    accentText: 'text-rose-400',    accentHex: '#f43f5e', tipBg: 'bg-rose-900/40 border-rose-500/30'    },
  indigo:  { from: 'from-indigo-900',  to: 'to-indigo-700',  accentBg: 'bg-indigo-500/10',  accentBorder: 'border-indigo-500/30',  accentText: 'text-indigo-400',  accentHex: '#6366f1', tipBg: 'bg-indigo-900/40 border-indigo-500/30'  },
};

function parseBrochure(text: string): BrochureData | null {
  try {
    const clean = text.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
    const s = clean.indexOf('{'), e = clean.lastIndexOf('}');
    if (s === -1 || e === -1) return null;
    return JSON.parse(clean.slice(s, e + 1)) as BrochureData;
  } catch { return null; }
}

const BRAND_BG   = 'https://res.cloudinary.com/dmwk4eyld/image/upload/q_auto/f_auto/v1776241161/Screenshot_2026-04-15_at_11.12.04_AM_l2hiix.png';
const BRAND_COLS = ['#2CAAE2','#3AC0C3','#1691D0','#057590','#48AD48','#9ECC3B'];

function genBrochureHTML(data: BrochureData, images?: (string | null)[]): string {
  const secs = data.sections.map((s, i) => {
    const c = BRAND_COLS[i % BRAND_COLS.length];
    const img = images?.[i];
    const imgHtml = img
      ? `<img src="${img}" style="width:56px;height:56px;border-radius:50%;object-fit:cover;border:2.5px solid ${c};flex-shrink:0;margin-right:auto"/>`
      : '';
    return `
    <div class="sec" style="border-right-color:${c}">
      <div class="sh"><span class="si">${s.icon}</span><h3>${s.title}</h3>${imgHtml}</div>
      <ul>${s.points.map(p => `<li><b style="color:${c}">✓</b><span>${p}</span></li>`).join('')}</ul>
    </div>`;
  }).join('');
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8">
<title>${data.title}</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Cairo',Arial,sans-serif;min-height:100vh;display:flex;flex-direction:column;align-items:center;background:#15508A;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:680px;min-height:100vh;position:relative;background:#15508A url('${BRAND_BG}') left top / auto auto no-repeat}
.ov{position:absolute;inset:0;background:linear-gradient(180deg,rgba(21,80,138,.88) 0%,rgba(21,80,138,.90) 45%,rgba(21,80,138,.82) 72%,rgba(21,80,138,.30) 90%,rgba(21,80,138,.05) 100%);pointer-events:none}
.cnt{position:relative;z-index:1;padding:44px 32px 200px}
.badge{display:inline-block;font-size:9px;letter-spacing:3px;color:rgba(255,255,255,.75);background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);padding:5px 16px;border-radius:20px;text-transform:uppercase;margin-bottom:22px}
h1{font-size:30px;font-weight:900;color:#fff;margin-bottom:10px;line-height:1.3;text-shadow:0 2px 12px rgba(0,0,0,.4)}
.sub{font-size:13px;color:rgba(255,255,255,.82);line-height:1.8;margin-bottom:30px;max-width:520px}
.secs{display:flex;flex-direction:column;gap:12px}
.sec{background:transparent;border:1px solid rgba(255,255,255,.08);border-right:4px solid #2CAAE2;border-radius:12px;padding:16px 18px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.sh{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.si{font-size:24px;line-height:1;flex-shrink:0}
.sh h3{font-size:14px;font-weight:700;color:#fff}
ul{list-style:none;display:flex;flex-direction:column;gap:4px}
li{display:flex;align-items:flex-start;gap:8px;font-size:12px;color:rgba(255,255,255,.85);line-height:1.75}
li b{font-size:12px;font-weight:900;flex-shrink:0;margin-top:2px}
.tip{background:rgba(58,192,195,.03);border:1px solid rgba(58,192,195,.30);border-radius:12px;padding:16px 18px;margin-top:14px}
.tl{font-size:9px;font-weight:700;color:#3AC0C3;letter-spacing:2px;text-transform:uppercase;margin-bottom:7px}
.tp{font-size:12px;color:rgba(255,255,255,.85);line-height:1.8}
.btn{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,#1691D0,#2CAAE2);color:#fff;border:none;padding:13px 36px;border-radius:50px;font-size:14px;font-weight:700;cursor:pointer;font-family:'Cairo',Arial,sans-serif;box-shadow:0 4px 24px rgba(22,145,208,.5);transition:transform .15s;white-space:nowrap}
.btn:hover{transform:translateX(-50%) scale(1.04)}
@media print{.btn{display:none}.page{min-height:auto}}
</style></head>
<body><div class="page">
<div class="ov"></div>
<div class="cnt">
  <div class="badge">Q-INSIGHT &nbsp;·&nbsp; مصنع المعرفة</div>
  <h1>${data.title}</h1>
  <p class="sub">${data.subtitle}</p>
  <div class="secs">${secs}</div>
  <div class="tip"><div class="tl">💡 النصيحة الذهبية</div><p class="tp">${data.tip}</p></div>
</div>
</div>
<button class="btn" onclick="window.print()">🖨️ &nbsp; طباعة / حفظ كـ PDF</button>
</body></html>`;
}

const inputCls = 'w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white text-sm font-medium placeholder:text-white/30 focus:outline-none focus:border-[#2CAAE2]/60 resize-none';

function BrochureModal({ data, onClose }: {
  data: BrochureData; theme?: string; onClose: () => void;
}) {
  const [d, setD] = useState<BrochureData>(
    () => ({ ...data, sections: data.sections.map(s => ({ ...s, points: [...s.points] })) })
  );
  const [editing, setEditing] = useState(false);
  const [sectionImages, setSectionImages] = useState<(string | null)[]>(
    () => data.sections.map(() => null)
  );
  const [pendingImgIdx, setPendingImgIdx] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const upd = (patch: Partial<BrochureData>) => setD(p => ({ ...p, ...patch }));
  const updSec = (i: number, patch: Partial<BrochureData['sections'][0]>) =>
    setD(p => ({ ...p, sections: p.sections.map((s, idx) => idx === i ? { ...s, ...patch } : s) }));
  const updPt = (si: number, pi: number, v: string) =>
    setD(p => ({ ...p, sections: p.sections.map((s, idx) => idx === si ? { ...s, points: s.points.map((pt, j) => j === pi ? v : pt) } : s) }));
  const addPt = (si: number) =>
    setD(p => ({ ...p, sections: p.sections.map((s, idx) => idx === si ? { ...s, points: [...s.points, 'نقطة جديدة'] } : s) }));
  const delPt = (si: number, pi: number) =>
    setD(p => ({ ...p, sections: p.sections.map((s, idx) => idx === si ? { ...s, points: s.points.filter((_, j) => j !== pi) } : s) }));
  const addSec = () => {
    setD(p => ({ ...p, sections: [...p.sections, { icon: '📌', title: 'قسم جديد', points: ['نقطة'] }] }));
    setSectionImages(p => [...p, null]);
  };
  const delSec = (i: number) => {
    setD(p => ({ ...p, sections: p.sections.filter((_, idx) => idx !== i) }));
    setSectionImages(p => p.filter((_, idx) => idx !== i));
  };
  const removeImg = (i: number) => setSectionImages(p => p.map((img, idx) => idx === i ? null : img));
  const pickImg = (i: number) => { setPendingImgIdx(i); fileRef.current?.click(); };
  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || pendingImgIdx === null) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const url = ev.target?.result as string;
      setSectionImages(p => p.map((img, idx) => idx === pendingImgIdx ? url : img));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePrint = () => {
    const w = window.open('', '_blank');
    if (w) { w.document.write(genBrochureHTML(d, sectionImages)); w.document.close(); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>

      {/* Hidden file input */}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFileChange}/>

      <motion.div initial={{ scale: 0.92, y: 24 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 24 }}
        className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl"
        style={{ background: '#15508A' }}>

        {/* ─ Top bar ─ */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 rounded-t-3xl" style={{ background: 'rgba(21,80,138,.97)', backdropFilter: 'blur(12px)' }}>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-all">
            <X size={15}/>
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => setEditing(v => !v)}
              className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black border transition-all',
                editing
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                  : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/15')}>
              <PenLine size={12}/>
              {editing ? 'حفظ التعديلات' : 'تعديل البروشور'}
            </button>
            <button onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black border bg-[#2CAAE2]/20 border-[#2CAAE2]/40 text-[#2CAAE2] hover:bg-[#2CAAE2]/30 transition-all">
              <Printer size={12}/> طباعة / PDF
            </button>
          </div>
        </div>

        {/* ─ Header with brand background ─ */}
        <div className="pt-8 pb-8 px-8 text-center relative overflow-hidden"
          style={{ backgroundImage: `url('${BRAND_BG}')`, backgroundSize: 'cover', backgroundPosition: 'center top' }}>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(21,80,138,.92) 0%,rgba(21,80,138,.88) 100%)' }}/>
          <div className="relative z-10 space-y-3">
            <div className="text-[9px] tracking-[3px] text-white/60 font-semibold uppercase">
              <span className="bg-white/10 px-3 py-1 rounded-full border border-white/20">Q-INSIGHT · مصنع المعرفة</span>
            </div>
            {editing ? (
              <>
                <input value={d.title} onChange={e => upd({ title: e.target.value })}
                  className={cn(inputCls, 'text-center text-xl font-black')} placeholder="العنوان"/>
                <textarea value={d.subtitle} onChange={e => upd({ subtitle: e.target.value })} rows={2}
                  className={cn(inputCls, 'text-center')} placeholder="الوصف"/>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-black text-white leading-tight">{d.title}</h1>
                <p className="text-white/80 text-sm leading-relaxed max-w-sm mx-auto">{d.subtitle}</p>
              </>
            )}
          </div>
        </div>

        {/* ─ Sections ─ */}
        <div className="p-5 space-y-3">
          {d.sections.map((sec, i) => {
            const c = BRAND_COLS[i % BRAND_COLS.length];
            const img = sectionImages[i] ?? null;
            return (
              <motion.div key={i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="rounded-2xl p-4 border border-white/10"
                style={{ background: 'transparent', borderRightWidth: '4px', borderRightColor: c }}>

                <div className="flex items-start gap-3">
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      {editing ? (
                        <>
                          <input value={sec.icon} onChange={e => updSec(i, { icon: e.target.value })}
                            className="w-12 bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-center text-xl focus:outline-none focus:border-[#2CAAE2]/60"/>
                          <input value={sec.title} onChange={e => updSec(i, { title: e.target.value })}
                            className={cn(inputCls, 'font-black')} placeholder="عنوان القسم"/>
                          <button onClick={() => delSec(i)} className="shrink-0 w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center hover:bg-rose-500/30 transition-all">
                            <Trash2 size={12}/>
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-2xl">{sec.icon}</span>
                          <h3 className="text-white font-black text-sm">{sec.title}</h3>
                        </>
                      )}
                    </div>
                    <ul className="space-y-1.5">
                      {sec.points.map((p, j) => (
                        <li key={j} className="flex items-start gap-2 text-xs leading-relaxed">
                          {editing ? (
                            <>
                              <input value={p} onChange={e => updPt(i, j, e.target.value)}
                                className={cn(inputCls, 'text-xs py-1.5')} placeholder="نص النقطة"/>
                              <button onClick={() => delPt(i, j)} className="shrink-0 w-6 h-6 mt-0.5 rounded-md bg-rose-500/15 text-rose-400 flex items-center justify-center hover:bg-rose-500/25 transition-all">
                                <X size={10}/>
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="mt-0.5 font-black shrink-0" style={{ color: c }}>✓</span>
                              <span className="text-white/85">{p}</span>
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                    {editing && (
                      <button onClick={() => addPt(i)}
                        className="mt-2 flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg bg-white/5 text-white/50 hover:text-white hover:bg-white/10 transition-all">
                        <Plus size={11}/> إضافة نقطة
                      </button>
                    )}
                  </div>

                  {/* ─ Circular image slot ─ */}
                  <div className="shrink-0 flex flex-col items-center gap-1.5 mt-1">
                    {img ? (
                      <div className="relative group">
                        <img src={img} alt="" className="w-16 h-16 rounded-full object-cover transition-transform group-hover:scale-105"
                          style={{ border: `2.5px solid ${c}`, boxShadow: `0 0 12px ${c}55` }}/>
                        <button onClick={() => removeImg(i)} title="حذف الصورة"
                          className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-600">
                          <X size={8}/>
                        </button>
                        <button onClick={() => pickImg(i)} title="تغيير الصورة"
                          className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                          style={{ background: c }}>
                          <PenLine size={8} color="white"/>
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => pickImg(i)} title="إضافة صورة دائرية"
                        className="w-16 h-16 rounded-full border-2 border-dashed flex flex-col items-center justify-center gap-0.5 transition-all hover:scale-105 active:scale-95"
                        style={{ borderColor: `${c}60`, color: `${c}90` }}>
                        <Plus size={20}/>
                        <span className="text-[8px] font-black">صورة</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Add section button */}
          {editing && (
            <button onClick={addSec}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl border border-dashed border-white/20 text-white/50 text-xs font-bold hover:border-white/40 hover:text-white/80 transition-all">
              <Plus size={13}/> إضافة قسم
            </button>
          )}

          {/* Tip */}
          <div className="rounded-2xl p-4 border" style={{ background: 'rgba(58,192,195,.03)', borderColor: 'rgba(58,192,195,.30)' }}>
            <p className="text-[10px] font-black tracking-widest mb-2 uppercase" style={{ color: '#3AC0C3' }}>💡 النصيحة الذهبية</p>
            {editing ? (
              <textarea value={d.tip} onChange={e => upd({ tip: e.target.value })} rows={2}
                className={cn(inputCls, 'text-xs')} placeholder="نصيحة ذهبية"/>
            ) : (
              <p className="text-white/82 text-xs leading-relaxed">{d.tip}</p>
            )}
          </div>
        </div>

        {/* ─ Footer ─ */}
        <div className="rounded-b-3xl px-5 py-3 flex items-center justify-between flex-wrap gap-2" style={{ background: 'rgba(0,0,0,.3)' }}>
          <span className="text-white/40 text-xs font-bold">Q-Insight — منصة استشارات الجودة</span>
          {editing ? (
            <input value={d.footer} onChange={e => upd({ footer: e.target.value })}
              className="bg-white/10 border border-white/15 rounded-lg px-2 py-1 text-white/60 text-[11px] focus:outline-none focus:border-[#2CAAE2]/50 w-52" placeholder="جهة الإصدار"/>
          ) : (
            <span className="text-white/25 text-[10px]">{d.footer}</span>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

async function callAI(instruction: string, topic: string, type: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 40_000);
  try {
    const res = await fetch('/api/smart-template', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        templateType: type, fieldKey: 'content', fieldLabel: topic,
        language: 'ar', formData: { topic },
        instruction,
      }),
    });
    const json = await res.json();
    if (json.error) throw new Error(json.error);
    return json.suggestion || '';
  } finally {
    clearTimeout(timer);
  }
}

export default function KnowledgeFactoryPage() {
  const [activeTab,       setActiveTab]       = useState<ActiveTab>('analysis');
  const [generatingId,    setGeneratingId]    = useState<string | null>(null);
  const [generatedItems,  setGeneratedItems]  = useState<string[]>([]);
  const [generatedContent,setGeneratedContent]= useState<Record<string, string>>({});

  // Analysis
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analyzing,    setAnalyzing]    = useState(false);
  const [aiAnalysis,   setAiAnalysis]   = useState('');

  // Brochure modal
  const [brochureModal, setBrochureModal] = useState<{ data: BrochureData; theme: string } | null>(null);

  // Custom generators
  const [customBrochure,    setCustomBrochure]    = useState('');
  const [customPresTitle,   setCustomPresTitle]   = useState('');
  const [customPresSlides,  setCustomPresSlides]  = useState('15');
  const [customGenerating,  setCustomGenerating]  = useState<'brochure' | 'presentation' | null>(null);
  const [customResult,      setCustomResult]      = useState<{ type: 'brochure' | 'presentation'; content: string; brochureData?: BrochureData; theme?: string } | null>(null);
  const [generateError,     setGenerateError]     = useState<string | null>(null);
  const [brochureMode,      setBrochureMode]      = useState<'topic' | 'text'>('topic');
  const [rawBrochureText,   setRawBrochureText]   = useState('');

  // Repository
  const [files,          setFiles]         = useState<KnowledgeFile[]>([]);
  const [showUpload,     setShowUpload]     = useState(false);
  const [newFile,        setNewFile]        = useState({ name: '', category: 'patient_safety' as PathwayKey, type: 'educational' as KnowledgeFileType });
  const [searchQuery,    setSearchQuery]    = useState('');
  const [filterCategory, setFilterCategory] = useState<PathwayKey | 'all'>('all');

  useEffect(() => {
    try { const s = localStorage.getItem(LS_KEY); if (s) setFiles(JSON.parse(s)); } catch {}
  }, []);

  const saveFiles = (updated: KnowledgeFile[]) => {
    setFiles(updated);
    localStorage.setItem(LS_KEY, JSON.stringify(updated));
  };

  // ── Stats ──────────────────────────────────────────────
  const totalQ = consultationCases.length + aiQuestions.length + knowledgeItems.length;
  const pathwayStats = (Object.keys(pathwayLabels) as PathwayKey[]).map(key => ({
    key,
    label: pathwayLabels[key],
    count: consultationCases.filter(c => c.pathway === key).length
         + knowledgeItems.filter(k => k.pathway === key).length,
    views: knowledgeItems.filter(k => k.pathway === key).reduce((a, b) => a + b.viewCount, 0),
  })).sort((a, b) => b.count - a.count);

  // ── AI Analysis ────────────────────────────────────────
  const runAiAnalysis = async () => {
    setAnalyzing(true); setAiAnalysis('');
    const statsText = pathwayStats.map(s => `• ${s.label}: ${s.count} سؤال واستشارة`).join('\n');
    const instr = `بناءً على تحليل ${totalQ} سؤال واستشارة في منصة Q-Insight:\n${statsText}\n\nقدّم:\n1. أبرز 3 فجوات معرفية تحتاج معالجة عاجلة\n2. اقترح 4 مواضيع لتصنيع بروشورات تعليمية مع السبب\n3. اقترح 3 موضوعات لعروض تدريبية مع الجمهور المستهدف والمدة\n4. توصية إجمالية موجزة\n\nاكتب بأسلوب مهني موجز مع نقاط مرقمة.`;
    try {
      const result = await callAI(instr, 'تحليل الفجوات المعرفية', 'تحليل مصنع المعرفة');
      setAiAnalysis(result || 'لم يتم الحصول على تحليل، حاول مرة أخرى.');
    } catch { setAiAnalysis('تعذّر الاتصال بالذكاء الاصطناعي.'); }
    setAnalyzing(false);
  };

  // ── Generate template ──────────────────────────────────
  const handleGenerate = async (id: string, name: string, type: 'brochure' | 'presentation', theme = 'indigo') => {
    setGeneratingId(id);
    if (type === 'brochure') {
      const instr = `أنشئ بروشور تعليمي احترافي عن "${name}" للكوادر الصحية.
أعد الرد بتنسيق JSON فقط (بدون أي نص خارج الـ JSON وبدون تنسيق markdown):
{ "title": "عنوان البروشور", "subtitle": "وصف موجز", "sections": [{ "icon": "إيموجي", "title": "عنوان القسم", "points": ["نقطة 1", "نقطة 2", "نقطة 3"] }], "tip": "نصيحة ذهبية", "footer": "جهة الإصدار" }
اجعل sections بين 3 و4 أقسام. كل قسم له 3-5 نقاط.`;
      try {
        const raw = await callAI(instr, name, 'بروشور تعليمي');
        const data = parseBrochure(raw);
        if (data) {
          setGeneratedContent(p => ({ ...p, [id]: JSON.stringify({ data, theme }) }));
          setGeneratedItems(p => [...p, id]);
          setBrochureModal({ data, theme });
        } else if (raw) {
          setGeneratedContent(p => ({ ...p, [id]: raw }));
          setGeneratedItems(p => [...p, id]);
        }
      } catch {}
    } else {
      const instr = `أنشئ مخطط عرض تقديمي تدريبي عن "${name}".\nيشمل: العنوان وأهداف التعلم، ثم لكل شريحة: عنوانها ونقاطها الرئيسية (5-7 شرائح)، وخاتمة وأسئلة للنقاش. بأسلوب تدريبي منظم.`;
      try {
        const content = await callAI(instr, name, 'عرض تقديمي');
        if (content) { setGeneratedContent(p => ({ ...p, [id]: content })); setGeneratedItems(p => [...p, id]); }
      } catch {}
    }
    setGeneratingId(null);
  };

  // ── Text → Brochure ────────────────────────────────
  const handleFromText = async () => {
    if (!rawBrochureText.trim()) return;
    setCustomGenerating('brochure'); setCustomResult(null); setGenerateError(null);
    const instr = `حوّل النص التالي إلى بروشور تعليمي منظّم.
أعد الرد بتنسيق JSON فقط (بدون أي نص خارج الـ JSON وبدون تنسيق markdown):
{ "title": "...", "subtitle": "...", "sections": [{ "icon": "إيموجي", "title": "...", "points": ["..."] }], "tip": "...", "footer": "..." }
اجعل sections بين 3 و4 أقسام، كل قسم له 3-5 نقاط. استخرج المحتوى من النص التالي فقط:
---
${rawBrochureText}
---`;
    try {
      const raw = await callAI(instr, 'تحويل نص', 'بروشور من نص');
      if (!raw) { setGenerateError('لم يُعد الذكاء الاصطناعي أي محتوى. حاول مرة أخرى.'); setCustomGenerating(null); return; }
      const data = parseBrochure(raw);
      if (data) { setCustomResult({ type: 'brochure', content: raw, brochureData: data, theme: 'indigo' }); setBrochureModal({ data, theme: 'indigo' }); }
      else { setCustomResult({ type: 'brochure', content: raw }); setGenerateError('تعذّر تحليل البروشور.'); }
    } catch (e: unknown) {
      setGenerateError(e instanceof Error && e.name === 'AbortError' ? 'انتهت مهلة الاتصال — حاول مرة أخرى.' : `تعذّر الإنشاء: ${e instanceof Error ? e.message : ''}`);
    }
    setCustomGenerating(null);
  };

  // ── Custom generate ────────────────────────────────────
  const handleCustom = async (type: 'brochure' | 'presentation') => {
    const topic = type === 'brochure' ? customBrochure : customPresTitle;
    if (!topic.trim()) return;
    setCustomGenerating(type); setCustomResult(null); setGenerateError(null);
    if (type === 'brochure') {
      const instr = `أنشئ بروشور تعليمي عن "${topic}".
أعد الرد بتنسيق JSON فقط (بدون أي نص خارج الـ JSON وبدون تنسيق markdown):
{ "title": "...", "subtitle": "...", "sections": [{ "icon": "إيموجي", "title": "...", "points": ["..."] }], "tip": "...", "footer": "..." }
اجعل sections بين 3 و4 أقسام، كل قسم له 3-5 نقاط.`;
      try {
        const raw = await callAI(instr, topic, 'بروشور مخصص');
        if (!raw) { setGenerateError('لم يُعد الذكاء الاصطناعي أي محتوى. حاول مرة أخرى.'); setCustomGenerating(null); return; }
        const data = parseBrochure(raw);
        if (data) { setCustomResult({ type, content: raw, brochureData: data, theme: 'indigo' }); setBrochureModal({ data, theme: 'indigo' }); }
        else { setCustomResult({ type, content: raw }); setGenerateError('تعذّر تحليل البروشور — سيُعرض كنص.'); }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'خطأ غير معروف';
        setGenerateError(e instanceof Error && e.name === 'AbortError' ? 'انتهت مهلة الاتصال — حاول مرة أخرى.' : `تعذّر الإنشاء: ${msg}`);
      }
    } else {
      const instr = `أنشئ مخطط عرض تقديمي عن "${topic}" بـ ${customPresSlides} شريحة. اذكر لكل شريحة عنوانها ونقاطها. أضف أهداف تعلم وخاتمة.`;
      try {
        const content = await callAI(instr, topic, 'عرض مخصص');
        if (content) setCustomResult({ type, content });
        else setGenerateError('لم يُعد الذكاء الاصطناعي أي محتوى. حاول مرة أخرى.');
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'خطأ غير معروف';
        setGenerateError(e instanceof Error && e.name === 'AbortError' ? 'انتهت مهلة الاتصال — حاول مرة أخرى.' : `تعذّر الإنشاء: ${msg}`);
      }
    }
    setCustomGenerating(null);
  };

  // ── Repository ─────────────────────────────────────────
  const addFile = () => {
    if (!newFile.name.trim()) return;
    const f: KnowledgeFile = {
      id: Date.now().toString(),
      name: newFile.name.trim(),
      category: newFile.category,
      type: newFile.type,
      uploadedAt: new Date().toLocaleDateString('ar-SA'),
    };
    saveFiles([...files, f]);
    setNewFile({ name: '', category: 'patient_safety', type: 'educational' });
    setShowUpload(false);
  };

  const filteredFiles = files.filter(f =>
    (filterCategory === 'all' || f.category === filterCategory) &&
    f.name.includes(searchQuery)
  );

  // ── Shared button styles ───────────────────────────────
  const btnPrimary = 'flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-sm transition-all';
  const btnTab = (active: boolean) => cn(
    'flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition-all whitespace-nowrap border',
    active
      ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
      : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white'
  );

  return (
    <div className="space-y-8 p-6 max-w-7xl mx-auto" dir="rtl">

      {/* ── Header ── */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">مصنع المعرفة</h1>
          <p className="text-white/50 text-lg font-medium">تحليل الأسئلة · توليد المحتوى · مستودع المعرفة</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-bold">
          <Lock size={14} /> للأدمن والمستشارين فقط
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {([
          { id: 'analysis'      as ActiveTab, label: 'تحليل الأسئلة',   icon: BarChart2    },
          { id: 'brochures'     as ActiveTab, label: 'مولد البروشورات', icon: BookOpen     },
          { id: 'presentations' as ActiveTab, label: 'مولد العروض',     icon: Presentation },
          { id: 'repository'    as ActiveTab, label: 'مستودع المعرفة',  icon: FolderOpen   },
        ]).map(tab => {
          const Icon = tab.icon;
          return (
            <motion.button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={btnTab(activeTab === tab.id)}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Icon size={17} />{tab.label}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">

        {/* ══════════════════════════════════════════════════════
            TAB 1 — تحليل الأسئلة
        ══════════════════════════════════════════════════════ */}
        {activeTab === 'analysis' && (
          <motion.div key="analysis" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">

            {/* Stats by pathway */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {pathwayStats.map(s => (
                <GlassCard key={s.key} className="p-5 text-center">
                  <div className="text-3xl font-black text-indigo-400 mb-1">{s.count}</div>
                  <div className="text-xs font-bold text-white/60 mb-2 leading-tight">{s.label}</div>
                  <div className="text-[10px] text-white/30 mb-2">{s.views} مشاهدة</div>
                  <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (s.count / Math.max(pathwayStats[0].count, 1)) * 100)}%` }} />
                  </div>
                </GlassCard>
              ))}
            </div>

            {/* AI Analysis card */}
            <GlassCard className="p-8">
              <div className="flex items-center gap-5 mb-6 flex-wrap">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/20 flex items-center justify-center border border-amber-500/30 shrink-0">
                  <Brain size={30} className="text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-black text-white mb-1">تحليل ذكي لنوعيات الأسئلة</h2>
                  <p className="text-white/50 text-sm">يحلل الذكاء الاصطناعي <span className="text-amber-400 font-bold">{totalQ}</span> سؤال واستشارة لتحديد الفجوات المعرفية وتوصيات التدريب</p>
                </div>
                <button
                  onClick={() => { setShowAnalysis(true); if (!aiAnalysis) runAiAnalysis(); }}
                  disabled={analyzing}
                  className={cn(btnPrimary, 'bg-amber-500/20 border border-amber-500/30 text-amber-400 hover:bg-amber-500/30 disabled:opacity-50 shrink-0')}>
                  {analyzing ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                  {analyzing ? 'يحلل البيانات…' : 'اظهر تحليل الأسئلة'}
                </button>
              </div>

              <AnimatePresence>
                {showAnalysis && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    {analyzing ? (
                      <div className="flex items-center gap-3 text-amber-400 font-bold py-4">
                        <Loader2 size={20} className="animate-spin" />
                        يحلل الذكاء الاصطناعي بيانات الأسئلة والاستشارات…
                      </div>
                    ) : aiAnalysis ? (
                      <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-amber-400 font-black flex items-center gap-2"><Sparkles size={15}/> توصيات الذكاء الاصطناعي</span>
                          <button onClick={runAiAnalysis} disabled={analyzing}
                            className="text-xs text-white/30 hover:text-amber-400 transition-colors flex items-center gap-1">
                            <Loader2 size={10}/> إعادة التحليل
                          </button>
                        </div>
                        <div className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">{aiAnalysis}</div>
                      </div>
                    ) : null}
                  </motion.div>
                )}
              </AnimatePresence>
            </GlassCard>

            {/* Top questions */}
            <GlassCard className="p-0 overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3">
                <BarChart3 size={18} className="text-indigo-400" />
                <h3 className="text-white font-black">أكثر الأسئلة مشاهدةً في قاعدة المعرفة</h3>
                <span className="mr-auto text-xs text-white/30 font-bold">{knowledgeItems.length} سؤال</span>
              </div>
              <div className="divide-y divide-white/5">
                {[...knowledgeItems].sort((a, b) => b.viewCount - a.viewCount).slice(0, 8).map((item, i) => (
                  <div key={item.id} className="flex items-center gap-4 px-6 py-4 hover:bg-white/5 transition-colors">
                    <span className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0',
                      i === 0 ? 'bg-amber-500/20 text-amber-400' : i === 1 ? 'bg-slate-400/20 text-slate-300' : i === 2 ? 'bg-orange-500/20 text-orange-400' : 'bg-white/10 text-white/40'
                    )}>{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-bold text-sm truncate">{item.questionAr}</p>
                      <p className="text-xs text-white/40 mt-0.5">{pathwayLabels[item.pathway as PathwayKey] || item.pathway}</p>
                    </div>
                    <span className="text-indigo-400 font-black text-sm shrink-0">{item.viewCount}</span>
                    {i < 3 && <TrendingUp size={15} className="text-amber-400 shrink-0" />}
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* ══════════════════════════════════════════════════════
            TAB 2 — مولد البروشورات
        ══════════════════════════════════════════════════════ */}
        {activeTab === 'brochures' && (
          <motion.div key="brochures" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
            <GlassCard className="relative overflow-hidden p-8">
              <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-l from-indigo-500 via-violet-500 to-indigo-500" />
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                  <Wand2 size={26} className="text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-white">مولد البروشورات التعليمية</h2>
                  <p className="text-white/50 text-sm">إنشاء محتوى بروشور احترافي بالذكاء الاصطناعي ثم تحميله</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {brochureTemplates.map((tmpl, idx) => {
                  const id      = `brochure-${tmpl.id}`;
                  const isGen   = generatingId === id;
                  const isDone  = generatedItems.includes(id);
                  const raw     = generatedContent[id];
                  const parsed  = isDone ? (() => { try { return JSON.parse(raw).data as BrochureData; } catch { return null; } })() : null;
                  return (
                    <motion.div key={tmpl.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.07 }}
                      className={cn('relative p-6 rounded-3xl border transition-all group',
                        isDone ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-white/[0.03] border-white/10 hover:border-indigo-500/30 hover:bg-white/[0.06]')}>
                      <div className="text-4xl mb-4 transition-transform group-hover:scale-110 duration-300">{tmpl.icon}</div>
                      {isDone && <span className="absolute top-4 left-4 flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-400 text-[10px] font-black"><Check size={10}/>جاهز</span>}
                      <h3 className="text-base font-black text-white mb-1">{tmpl.name}</h3>
                      <p className="text-xs text-white/40 mb-4">بروشور تعليمي احترافي جاهز للطباعة</p>
                      {parsed && (
                        <p className="text-xs text-white/55 mb-4 line-clamp-2 bg-white/5 rounded-xl p-3 border border-white/5">{parsed.subtitle}</p>
                      )}
                      <div className="flex gap-2">
                        {isDone ? (
                          <>
                            <button onClick={() => { const d = parsed; if (d) setBrochureModal({ data: d, theme: tmpl.theme }); else previewText(raw || ''); }}
                              className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 transition-all">
                              <Eye size={13}/> عرض البروشور
                            </button>
                            <button onClick={() => { const t = themeMap[tmpl.theme] || themeMap.indigo; const d = parsed; if (d) { const w = window.open('','_blank'); if (w) { w.document.write(genBrochureHTML(d)); w.document.close(); } } else downloadText(raw || '', `${tmpl.name}.txt`); }}
                              className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold bg-white/10 text-white/70 hover:bg-white/15 transition-all">
                              <Printer size={13}/> طباعة
                            </button>
                          </>
                        ) : (
                          <button onClick={() => handleGenerate(id, tmpl.name, 'brochure', tmpl.theme)} disabled={!!generatingId}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-black bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 disabled:opacity-40 transition-all">
                            {isGen ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                            {isGen ? 'جاري الإنشاء…' : 'إنشاء الآن'}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </GlassCard>

            {/* Custom brochure */}
            <GlassCard className="p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                  <Palette size={22} className="text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">إنشاء بروشور مخصص</h3>
                  <p className="text-white/50 text-sm">من موضوع أو من نص كامل — الذكاء الاصطناعي يبني البروشور</p>
                </div>
              </div>

              {/* Mode toggle */}
              <div className="flex gap-1 p-1 rounded-2xl bg-white/5 border border-white/10 mb-5 w-fit">
                <button onClick={() => setBrochureMode('topic')}
                  className={cn('flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition-all',
                    brochureMode === 'topic' ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/40' : 'text-white/50 hover:text-white')}>
                  <Sparkles size={12}/> من موضوع
                </button>
                <button onClick={() => setBrochureMode('text')}
                  className={cn('flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition-all',
                    brochureMode === 'text' ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/40' : 'text-white/50 hover:text-white')}>
                  <PenLine size={12}/> من نص كامل
                </button>
              </div>

              <AnimatePresence mode="wait">
              {brochureMode === 'topic' ? (
                <motion.div key="topic" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="flex gap-3 flex-wrap">
                    <input value={customBrochure} onChange={e => setCustomBrochure(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleCustom('brochure')}
                      placeholder="مثال: الوقاية من عدوى المسالك البولية…" dir="rtl"
                      className="flex-1 min-w-48 px-5 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 focus:outline-none focus:border-indigo-500 text-sm font-medium" />
                    <button onClick={() => handleCustom('brochure')} disabled={!customBrochure.trim() || customGenerating === 'brochure'}
                      className={cn(btnPrimary, 'bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/30 disabled:opacity-40 shrink-0')}>
                      {customGenerating === 'brochure' ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                      {customGenerating === 'brochure' ? 'يُنشئ…' : 'إنشاء'}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  <textarea value={rawBrochureText} onChange={e => setRawBrochureText(e.target.value)}
                    rows={7} dir="rtl" placeholder="الصق أي نص هنا — تقرير، مقالة، بروتوكول، سياسة، أي محتوى…"
                    className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 focus:outline-none focus:border-indigo-500 text-sm font-medium resize-none leading-relaxed" />
                  <button onClick={handleFromText} disabled={!rawBrochureText.trim() || customGenerating === 'brochure'}
                    className={cn(btnPrimary, 'w-full justify-center bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/30 disabled:opacity-40')}>
                    {customGenerating === 'brochure' ? <><Loader2 size={16} className="animate-spin" /> يحوّل…</> : <><Wand2 size={16} /> تحويل النص إلى بروشور</> }
                  </button>
                </motion.div>
              )}
              </AnimatePresence>
              <AnimatePresence>
                {generateError && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="mt-3 flex items-center gap-2 px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-bold">
                    ⚠️ {generateError}
                  </motion.div>
                )}
              </AnimatePresence>
              <AnimatePresence>
                {customResult?.type === 'brochure' && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="mt-5 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-5">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-indigo-400 font-black text-sm flex items-center gap-2"><Check size={14}/> تم إنشاء البروشور</span>
                      {customResult.brochureData && (
                        <button onClick={() => setBrochureModal({ data: customResult.brochureData!, theme: customResult.theme || 'indigo' })}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 transition-all">
                          <Eye size={13}/> عرض البروشور
                        </button>
                      )}
                      {customResult.brochureData && (
                        <button onClick={() => { const w = window.open('','_blank'); if (w) { w.document.write(genBrochureHTML(customResult.brochureData!)); w.document.close(); } }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-white/10 text-white/60 hover:bg-white/15 transition-all">
                          <Printer size={13}/> طباعة / PDF
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </GlassCard>
          </motion.div>
        )}

        {/* ══════════════════════════════════════════════════════
            TAB 3 — مولد العروض التقديمية
        ══════════════════════════════════════════════════════ */}
        {activeTab === 'presentations' && (
          <motion.div key="presentations" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
            <GlassCard className="relative overflow-hidden p-8">
              <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-l from-violet-500 via-purple-500 to-violet-500" />
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
                  <Presentation size={26} className="text-violet-400" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-white">مولد العروض التقديمية</h2>
                  <p className="text-white/50 text-sm">إنشاء مخططات عروض تدريبية احترافية بالذكاء الاصطناعي</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                {presentationTemplates.map((tmpl, idx) => {
                  const id      = `ppt-${tmpl.id}`;
                  const isGen   = generatingId === id;
                  const isDone  = generatedItems.includes(id);
                  const content = generatedContent[id];
                  return (
                    <motion.div key={tmpl.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.09 }}
                      className={cn('p-6 rounded-3xl border transition-all group',
                        isDone ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-white/[0.03] border-white/10 hover:border-violet-500/30 hover:bg-white/[0.05]')}>
                      <div className="flex items-start gap-4">
                        <div className="text-4xl transition-transform group-hover:scale-110 duration-300">{tmpl.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="text-base font-black text-white">{tmpl.name}</h3>
                            {isDone && <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-[10px] font-black"><Check size={10}/>جاهز</span>}
                          </div>
                          <p className="text-xs text-white/40 mb-4">{tmpl.slides} شريحة تعليمية</p>
                          {content && (
                            <p className="text-xs text-white/55 mb-4 line-clamp-3 bg-white/5 rounded-xl p-3 border border-white/5">{content}</p>
                          )}
                          <div className="flex gap-2">
                            {isDone ? (
                              <>
                                <button onClick={() => previewText(content || '')}
                                  className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-white/10 text-white/70 hover:bg-white/15 transition-all">
                                  <Eye size={12}/> معاينة
                                </button>
                                <button onClick={() => downloadText(content || '', `${tmpl.name}.txt`)}
                                  className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-violet-500/20 text-violet-400 hover:bg-violet-500/30 transition-all">
                                  <Download size={12}/> تحميل
                                </button>
                              </>
                            ) : (
                              <button onClick={() => handleGenerate(id, tmpl.name, 'presentation')} disabled={!!generatingId}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-black bg-violet-500/20 text-violet-400 hover:bg-violet-500/30 disabled:opacity-40 transition-all">
                                {isGen ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                                {isGen ? 'جاري الإنشاء…' : 'إنشاء العرض'}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </GlassCard>

            {/* Custom presentation */}
            <GlassCard className="p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                  <Layout size={22} className="text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">إنشاء عرض مخصص</h3>
                  <p className="text-white/50 text-sm">حدد الموضوع وعدد الشرائح</p>
                </div>
              </div>
              <div className="flex gap-3 flex-wrap">
                <input value={customPresTitle} onChange={e => setCustomPresTitle(e.target.value)}
                  placeholder="موضوع العرض التقديمي…" dir="rtl"
                  className="flex-1 min-w-48 px-5 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 focus:outline-none focus:border-purple-500 text-sm" />
                <select value={customPresSlides} onChange={e => setCustomPresSlides(e.target.value)}
                  className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white text-sm font-bold focus:outline-none focus:border-purple-500 shrink-0">
                  {['10', '15', '20', '30'].map(n => <option key={n} value={n} className="bg-slate-900">{n} شريحة</option>)}
                </select>
                <button onClick={() => handleCustom('presentation')} disabled={!customPresTitle.trim() || customGenerating === 'presentation'}
                  className={cn(btnPrimary, 'bg-purple-500/20 border border-purple-500/30 text-purple-400 hover:bg-purple-500/30 disabled:opacity-40 shrink-0')}>
                  {customGenerating === 'presentation' ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  {customGenerating === 'presentation' ? 'يُنشئ…' : 'إنشاء'}
                </button>
              </div>
              <AnimatePresence>
                {customResult?.type === 'presentation' && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="mt-5 bg-purple-500/5 border border-purple-500/20 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-purple-400 font-black text-sm flex items-center gap-2"><Check size={14}/> تم إنشاء مخطط العرض</span>
                      <button onClick={() => downloadText(customResult.content, `${customPresTitle}.txt`)}
                        className="flex items-center gap-1 text-xs font-bold text-purple-400 hover:text-white transition-colors">
                        <Download size={13}/> تحميل
                      </button>
                    </div>
                    <div className="text-white/75 text-sm whitespace-pre-wrap leading-relaxed">{customResult.content}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </GlassCard>
          </motion.div>
        )}

        {/* ══════════════════════════════════════════════════════
            TAB 4 — مستودع المعرفة
        ══════════════════════════════════════════════════════ */}
        {activeTab === 'repository' && (
          <motion.div key="repository" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">

            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-48">
                <Search size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="البحث في المواد…" dir="rtl"
                  className="w-full pr-10 pl-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 focus:outline-none focus:border-indigo-500 text-sm" />
              </div>
              <select value={filterCategory} onChange={e => setFilterCategory(e.target.value as typeof filterCategory)}
                className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white text-sm font-bold focus:outline-none shrink-0">
                <option value="all" className="bg-slate-900">جميع الأقسام</option>
                {(Object.entries(pathwayLabels) as [PathwayKey, string][]).map(([k, v]) =>
                  <option key={k} value={k} className="bg-slate-900">{v}</option>
                )}
              </select>
              <button onClick={() => setShowUpload(s => !s)}
                className={cn(btnPrimary, 'border shrink-0',
                  showUpload ? 'bg-rose-500/20 border-rose-500/30 text-rose-400' : 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/30')}>
                {showUpload ? <X size={16}/> : <Plus size={16}/>}
                {showUpload ? 'إلغاء' : 'إضافة مادة'}
              </button>
            </div>

            {/* Upload form */}
            <AnimatePresence>
              {showUpload && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <GlassCard className="p-6 border-2 border-indigo-500/30">
                    <h3 className="text-white font-black flex items-center gap-2 mb-5">
                      <Upload size={17} className="text-indigo-400" /> إضافة مادة تعليمية جديدة
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-3">
                        <label className="text-xs font-bold text-white/40 mb-2 block">اسم الملف / المادة *</label>
                        <input value={newFile.name} onChange={e => setNewFile(p => ({ ...p, name: e.target.value }))}
                          onKeyDown={e => e.key === 'Enter' && addFile()}
                          placeholder="مثال: دليل نظافة اليدين 2025 — قسم التمريض" dir="rtl"
                          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 focus:outline-none focus:border-indigo-500 text-sm" />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-white/40 mb-2 block">القسم / التخصص</label>
                        <select value={newFile.category} onChange={e => setNewFile(p => ({ ...p, category: e.target.value as PathwayKey }))}
                          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500">
                          {(Object.entries(pathwayLabels) as [PathwayKey, string][]).map(([k, v]) =>
                            <option key={k} value={k} className="bg-slate-900">{v}</option>
                          )}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-white/40 mb-2 block">نوع المادة</label>
                        <select value={newFile.type} onChange={e => setNewFile(p => ({ ...p, type: e.target.value as KnowledgeFileType }))}
                          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500">
                          {(Object.entries(fileTypeConfig) as [KnowledgeFileType, { label: string; icon: string }][]).map(([k, v]) =>
                            <option key={k} value={k} className="bg-slate-900">{v.icon} {v.label}</option>
                          )}
                        </select>
                      </div>
                      <div className="flex items-end">
                        <button onClick={addFile} disabled={!newFile.name.trim()}
                          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-500 text-white font-black text-sm hover:bg-indigo-600 disabled:opacity-40 transition-all">
                          <Check size={16}/> حفظ المادة
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-white/20 mt-4">
                      ملاحظة: رفع الملفات الفعلي سيتاح قريباً — يتم الآن حفظ البيانات الوصفية محلياً
                    </p>
                  </GlassCard>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Category stats */}
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {([['all', 'الكل'], ...Object.entries(pathwayLabels)] as [string, string][]).map(([k, v]) => {
                const count = k === 'all' ? files.length : files.filter(f => f.category === k).length;
                return (
                  <button key={k} onClick={() => setFilterCategory(k as typeof filterCategory)}
                    className={cn('p-3 rounded-2xl border text-center transition-all',
                      filterCategory === k ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10')}>
                    <div className="text-2xl font-black">{count}</div>
                    <div className="text-[10px] font-bold mt-0.5 leading-tight">{v}</div>
                  </button>
                );
              })}
            </div>

            {/* Files table */}
            <GlassCard className="p-0 overflow-hidden">
              {filteredFiles.length === 0 ? (
                <div className="text-center py-20">
                  <FolderOpen size={48} className="text-white/15 mx-auto mb-4" />
                  <p className="text-white/40 font-bold text-lg">لا توجد مواد بعد</p>
                  <p className="text-white/20 text-sm mt-2">ابدأ بإضافة أول مادة تعليمية للمستودع</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.02]">
                      {['اسم المادة', 'القسم', 'النوع', 'تاريخ الإضافة', 'إجراءات'].map((h, i) => (
                        <th key={i} className={cn('py-4 px-6 text-xs font-bold text-white/40 uppercase tracking-wider',
                          i === 0 ? 'text-right' : 'text-center')}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredFiles.map((file, idx) => {
                      const ft = fileTypeConfig[file.type];
                      return (
                        <motion.tr key={file.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.04 }} className="hover:bg-white/[0.03] transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">{ft.icon}</span>
                              <span className="text-white font-bold text-sm">{file.name}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-center">
                            <span className="px-3 py-1 rounded-xl bg-white/5 text-xs font-bold text-white/60">
                              {pathwayLabels[file.category]}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-center">
                            <span className="px-3 py-1 rounded-xl bg-indigo-500/10 text-indigo-400 text-xs font-bold">
                              {ft.label}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-center text-white/40 text-sm">{file.uploadedAt}</td>
                          <td className="py-4 px-6">
                            <div className="flex items-center justify-center gap-2">
                              <button className="p-2 rounded-xl bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-all">
                                <Eye size={15}/>
                              </button>
                              <button onClick={() => saveFiles(files.filter(f => f.id !== file.id))}
                                className="p-2 rounded-xl bg-white/5 text-white/40 hover:text-rose-400 hover:bg-rose-500/10 transition-all">
                                <Trash2 size={15}/>
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </GlassCard>
          </motion.div>
        )}

      </AnimatePresence>

      {/* ── Brochure Modal ────────────────────── */}
      <AnimatePresence>
        {brochureModal && (
          <BrochureModal
            data={brochureModal.data}
            theme={brochureModal.theme}
            onClose={() => setBrochureModal(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
