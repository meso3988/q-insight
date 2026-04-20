'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2 } from 'lucide-react';

type Lang = 'ar' | 'en';
interface KPIRow { id: string; name: string; target: number; actual: number; unit: string; notes: string; }
interface KPIData { dept: string; period: string; summary: string; actions: string; kpis: KPIRow[]; }
export interface KPITrackingTarget { id: string; nameAr: string; category: string; }
interface Props { template: KPITrackingTarget; onClose: () => void; }

const T = {
  ar:{ dir:'rtl' as const, title:'متابعة مؤشرات الأداء الذكية', badge:'مدعوم بالذكاء الاصطناعي',
       deptPh:'اسم القسم / الإدارة…', periodPh:'الفترة (مثال: الربع الأول 2025)',
       kpiName:'اسم المؤشر', target:'المستهدف', actual:'الفعلي', unit:'الوحدة', notes:'ملاحظات',
       achieve:'الإنجاز', addRow:'+ إضافة مؤشر',
       summaryLabel:'تحليل الأداء العام', summaryPh:'اكتب ملخص تحليلي لأداء المؤشرات…',
       actionsLabel:'خطة التحسين المقترحة', actionsPh:'ما الإجراءات لمعالجة المؤشرات المتراجعة؟',
       aiSuggest:'اقتراح ذكي', analyzing:'يحلل…', download:'تحميل التقرير',
       autoSave:'يُحفظ تلقائياً', aiError:'تعذّر الاتصال بالذكاء الاصطناعي',
       org:'Q-Insight للجودة الصحية', reportTitle:'تقرير متابعة مؤشرات الأداء',
       statusMet:'✅ تحقق', statusPartial:'⚠️ جزئي', statusMiss:'❌ لم يتحقق' },
  en:{ dir:'ltr' as const, title:'Smart KPI Tracking', badge:'AI-Powered',
       deptPh:'Department name…', periodPh:'Period (e.g. Q1 2025)',
       kpiName:'KPI Name', target:'Target', actual:'Actual', unit:'Unit', notes:'Notes',
       achieve:'Achievement', addRow:'+ Add KPI',
       summaryLabel:'Overall Performance Analysis', summaryPh:'Write an analytical summary of KPI performance…',
       actionsLabel:'Improvement Action Plan', actionsPh:'What actions address underperforming indicators?',
       aiSuggest:'AI Suggest', analyzing:'Analyzing…', download:'Download Report',
       autoSave:'Auto-saved', aiError:'Could not connect to AI — try again',
       org:'Q-Insight Healthcare Quality', reportTitle:'KPI Performance Tracking Report',
       statusMet:'✅ Met', statusPartial:'⚠️ Partial', statusMiss:'❌ Missed' },
};

const blankRow = (): KPIRow => ({ id: Date.now().toString(), name: '', target: 0, actual: 0, unit: '%', notes: '' });
const blank = (): KPIData => ({ dept: '', period: '', summary: '', actions: '', kpis: Array.from({length: 5}, blankRow) });

function getStatus(target: number, actual: number, t: typeof T['ar']) {
  if (target <= 0) return '';
  const pct = (actual / target) * 100;
  if (pct >= 100) return t.statusMet;
  if (pct >= 80) return t.statusPartial;
  return t.statusMiss;
}

function getColor(target: number, actual: number) {
  if (target <= 0) return '#94a3b8';
  const pct = (actual / target) * 100;
  if (pct >= 100) return '#22c55e';
  if (pct >= 80) return '#f59e0b';
  return '#ef4444';
}

function buildBarSVG(kpis: KPIRow[]): string {
  const valid = kpis.filter(k => k.name && k.target > 0);
  if (valid.length === 0) return '';
  const W = 700, H = 200, padL = 160, padR = 20, padT = 20, padB = 40;
  const barH = Math.min(22, (H - padT - padB) / valid.length - 4);
  const cW = W - padL - padR;
  const maxVal = Math.max(...valid.flatMap(k => [k.target, k.actual])) * 1.1 || 1;
  const rows = valid.map((k, i) => {
    const y = padT + i * (barH + 6);
    const targetW = (k.target / maxVal) * cW;
    const actualW = (k.actual / maxVal) * cW;
    const color = getColor(k.target, k.actual);
    const pct = k.target > 0 ? ((k.actual / k.target) * 100).toFixed(0) : '0';
    return `<text x="${padL - 6}" y="${y + barH / 2}" text-anchor="end" dominant-baseline="middle" font-size="10" fill="#475569">${k.name.slice(0, 18)}</text>
<rect x="${padL}" y="${y}" width="${targetW.toFixed(1)}" height="${barH}" fill="#e2e8f0" rx="4"/>
<rect x="${padL}" y="${y}" width="${actualW.toFixed(1)}" height="${barH}" fill="${color}" rx="4" opacity="0.85"/>
<text x="${padL + actualW + 4}" y="${y + barH / 2}" dominant-baseline="middle" font-size="9" font-weight="800" fill="${color}">${pct}%</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="font-family:Arial,sans-serif;background:#f8fafc">
<rect x="0" y="0" width="${W}" height="${H}" fill="#f8fafc"/>
${rows}
<text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-size="9" fill="#94a3b8">■ الفعلي (ملون) / المستهدف (رمادي)</text>
</svg>`;
}

export default function KPITrackingModal({ template, onClose }: Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `kpi_${template.id}`;
  const [data, setData] = useState<KPIData>(() => { try { const s = localStorage.getItem(LS_KEY); return s ? JSON.parse(s) : blank(); } catch { return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiField, setAiField] = useState<string | null>(null);
  const [aiError, setAiError] = useState('');
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const save = useCallback((d: KPIData) => { localStorage.setItem(LS_KEY, JSON.stringify(d)); setSavedAt(new Date()); }, [LS_KEY]);
  useEffect(() => { const id = setTimeout(() => save(data), 800); return () => clearTimeout(id); }, [data, save]);

  const updKPI = (id: string, field: keyof KPIRow, val: string | number) =>
    setData(p => ({ ...p, kpis: p.kpis.map(k => k.id === id ? { ...k, [field]: val } : k) }));
  const addKPI = () => setData(p => ({ ...p, kpis: [...p.kpis, blankRow()] }));
  const delKPI = (id: string) => setData(p => ({ ...p, kpis: p.kpis.filter(k => k.id !== id) }));

  const validKPIs = data.kpis.filter(k => k.name && k.target > 0);
  const metCount = validKPIs.filter(k => k.actual >= k.target).length;
  const partialCount = validKPIs.filter(k => k.actual >= k.target * 0.8 && k.actual < k.target).length;
  const missCount = validKPIs.filter(k => k.actual < k.target * 0.8).length;

  const askAI = async (field: 'summary' | 'actions') => {
    setAiLoading(true); setAiError(''); setAiField(field);
    const kpiStr = validKPIs.map(k => `${k.name}: هدف ${k.target}${k.unit} فعلي ${k.actual}${k.unit} (${((k.actual / k.target) * 100).toFixed(0)}%)`).join(' | ');
    const instr = lang === 'ar'
      ? field === 'summary'
        ? `تقرير مؤشرات الأداء لـ "${data.dept}" - الفترة: ${data.period}\nالمؤشرات: ${kpiStr}\nملخص: تحقق ${metCount}، جزئي ${partialCount}، لم يتحقق ${missCount}\nاكتب تحليلاً مهنياً شاملاً لأداء المؤشرات مع إبراز الإنجازات والتحديات. 4-5 جمل مباشرة.`
        : `بناءً على مؤشرات "${data.dept}": ${kpiStr}\n${missCount} مؤشر لم يتحقق و${partialCount} جزئي. اقترح 4-5 إجراءات تحسين محددة وعملية. جمل مباشرة.`
      : field === 'summary'
        ? `KPI report for "${data.dept}" - Period: ${data.period}\nKPIs: ${kpiStr}\nSummary: ${metCount} met, ${partialCount} partial, ${missCount} missed\nWrite a professional performance analysis. 4-5 direct sentences.`
        : `Based on "${data.dept}" KPIs: ${kpiStr}\n${missCount} missed and ${partialCount} partial. Suggest 4-5 specific improvement actions. Direct sentences.`;
    try {
      const res = await fetch('/api/smart-template', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ templateType: 'KPI Tracking', fieldKey: field, fieldLabel: field, language: lang, formData: { dept: data.dept, period: data.period }, instruction: instr }) });
      const json = await res.json(); if (!res.ok) throw new Error();
      setData(p => ({ ...p, [field]: json.suggestion || '' }));
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiField(null);
  };

  const download = () => {
    save(data);
    const svg = buildBarSVG(data.kpis);
    const rows = validKPIs.map(k => {
      const pct = k.target > 0 ? ((k.actual / k.target) * 100).toFixed(0) : '0';
      const color = getColor(k.target, k.actual);
      return `<tr><td style="padding:6px 10px;border:1px solid #e2e8f0">${k.name}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center">${k.target} ${k.unit}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center;font-weight:800;color:${color}">${k.actual} ${k.unit}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center;font-weight:800;color:${color}">${pct}%</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center">${getStatus(k.target, k.actual, t)}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-size:10px">${k.notes}</td></tr>`;
    }).join('');
    const html = `<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4 landscape;margin:12mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:14px;color:#1e293b;font-size:11px}
.hdr{background:linear-gradient(135deg,#7c3aed,#6d28d9);color:#fff;padding:12px 18px;border-radius:8px;margin-bottom:12px;display:flex;justify-content:space-between}
h1{margin:0;font-size:15px;color:#fff}.org{font-size:9px;opacity:.8}
.stats{display:flex;gap:10px;margin-bottom:10px}
.stat-box{flex:1;padding:8px 10px;border-radius:8px;text-align:center;font-size:10px;font-weight:800}
th{background:#f1f5f9;padding:5px 8px;border:1px solid #cbd5e1;font-weight:800;font-size:9.5px}
.chart-wrap{margin-bottom:10px;border-radius:8px;overflow:hidden;border:1px solid #e2e8f0}
.footer{margin-top:12px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.stat-box{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}: ${data.dept}</h1></div><div style="font-size:9px;opacity:.8">${data.period} | ${new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div></div>
<div class="stats">
<div class="stat-box" style="background:#f0fdf4;color:#22c55e">${metCount}<br>${lang === 'ar' ? 'تحقق' : 'Met'}</div>
<div class="stat-box" style="background:#fffbeb;color:#f59e0b">${partialCount}<br>${lang === 'ar' ? 'جزئي' : 'Partial'}</div>
<div class="stat-box" style="background:#fef2f2;color:#ef4444">${missCount}<br>${lang === 'ar' ? 'لم يتحقق' : 'Missed'}</div>
<div class="stat-box" style="background:#f5f3ff;color:#7c3aed">${validKPIs.length}<br>${lang === 'ar' ? 'إجمالي المؤشرات' : 'Total KPIs'}</div>
</div>
${svg ? `<div class="chart-wrap">${svg}</div>` : ''}
<table style="width:100%;border-collapse:collapse;margin-bottom:10px"><thead><tr>
<th>${t.kpiName}</th><th>${t.target}</th><th>${t.actual}</th><th>${t.achieve}</th><th>${lang === 'ar' ? 'الحالة' : 'Status'}</th><th>${t.notes}</th>
</tr></thead><tbody>${rows}</tbody></table>
${data.summary ? `<div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:9px;font-size:10.5px;margin-bottom:8px"><strong>${t.summaryLabel}:</strong><br>${data.summary}</div>` : ''}
${data.actions ? `<div style="background:#fff7ed;border:2px solid #fed7aa;border-radius:8px;padding:9px;font-size:10.5px"><strong>⚡ ${t.actionsLabel}:</strong><br>${data.actions}</div>` : ''}
<div class="footer">${t.org} — ${t.reportTitle}</div>
<script>window.onload=function(){setTimeout(function(){window.print();},400);}</script></body></html>`;
    const win = window.open('', '_blank'); if (win) { win.document.write(html); win.document.close(); }
  };

  const chartSVG = buildBarSVG(data.kpis);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/40 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }} transition={{ type: 'spring', damping: 28, stiffness: 320 }}
        dir={t.dir} className="relative w-full max-w-6xl max-h-[93vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex-none p-5 bg-gradient-to-r from-violet-700 to-purple-700 text-white">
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
          <div className="grid grid-cols-2 gap-2 mt-3">
            <input value={data.dept} onChange={e => setData(p => ({ ...p, dept: e.target.value }))} placeholder={t.deptPh} dir={t.dir} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
            <input value={data.period} onChange={e => setData(p => ({ ...p, period: e.target.value }))} placeholder={t.periodPh} dir={t.dir} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
          </div>
          {validKPIs.length > 0 && (
            <div className="flex gap-3 mt-2">
              <span className="px-3 py-1 rounded-lg bg-white/15 text-xs font-black">✅ {metCount}</span>
              <span className="px-3 py-1 rounded-lg bg-white/15 text-xs font-black">⚠️ {partialCount}</span>
              <span className="px-3 py-1 rounded-lg bg-white/15 text-xs font-black">❌ {missCount}</span>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* KPI Table */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {aiError && <div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12} />{aiError}</div>}
            {/* Bar chart */}
            {chartSVG && <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"><div dangerouslySetInnerHTML={{ __html: chartSVG }} /></div>}
            {/* KPI rows */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="grid grid-cols-[2fr_1fr_1fr_1fr_2fr_auto] gap-0 bg-slate-50 border-b border-slate-100 text-xs font-black text-slate-500 px-3 py-2">
                <span>{t.kpiName}</span><span className="text-center">{t.target}</span><span className="text-center">{t.actual}</span><span className="text-center">{t.achieve}</span><span>{t.notes}</span><span />
              </div>
              <div className="divide-y divide-slate-50">
                {data.kpis.map((k) => {
                  const pct = k.target > 0 ? ((k.actual / k.target) * 100) : 0;
                  const color = getColor(k.target, k.actual);
                  return (
                    <div key={k.id} className="grid grid-cols-[2fr_1fr_1fr_1fr_2fr_auto] gap-1 items-center px-3 py-2">
                      <input value={k.name} onChange={e => updKPI(k.id, 'name', e.target.value)} placeholder={t.kpiName} className="text-sm px-2 py-1 rounded-lg border border-slate-200 focus:outline-none focus:border-violet-400 bg-slate-50" />
                      <div className="flex gap-0.5">
                        <input type="number" value={k.target || ''} onChange={e => updKPI(k.id, 'target', parseFloat(e.target.value) || 0)} className="flex-1 text-xs text-center px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:border-violet-400 min-w-0" />
                        <input value={k.unit} onChange={e => updKPI(k.id, 'unit', e.target.value)} className="w-8 text-xs text-center px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" />
                      </div>
                      <input type="number" value={k.actual || ''} onChange={e => updKPI(k.id, 'actual', parseFloat(e.target.value) || 0)} className="text-xs text-center px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:border-violet-400" />
                      <div className="text-center">
                        <div className="text-xs font-black" style={{ color }}>{k.target > 0 ? pct.toFixed(0) + '%' : '—'}</div>
                        {k.target > 0 && <div className="w-full bg-slate-100 rounded-full h-1 mt-0.5"><div className="h-1 rounded-full" style={{ width: `${Math.min(100, pct).toFixed(0)}%`, background: color }} /></div>}
                      </div>
                      <input value={k.notes} onChange={e => updKPI(k.id, 'notes', e.target.value)} placeholder={t.notes} className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:border-violet-400" />
                      {data.kpis.length > 1 && <button type="button" onClick={() => delKPI(k.id)} className="p-1 text-red-300 hover:text-red-500"><Trash2 size={11} /></button>}
                    </div>
                  );
                })}
              </div>
              <div className="px-3 py-2 border-t border-slate-100">
                <button type="button" onClick={addKPI} className="text-xs font-black text-violet-600 hover:text-violet-800 transition-colors">{t.addRow}</button>
              </div>
            </div>
            {/* Analysis + Actions */}
            {(['summary', 'actions'] as const).map(f => (
              <div key={f} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-black text-slate-700">{f === 'summary' ? t.summaryLabel : t.actionsLabel}</label>
                  <button type="button" onClick={() => askAI(f)} disabled={aiLoading || validKPIs.length === 0}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors disabled:opacity-50 bg-violet-50 border-violet-200 text-violet-600 hover:bg-violet-100">
                    {aiLoading && aiField === f ? <><Loader2 size={10} className="animate-spin" />{t.analyzing}</> : <><Sparkles size={10} />{t.aiSuggest}</>}
                  </button>
                </div>
                <textarea value={data[f]} onChange={e => setData(p => ({ ...p, [f]: e.target.value }))} dir={t.dir} rows={3}
                  placeholder={f === 'summary' ? t.summaryPh : t.actionsPh}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all" />
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt ? `${t.autoSave} ${savedAt.toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}` : t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-700 to-purple-700 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15} />{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
