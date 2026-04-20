'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, ChevronDown, ChevronUp } from 'lucide-react';

type Lang = 'ar' | 'en';
type CompStatus = 'compliant' | 'partial' | 'non_compliant' | 'na';

interface CheckItem { id: string; text: string; status: CompStatus; notes: string; }
interface CheckCategory { id: string; title: string; items: CheckItem[]; }
interface SafetyData { dept: string; date: string; auditor: string; categories: CheckCategory[]; summary: string; corrective: string; }

export interface PatientSafetyTarget { id: string; nameAr: string; category: string; }
interface Props { template: PatientSafetyTarget; onClose: () => void; }

const statusColors: Record<CompStatus, string> = { compliant: '#22c55e', partial: '#f59e0b', non_compliant: '#ef4444', na: '#94a3b8' };
const statusLabelsAr: Record<CompStatus, string> = { compliant: 'ملتزم', partial: 'جزئي', non_compliant: 'غير ملتزم', na: 'لا ينطبق' };
const statusLabelsEn: Record<CompStatus, string> = { compliant: 'Compliant', partial: 'Partial', non_compliant: 'Non-Compliant', na: 'N/A' };

const T = {
  ar: { dir: 'rtl' as const, title: 'قائمة تحقق سلامة المرضى الذكية', badge: 'مدعوم بالذكاء الاصطناعي',
    deptPh: 'القسم / الوحدة…', datePh: 'تاريخ التدقيق', auditorPh: 'اسم المدقق…',
    summaryLabel: 'ملخص نتائج التدقيق', summaryPh: 'اكتب ملخص نتائج قائمة التحقق…',
    correctiveLabel: 'الإجراءات التصحيحية', correctivePh: 'ما الإجراءات التصحيحية للبنود غير الملتزمة؟…',
    aiSuggest: 'اقتراح ذكي', analyzing: 'يحلل…', download: 'تحميل التقرير',
    autoSave: 'يُحفظ تلقائياً', aiError: 'تعذّر الاتصال بالذكاء الاصطناعي',
    org: 'Q-Insight للجودة الصحية', reportTitle: 'تقرير قائمة تحقق سلامة المرضى',
    compliance: 'نسبة الامتثال', addNote: 'ملاحظة…',
  },
  en: { dir: 'ltr' as const, title: 'Smart Patient Safety Checklist', badge: 'AI-Powered',
    deptPh: 'Department / Unit…', datePh: 'Audit date', auditorPh: 'Auditor name…',
    summaryLabel: 'Audit Findings Summary', summaryPh: 'Write a summary of the checklist findings…',
    correctiveLabel: 'Corrective Actions', correctivePh: 'What corrective actions for non-compliant items?…',
    aiSuggest: 'AI Suggest', analyzing: 'Analyzing…', download: 'Download Report',
    autoSave: 'Auto-saved', aiError: 'Could not connect to AI — try again',
    org: 'Q-Insight Healthcare Quality', reportTitle: 'Patient Safety Checklist Report',
    compliance: 'Compliance Rate', addNote: 'Note…',
  },
};

const defaultCategories = (lang: Lang): CheckCategory[] => {
  const cats = lang === 'ar' ? [
    { title: 'صحة اليدين والنظافة', items: ['الالتزام ببروتوكول غسل اليدين', 'توفر مستلزمات النظافة في كل غرفة', 'تدريب الكوادر على نظافة اليدين', 'الرقابة على الامتثال'] },
    { title: 'الوقاية من العدوى', items: ['ارتداء معدات الوقاية الشخصية (PPE)', 'التخلص الآمن من النفايات الطبية', 'عزل المرضى المعديين', 'تعقيم الأدوات والمعدات'] },
    { title: 'سلامة الدواء', items: ['التحقق من هوية المريض قبل الإعطاء', 'التحقق من اسم الدواء والجرعة', 'توثيق الأدوية الإلكتروني', 'إدارة الأدوية عالية الخطورة'] },
    { title: 'الوقاية من السقوط', items: ['تقييم خطر السقوط عند الدخول', 'تطبيق بروتوكول منع السقوط', 'إشارات تحذيرية للمرضى المعرضين للخطر', 'مساعدة المرضى عند التنقل'] },
    { title: 'سلامة الإجراءات', items: ['التحقق من هوية المريض قبل الإجراء', 'تطبيق بروتوكول Time-Out', 'التحقق من الموضع الصحيح', 'التوثيق الكامل للإجراء'] },
  ] : [
    { title: 'Hand Hygiene', items: ['Compliance with hand washing protocol', 'Hygiene supplies available in each room', 'Staff training on hand hygiene', 'Compliance monitoring'] },
    { title: 'Infection Prevention', items: ['Wearing PPE correctly', 'Safe disposal of medical waste', 'Isolation of infectious patients', 'Equipment sterilization'] },
    { title: 'Medication Safety', items: ['Patient identity verification before administration', 'Verify medication name and dose', 'Electronic medication documentation', 'High-alert medication management'] },
    { title: 'Fall Prevention', items: ['Fall risk assessment on admission', 'Fall prevention protocol applied', 'Warning signs for at-risk patients', 'Assist patients with mobility'] },
    { title: 'Procedure Safety', items: ['Patient identity verification before procedure', 'Time-Out protocol applied', 'Correct site verification', 'Complete procedure documentation'] },
  ];
  return cats.map((cat, ci) => ({
    id: `cat_${ci}`,
    title: cat.title,
    items: cat.items.map((text, ii) => ({ id: `item_${ci}_${ii}`, text, status: 'compliant' as CompStatus, notes: '' })),
  }));
};

const blank = (lang: Lang): SafetyData => ({
  dept: '', date: '', auditor: '', categories: defaultCategories(lang), summary: '', corrective: '',
});

function calcStats(data: SafetyData) {
  const all = data.categories.flatMap(c => c.items);
  const applicable = all.filter(i => i.status !== 'na');
  const compliant = all.filter(i => i.status === 'compliant').length;
  const partial = all.filter(i => i.status === 'partial').length;
  const nonCompliant = all.filter(i => i.status === 'non_compliant').length;
  const pct = applicable.length > 0 ? Math.round(((compliant + partial * 0.5) / applicable.length) * 100) : 0;
  return { total: all.length, compliant, partial, nonCompliant, na: all.filter(i => i.status === 'na').length, pct };
}

function buildGaugeSVG(pct: number): string {
  const W = 220, H = 130, cx = 110, cy = 120, r = 90;
  const angle = (pct / 100) * Math.PI;
  const x = cx - r * Math.cos(angle), y = cy - r * Math.sin(angle);
  const color = pct >= 80 ? '#22c55e' : pct >= 60 ? '#f59e0b' : '#ef4444';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="font-family:Arial,sans-serif">
<path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="#e2e8f0" stroke-width="16" stroke-linecap="round"/>
<path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${color}" stroke-width="16" stroke-linecap="round"/>
<text x="${cx}" y="${cy - 18}" text-anchor="middle" font-size="28" font-weight="900" fill="${color}">${pct}%</text>
<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="10" fill="#94a3b8">Compliance</text>
</svg>`;
}

export default function PatientSafetyModal({ template, onClose }: Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `safety_${template.id}`;
  const [data, setData] = useState<SafetyData>(() => { try { const s = localStorage.getItem(LS_KEY); return s ? JSON.parse(s) : blank(lang); } catch { return blank(lang); } });
  const [expanded, setExpanded] = useState<string | null>(data.categories[0]?.id ?? null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiField, setAiField] = useState<string | null>(null);
  const [aiError, setAiError] = useState('');
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const save = useCallback((d: SafetyData) => { localStorage.setItem(LS_KEY, JSON.stringify(d)); setSavedAt(new Date()); }, [LS_KEY]);
  useEffect(() => { const id = setTimeout(() => save(data), 800); return () => clearTimeout(id); }, [data, save]);

  useEffect(() => {
    const fresh = defaultCategories(lang);
    setData(p => ({
      ...p,
      categories: fresh.map((freshCat, ci) => {
        const existing = p.categories[ci];
        if (!existing) return freshCat;
        return {
          ...freshCat,
          items: freshCat.items.map((freshItem, ii) => {
            const existingItem = existing.items[ii];
            return existingItem
              ? { ...freshItem, status: existingItem.status, notes: existingItem.notes }
              : freshItem;
          }),
        };
      }),
    }));
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const setItemStatus = (catId: string, itemId: string, status: CompStatus) =>
    setData(p => ({ ...p, categories: p.categories.map(c => c.id === catId ? { ...c, items: c.items.map(i => i.id === itemId ? { ...i, status } : i) } : c) }));
  const setItemNote = (catId: string, itemId: string, notes: string) =>
    setData(p => ({ ...p, categories: p.categories.map(c => c.id === catId ? { ...c, items: c.items.map(i => i.id === itemId ? { ...i, notes } : i) } : c) }));

  const stats = calcStats(data);

  const askAI = async (field: 'summary' | 'corrective') => {
    setAiLoading(true); setAiError(''); setAiField(field);
    const nonItems = data.categories.flatMap(c => c.items.filter(i => i.status === 'non_compliant').map(i => i.text)).join(' | ');
    const partialItems = data.categories.flatMap(c => c.items.filter(i => i.status === 'partial').map(i => i.text)).join(' | ');
    const instr = lang === 'ar'
      ? field === 'summary'
        ? `قائمة تحقق سلامة المرضى لـ "${data.dept}" بتاريخ ${data.date}\nنسبة الامتثال: ${stats.pct}%، ملتزم: ${stats.compliant}، جزئي: ${stats.partial}، غير ملتزم: ${stats.nonCompliant}\nالبنود غير الملتزمة: ${nonItems || 'لا يوجد'}\naكتب ملخص تحليلي احترافي. 4-5 جمل مباشرة.`
        : `بناءً على نتائج قائمة التحقق لـ "${data.dept}":\nغير ملتزم: ${nonItems}\nجزئي: ${partialItems}\naقترح 4-5 إجراءات تصحيحية محددة وعملية بأولويات.`
      : field === 'summary'
        ? `Patient safety checklist for "${data.dept}" on ${data.date}\nCompliance: ${stats.pct}%, Compliant: ${stats.compliant}, Partial: ${stats.partial}, Non-compliant: ${stats.nonCompliant}\nNon-compliant items: ${nonItems || 'None'}\nWrite a professional summary. 4-5 direct sentences.`
        : `Based on checklist results for "${data.dept}":\nNon-compliant: ${nonItems}\nPartial: ${partialItems}\nSuggest 4-5 specific corrective actions with priorities.`;
    try {
      const res = await fetch('/api/smart-template', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ templateType: 'Patient Safety Checklist', fieldKey: field, fieldLabel: field, language: lang, formData: { dept: data.dept, date: data.date }, instruction: instr }) });
      const json = await res.json(); if (!res.ok) throw new Error();
      setData(p => ({ ...p, [field]: json.suggestion || '' }));
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiField(null);
  };

  const download = () => {
    save(data);
    const gauge = buildGaugeSVG(stats.pct);
    const catRows = data.categories.map(cat => {
      const catItems = cat.items.map(item => {
        const color = statusColors[item.status];
        const label = lang === 'ar' ? statusLabelsAr[item.status] : statusLabelsEn[item.status];
        return `<tr style="${item.status === 'non_compliant' ? 'background:#fef2f2' : ''}"><td style="padding:5px 8px;border:1px solid #e2e8f0">${item.text}</td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:center;font-weight:800;color:${color}">${label}</td><td style="padding:5px 8px;border:1px solid #e2e8f0;font-size:10px;color:#64748b">${item.notes}</td></tr>`;
      }).join('');
      return `<tr><td colspan="3" style="padding:6px 8px;background:#f1f5f9;font-weight:900;font-size:11px;border:1px solid #e2e8f0">${cat.title}</td></tr>${catItems}`;
    }).join('');
    const html = `<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4;margin:13mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:14px;color:#1e293b;font-size:11px}
.hdr{background:linear-gradient(135deg,#0f766e,#0284c7);color:#fff;padding:12px 18px;border-radius:8px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center}
h1{margin:0;font-size:15px}.org{font-size:9px;opacity:.8}
.stats{display:flex;gap:10px;margin-bottom:10px}
.stat-box{flex:1;padding:7px 10px;border-radius:8px;text-align:center;font-size:10px;font-weight:800}
th{background:#f1f5f9;padding:5px 8px;border:1px solid #cbd5e1;font-weight:800;font-size:9.5px}
.section-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px;margin-bottom:8px;font-size:10.5px}
.footer{margin-top:12px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.stat-box{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr">
  <div><div class="org">${t.org}</div><h1>${t.reportTitle}: ${data.dept}</h1><div style="font-size:10px;opacity:.8">${data.auditor} | ${data.date}</div></div>
  <div>${gauge}</div>
</div>
<div class="stats">
  <div class="stat-box" style="background:#f0fdf4;color:#22c55e">${stats.compliant}<br>${lang === 'ar' ? 'ملتزم' : 'Compliant'}</div>
  <div class="stat-box" style="background:#fffbeb;color:#f59e0b">${stats.partial}<br>${lang === 'ar' ? 'جزئي' : 'Partial'}</div>
  <div class="stat-box" style="background:#fef2f2;color:#ef4444">${stats.nonCompliant}<br>${lang === 'ar' ? 'غير ملتزم' : 'Non-Compliant'}</div>
  <div class="stat-box" style="background:#f8fafc;color:#94a3b8">${stats.na}<br>${lang === 'ar' ? 'لا ينطبق' : 'N/A'}</div>
  <div class="stat-box" style="background:#eff6ff;color:#3b82f6">${stats.pct}%<br>${t.compliance}</div>
</div>
<table style="width:100%;border-collapse:collapse;margin-bottom:10px"><thead><tr>
<th style="width:60%">${lang === 'ar' ? 'البند' : 'Item'}</th><th>${lang === 'ar' ? 'الحالة' : 'Status'}</th><th>${lang === 'ar' ? 'ملاحظات' : 'Notes'}</th>
</tr></thead><tbody>${catRows}</tbody></table>
${data.summary ? `<div class="section-box"><strong>${t.summaryLabel}:</strong><br>${data.summary}</div>` : ''}
${data.corrective ? `<div class="section-box" style="border-right:4px solid #ef4444"><strong>⚡ ${t.correctiveLabel}:</strong><br>${data.corrective}</div>` : ''}
<div class="footer">${t.org} — ${t.reportTitle}</div>
<script>window.onload=function(){setTimeout(function(){window.print();},400);}</script></body></html>`;
    const win = window.open('', '_blank'); if (win) { win.document.write(html); win.document.close(); }
  };

  const gaugeSVG = buildGaugeSVG(stats.pct);
  const gaugeColor = stats.pct >= 80 ? 'text-emerald-600' : stats.pct >= 60 ? 'text-amber-500' : 'text-red-500';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/40 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }} transition={{ type: 'spring', damping: 28, stiffness: 320 }}
        dir={t.dir} className="relative w-full max-w-5xl max-h-[93vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex-none p-5 bg-gradient-to-r from-teal-700 to-cyan-700 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold opacity-70 mb-1">{t.badge}</div>
              <h2 className="text-xl font-black">{t.title}</h2>
              <p className="text-sm opacity-70 mt-0.5">{template.nameAr}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setLang(l => l === 'ar' ? 'en' : 'ar')} className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors"><span className="text-xs font-black">EN/ع</span></button>
              <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors"><X size={18} /></button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3">
            <input value={data.dept} onChange={e => setData(p => ({ ...p, dept: e.target.value }))} placeholder={t.deptPh} dir={t.dir} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
            <input type="date" value={data.date} onChange={e => setData(p => ({ ...p, date: e.target.value }))} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white text-sm font-bold focus:outline-none" />
            <input value={data.auditor} onChange={e => setData(p => ({ ...p, auditor: e.target.value }))} placeholder={t.auditorPh} dir={t.dir} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Gauge sidebar */}
          <div className="flex-none w-40 bg-slate-50 border-l border-slate-100 flex flex-col items-center justify-start pt-4 px-2 gap-3">
            <div dangerouslySetInnerHTML={{ __html: gaugeSVG }} className="w-full" />
            <div className={`text-2xl font-black ${gaugeColor}`}>{stats.pct}%</div>
            <div className="w-full space-y-1.5 text-xs">
              {(['compliant', 'partial', 'non_compliant', 'na'] as CompStatus[]).map(s => (
                <div key={s} className="flex items-center justify-between px-2">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: statusColors[s] }} /><span className="text-slate-500">{lang === 'ar' ? statusLabelsAr[s] : statusLabelsEn[s]}</span></span>
                  <span className="font-black text-slate-700">{s === 'compliant' ? stats.compliant : s === 'partial' ? stats.partial : s === 'non_compliant' ? stats.nonCompliant : stats.na}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Checklist */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {aiError && <div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12} />{aiError}</div>}

            {data.categories.map(cat => (
              <div key={cat.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <button type="button" onClick={() => setExpanded(expanded === cat.id ? null : cat.id)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors">
                  <span className="text-sm font-black text-slate-700">{cat.title}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-emerald-600">{cat.items.filter(i => i.status === 'compliant').length}/{cat.items.length}</span>
                    {expanded === cat.id ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
                  </div>
                </button>
                {expanded === cat.id && (
                  <div className="divide-y divide-slate-50">
                    {cat.items.map(item => (
                      <div key={item.id} className={`px-4 py-2.5 flex items-start gap-3 ${item.status === 'non_compliant' ? 'bg-red-50/40' : ''}`}>
                        <div className="flex-1 text-sm text-slate-700 pt-0.5">{item.text}</div>
                        <div className="flex gap-1 shrink-0">
                          {(['compliant', 'partial', 'non_compliant', 'na'] as CompStatus[]).map(s => (
                            <button key={s} type="button" onClick={() => setItemStatus(cat.id, item.id, s)}
                              title={lang === 'ar' ? statusLabelsAr[s] : statusLabelsEn[s]}
                              className={`w-7 h-7 rounded-lg text-xs font-black transition-all border ${item.status === s ? 'text-white scale-105 shadow-sm' : 'bg-white text-slate-300 border-slate-200 hover:border-slate-300'}`}
                              style={item.status === s ? { background: statusColors[s], borderColor: statusColors[s] } : {}}>
                              {s === 'compliant' ? '✓' : s === 'partial' ? '~' : s === 'non_compliant' ? '✗' : 'N'}
                            </button>
                          ))}
                        </div>
                        <input value={item.notes} onChange={e => setItemNote(cat.id, item.id, e.target.value)} placeholder={t.addNote} className="w-32 text-xs px-2 py-1 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-teal-400 shrink-0" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Summary + Corrective */}
            {(['summary', 'corrective'] as const).map(f => (
              <div key={f} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-black text-slate-700">{f === 'summary' ? t.summaryLabel : t.correctiveLabel}</label>
                  <button type="button" onClick={() => askAI(f)} disabled={aiLoading}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors disabled:opacity-50 bg-teal-50 border-teal-200 text-teal-600 hover:bg-teal-100">
                    {aiLoading && aiField === f ? <><Loader2 size={10} className="animate-spin" />{t.analyzing}</> : <><Sparkles size={10} />{t.aiSuggest}</>}
                  </button>
                </div>
                <textarea value={data[f]} onChange={e => setData(p => ({ ...p, [f]: e.target.value }))} dir={t.dir} rows={3}
                  placeholder={f === 'summary' ? t.summaryPh : t.correctivePh}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 transition-all" />
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt ? `${t.autoSave} ${savedAt.toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}` : t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-cyan-700 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15} />{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
