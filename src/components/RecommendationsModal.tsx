'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2 } from 'lucide-react';

type Lang = 'ar' | 'en';
type Status = 'open' | 'inprogress' | 'done' | 'overdue';
interface RecRow { id: string; text: string; source: string; responsible: string; deadline: string; status: Status; completion: number; notes: string; }
interface RecData { dept: string; period: string; auditType: string; summary: string; actions: string; recommendations: RecRow[]; }
export interface RecommendationsTarget { id: string; nameAr: string; category: string; }
interface Props { template: RecommendationsTarget; onClose: () => void; }

const statusColors: Record<Status, string> = { open: '#94a3b8', inprogress: '#f59e0b', done: '#22c55e', overdue: '#ef4444' };
const statusLabelsAr: Record<Status, string> = { open: 'مفتوحة', inprogress: 'قيد التنفيذ', done: 'منجزة', overdue: 'متأخرة' };
const statusLabelsEn: Record<Status, string> = { open: 'Open', inprogress: 'In Progress', done: 'Done', overdue: 'Overdue' };

const T = {
  ar: { dir: 'rtl' as const, title: 'متابعة التوصيات الذكية', badge: 'مدعوم بالذكاء الاصطناعي',
    deptPh: 'القسم / الجهة…', periodPh: 'الفترة (مثال: 2025)', auditPh: 'نوع التدقيق / المصدر…',
    recText: 'نص التوصية', source: 'المصدر', responsible: 'المسؤول', deadline: 'الموعد النهائي',
    status: 'الحالة', completion: 'نسبة الإنجاز', notes: 'ملاحظات',
    addRow: '+ إضافة توصية',
    summaryLabel: 'تحليل حالة التوصيات', summaryPh: 'اكتب ملخصاً لحالة متابعة التوصيات…',
    actionsLabel: 'خطة المتابعة والتصعيد', actionsPh: 'ما الإجراءات لمتابعة التوصيات المتأخرة والمفتوحة؟',
    aiSuggest: 'اقتراح ذكي', analyzing: 'يحلل…', download: 'تحميل التقرير',
    autoSave: 'يُحفظ تلقائياً', aiError: 'تعذّر الاتصال بالذكاء الاصطناعي',
    org: 'Q-Insight للجودة الصحية', reportTitle: 'تقرير متابعة التوصيات',
  },
  en: { dir: 'ltr' as const, title: 'Smart Recommendations Tracker', badge: 'AI-Powered',
    deptPh: 'Department…', periodPh: 'Period (e.g. 2025)', auditPh: 'Audit type / Source…',
    recText: 'Recommendation', source: 'Source', responsible: 'Responsible', deadline: 'Deadline',
    status: 'Status', completion: 'Completion %', notes: 'Notes',
    addRow: '+ Add Recommendation',
    summaryLabel: 'Recommendations Status Analysis', summaryPh: 'Write a summary of recommendations tracking status…',
    actionsLabel: 'Follow-up & Escalation Plan', actionsPh: 'What actions address overdue and open recommendations?',
    aiSuggest: 'AI Suggest', analyzing: 'Analyzing…', download: 'Download Report',
    autoSave: 'Auto-saved', aiError: 'Could not connect to AI — try again',
    org: 'Q-Insight Healthcare Quality', reportTitle: 'Recommendations Tracking Report',
  },
};

const blankRow = (): RecRow => ({ id: Date.now().toString() + Math.random(), text: '', source: '', responsible: '', deadline: '', status: 'open', completion: 0, notes: '' });
const blank = (): RecData => ({ dept: '', period: '', auditType: '', summary: '', actions: '', recommendations: Array.from({ length: 5 }, blankRow) });

function buildProgressSVG(recs: RecRow[], lang: Lang): string {
  const valid = recs.filter(r => r.text);
  if (valid.length === 0) return '';
  const counts = { open: 0, inprogress: 0, done: 0, overdue: 0 };
  valid.forEach(r => counts[r.status]++);
  const W = 500, H = 120, cx = 100, cy = 60, r = 50;
  const total = valid.length || 1;
  let startAngle = -Math.PI / 2;
  const slices = Object.entries(counts).filter(([, v]) => v > 0).map(([key, val]) => {
    const angle = (val / total) * 2 * Math.PI;
    const x1 = cx + r * Math.cos(startAngle), y1 = cy + r * Math.sin(startAngle);
    startAngle += angle;
    const x2 = cx + r * Math.cos(startAngle), y2 = cy + r * Math.sin(startAngle);
    const large = angle > Math.PI ? 1 : 0;
    const path = `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${statusColors[key as Status]}" opacity="0.85"/>`;
    return { path, key: key as Status, val };
  });
  const legend = Object.entries(counts).map(([key, val], i) => {
    const label = lang === 'ar' ? statusLabelsAr[key as Status] : statusLabelsEn[key as Status];
    return `<rect x="${W / 2 + 10}" y="${10 + i * 22}" width="12" height="12" fill="${statusColors[key as Status]}" rx="3"/><text x="${W / 2 + 28}" y="${10 + i * 22 + 10}" font-size="10" fill="#475569">${label}: ${val}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="font-family:Arial,sans-serif;background:#f8fafc">
<rect x="0" y="0" width="${W}" height="${H}" fill="#f8fafc"/>
${slices.map(s => s.path).join('')}
<circle cx="${cx}" cy="${cy}" r="25" fill="white"/>
<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-size="14" font-weight="800" fill="#1e293b">${valid.length}</text>
<text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="8" fill="#94a3b8">${lang === 'ar' ? 'توصية' : 'recs'}</text>
${legend}
</svg>`;
}

export default function RecommendationsModal({ template, onClose }: Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `recs_${template.id}`;
  const [data, setData] = useState<RecData>(() => { try { const s = localStorage.getItem(LS_KEY); return s ? JSON.parse(s) : blank(); } catch { return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiField, setAiField] = useState<string | null>(null);
  const [aiError, setAiError] = useState('');
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const save = useCallback((d: RecData) => { localStorage.setItem(LS_KEY, JSON.stringify(d)); setSavedAt(new Date()); }, [LS_KEY]);
  useEffect(() => { const id = setTimeout(() => save(data), 800); return () => clearTimeout(id); }, [data, save]);

  const updRec = (id: string, field: keyof RecRow, val: string | number) =>
    setData(p => ({ ...p, recommendations: p.recommendations.map(r => r.id === id ? { ...r, [field]: val } : r) }));
  const addRec = () => setData(p => ({ ...p, recommendations: [...p.recommendations, blankRow()] }));
  const delRec = (id: string) => setData(p => ({ ...p, recommendations: p.recommendations.filter(r => r.id !== id) }));

  const valid = data.recommendations.filter(r => r.text);
  const doneCount = valid.filter(r => r.status === 'done').length;
  const overdueCount = valid.filter(r => r.status === 'overdue').length;
  const openCount = valid.filter(r => r.status === 'open').length;
  const avgCompletion = valid.length > 0 ? (valid.reduce((a, r) => a + r.completion, 0) / valid.length).toFixed(0) : 0;

  const askAI = async (field: 'summary' | 'actions') => {
    setAiLoading(true); setAiError(''); setAiField(field);
    const recStr = valid.map(r => `"${r.text.slice(0, 60)}" — ${lang === 'ar' ? statusLabelsAr[r.status] : statusLabelsEn[r.status]} (${r.completion}%)`).join(' | ');
    const instr = lang === 'ar'
      ? field === 'summary'
        ? `تقرير متابعة التوصيات لـ "${data.dept}" (${data.auditType}):\nالتوصيات: ${recStr}\nملخص: منجزة ${doneCount}، متأخرة ${overdueCount}، مفتوحة ${openCount}، متوسط الإنجاز ${avgCompletion}%\nاكتب تحليلاً مهنياً لحالة المتابعة مع إبراز التوصيات المتأخرة. 4-5 جمل.`
        : `بناءً على تقرير التوصيات لـ "${data.dept}": ${overdueCount} توصية متأخرة و${openCount} مفتوحة. اقترح 4-5 إجراءات متابعة وتصعيد محددة.`
      : field === 'summary'
        ? `Recommendations tracking for "${data.dept}" (${data.auditType}):\nRecs: ${recStr}\nSummary: ${doneCount} done, ${overdueCount} overdue, ${openCount} open, avg ${avgCompletion}%\nWrite a professional status analysis. 4-5 sentences.`
        : `Based on "${data.dept}" recommendations: ${overdueCount} overdue and ${openCount} open. Suggest 4-5 specific follow-up and escalation actions.`;
    try {
      const res = await fetch('/api/smart-template', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ templateType: 'Recommendations Tracking', fieldKey: field, fieldLabel: field, language: lang, formData: { dept: data.dept, period: data.period }, instruction: instr }) });
      const json = await res.json(); if (!res.ok) throw new Error();
      setData(p => ({ ...p, [field]: json.suggestion || '' }));
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiField(null);
  };

  const download = () => {
    save(data);
    const svg = buildProgressSVG(data.recommendations, lang);
    const rows = valid.map(r => {
      const color = statusColors[r.status];
      const statusLabel = lang === 'ar' ? statusLabelsAr[r.status] : statusLabelsEn[r.status];
      return `<tr style="background:${r.status === 'overdue' ? '#fef2f2' : 'white'}"><td style="padding:6px 10px;border:1px solid #e2e8f0;max-width:200px">${r.text}</td><td style="padding:6px 10px;border:1px solid #e2e8f0">${r.source}</td><td style="padding:6px 10px;border:1px solid #e2e8f0">${r.responsible}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center">${r.deadline}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center;font-weight:800;color:${color}">${statusLabel}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center"><div style="background:#e2e8f0;border-radius:4px;height:8px;width:100%;"><div style="background:${color};height:8px;border-radius:4px;width:${r.completion}%;"></div></div><span style="font-size:9px;font-weight:800;color:${color}">${r.completion}%</span></td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-size:10px">${r.notes}</td></tr>`;
    }).join('');
    const html = `<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4 landscape;margin:11mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:14px;color:#1e293b;font-size:11px}
.hdr{background:linear-gradient(135deg,#0f766e,#0d9488);color:#fff;padding:12px 18px;border-radius:8px;margin-bottom:12px;display:flex;justify-content:space-between}
h1{margin:0;font-size:15px;color:#fff}.org{font-size:9px;opacity:.8}
.stats{display:flex;gap:10px;margin-bottom:10px}
.stat-box{flex:1;padding:7px 10px;border-radius:8px;text-align:center;font-size:10px;font-weight:800}
th{background:#f1f5f9;padding:5px 8px;border:1px solid #cbd5e1;font-weight:800;font-size:9.5px}
.footer{margin-top:12px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.stat-box{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}: ${data.dept}</h1><div style="font-size:10px;opacity:.8">${data.auditType}</div></div><div style="font-size:9px;opacity:.8">${data.period}</div></div>
<div style="display:flex;gap:12px;margin-bottom:10px">
${svg ? `<div style="flex:0 0 auto">${svg}</div>` : ''}
<div style="flex:1"><div class="stats">
<div class="stat-box" style="background:#f0fdf4;color:#22c55e">${doneCount}<br>${lang === 'ar' ? 'منجزة' : 'Done'}</div>
<div class="stat-box" style="background:#fffbeb;color:#f59e0b">${valid.filter(r => r.status === 'inprogress').length}<br>${lang === 'ar' ? 'قيد التنفيذ' : 'In Progress'}</div>
<div class="stat-box" style="background:#fef2f2;color:#ef4444">${overdueCount}<br>${lang === 'ar' ? 'متأخرة' : 'Overdue'}</div>
<div class="stat-box" style="background:#f8fafc;color:#94a3b8">${openCount}<br>${lang === 'ar' ? 'مفتوحة' : 'Open'}</div>
</div></div>
</div>
<table style="width:100%;border-collapse:collapse;margin-bottom:10px"><thead><tr>
<th>${t.recText}</th><th>${t.source}</th><th>${t.responsible}</th><th>${t.deadline}</th><th>${t.status}</th><th>${t.completion}</th><th>${t.notes}</th>
</tr></thead><tbody>${rows}</tbody></table>
${data.summary ? `<div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:9px;font-size:10.5px;margin-bottom:8px"><strong>${t.summaryLabel}:</strong><br>${data.summary}</div>` : ''}
${data.actions ? `<div style="background:#fff7ed;border:2px solid #fed7aa;border-radius:8px;padding:9px;font-size:10.5px"><strong>⚡ ${t.actionsLabel}:</strong><br>${data.actions}</div>` : ''}
<div class="footer">${t.org} — ${t.reportTitle}</div>
<script>window.onload=function(){setTimeout(function(){window.print();},400);}</script></body></html>`;
    const win = window.open('', '_blank'); if (win) { win.document.write(html); win.document.close(); }
  };

  const chartSVG = buildProgressSVG(data.recommendations, lang);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/40 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }} transition={{ type: 'spring', damping: 28, stiffness: 320 }}
        dir={t.dir} className="relative w-full max-w-6xl max-h-[93vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex-none p-5 bg-gradient-to-r from-teal-700 to-emerald-700 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold opacity-70 mb-1">{t.badge}</div>
              <h2 className="text-xl font-black">{t.title}</h2>
              <p className="text-sm opacity-70 mt-0.5">{template.nameAr}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setLang(l => l === 'ar' ? 'en' : 'ar')} className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors"><Languages size={16} /></button>
              <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors"><X size={18} /></button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3">
            <input value={data.dept} onChange={e => setData(p => ({ ...p, dept: e.target.value }))} placeholder={t.deptPh} dir={t.dir} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
            <input value={data.period} onChange={e => setData(p => ({ ...p, period: e.target.value }))} placeholder={t.periodPh} dir={t.dir} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
            <input value={data.auditType} onChange={e => setData(p => ({ ...p, auditType: e.target.value }))} placeholder={t.auditPh} dir={t.dir} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
          </div>
          {valid.length > 0 && (
            <div className="flex gap-3 mt-2 text-xs font-black">
              <span className="px-3 py-1 rounded-lg bg-white/15">✅ {doneCount}</span>
              <span className="px-3 py-1 rounded-lg bg-white/15">⚠️ {valid.filter(r => r.status === 'inprogress').length}</span>
              <span className="px-3 py-1 rounded-lg bg-white/15">❌ {overdueCount}</span>
              <span className="px-3 py-1 rounded-lg bg-white/15">⬜ {openCount}</span>
              <span className="px-3 py-1 rounded-lg bg-white/15">📊 {avgCompletion}%</span>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {aiError && <div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12} />{aiError}</div>}
          {chartSVG && <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"><div dangerouslySetInnerHTML={{ __html: chartSVG }} /></div>}

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="grid grid-cols-[2.5fr_1fr_1fr_1fr_1fr_1fr_auto] gap-0 bg-slate-50 border-b border-slate-100 text-xs font-black text-slate-500 px-2 py-2">
              <span>{t.recText}</span><span>{t.source}</span><span>{t.responsible}</span><span>{t.deadline}</span><span>{t.status}</span><span className="text-center">{t.completion}</span><span />
            </div>
            <div className="divide-y divide-slate-50">
              {data.recommendations.map(r => (
                <div key={r.id} className={`grid grid-cols-[2.5fr_1fr_1fr_1fr_1fr_1fr_auto] gap-1 items-center px-2 py-2 ${r.status === 'overdue' ? 'bg-red-50/40' : ''}`}>
                  <input value={r.text} onChange={e => updRec(r.id, 'text', e.target.value)} placeholder={t.recText} className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:border-teal-400" />
                  <input value={r.source} onChange={e => updRec(r.id, 'source', e.target.value)} placeholder={t.source} className="text-xs px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" />
                  <input value={r.responsible} onChange={e => updRec(r.id, 'responsible', e.target.value)} placeholder={t.responsible} className="text-xs px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" />
                  <input type="date" value={r.deadline} onChange={e => updRec(r.id, 'deadline', e.target.value)} className="text-xs px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" />
                  <select value={r.status} onChange={e => updRec(r.id, 'status', e.target.value as Status)} className="text-xs px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" style={{ color: statusColors[r.status] }}>
                    {Object.entries(lang === 'ar' ? statusLabelsAr : statusLabelsEn).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  <div className="flex flex-col gap-0.5">
                    <input type="range" min="0" max="100" value={r.completion} onChange={e => updRec(r.id, 'completion', parseInt(e.target.value))} className="w-full" />
                    <span className="text-center text-xs font-black" style={{ color: statusColors[r.status] }}>{r.completion}%</span>
                  </div>
                  {data.recommendations.length > 1 && <button type="button" onClick={() => delRec(r.id)} className="p-1 text-red-300 hover:text-red-500"><Trash2 size={11} /></button>}
                </div>
              ))}
            </div>
            <div className="px-3 py-2 border-t border-slate-100">
              <button type="button" onClick={addRec} className="text-xs font-black text-teal-600 hover:text-teal-800 transition-colors">{t.addRow}</button>
            </div>
          </div>

          {(['summary', 'actions'] as const).map(f => (
            <div key={f} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-black text-slate-700">{f === 'summary' ? t.summaryLabel : t.actionsLabel}</label>
                <button type="button" onClick={() => askAI(f)} disabled={aiLoading || valid.length === 0}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors disabled:opacity-50 bg-teal-50 border-teal-200 text-teal-600 hover:bg-teal-100">
                  {aiLoading && aiField === f ? <><Loader2 size={10} className="animate-spin" />{t.analyzing}</> : <><Sparkles size={10} />{t.aiSuggest}</>}
                </button>
              </div>
              <textarea value={data[f]} onChange={e => setData(p => ({ ...p, [f]: e.target.value }))} dir={t.dir} rows={3}
                placeholder={f === 'summary' ? t.summaryPh : t.actionsPh}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 transition-all" />
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt ? `${t.autoSave} ${savedAt.toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}` : t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15} />{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
