'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2 } from 'lucide-react';

type Lang = 'ar' | 'en';
interface KPIRow { id: string; name: string; target: string; actual: string; trend: 'up' | 'down' | 'stable'; }
interface ActionRow { id: string; action: string; owner: string; deadline: string; status: 'done' | 'ongoing' | 'delayed'; }
interface ReportData {
  dept: string; month: string; year: string; preparedBy: string;
  executiveSummary: string;
  kpis: KPIRow[];
  incidents: string; incidentCount: string;
  improvements: string;
  risks: string;
  actions: ActionRow[];
  recommendations: string;
  nextMonthPlan: string;
}
export interface MonthlyQualityReportTarget { id: string; nameAr: string; category: string; }
interface Props { template: MonthlyQualityReportTarget; onClose: () => void; }

const T = {
  ar: { dir: 'rtl' as const, title: 'التقرير الشهري للجودة الذكي', badge: 'مدعوم بالذكاء الاصطناعي',
    deptPh: 'القسم / الإدارة…', monthPh: 'الشهر', yearPh: 'السنة', preparedByPh: 'أعده…',
    execSummaryLabel: 'الملخص التنفيذي', execSummaryPh: 'ملخص تنفيذي لأبرز إنجازات وتحديات الشهر…',
    kpisTitle: 'مؤشرات الأداء الرئيسية', kpiName: 'المؤشر', kpiTarget: 'المستهدف', kpiActual: 'الفعلي', kpiTrend: 'الاتجاه',
    incidentsLabel: 'الحوادث والأحداث', incidentsCountPh: 'عدد الحوادث', incidentsPh: 'وصف الحوادث الرئيسية وما اتُّخذ من إجراءات…',
    improvementsLabel: 'مبادرات التحسين المنجزة', improvementsPh: 'ما التحسينات التي تم تطبيقها هذا الشهر؟…',
    risksLabel: 'المخاطر والقضايا المفتوحة', risksPh: 'المخاطر المحددة والخطط للتعامل معها…',
    actionsTitle: 'متابعة خطة العمل',
    actionText: 'الإجراء', actionOwner: 'المسؤول', actionDeadline: 'الموعد', actionStatus: 'الحالة',
    addAction: '+ إضافة إجراء',
    recommendationsLabel: 'التوصيات', recommendationsPh: 'التوصيات الناتجة عن نتائج الشهر…',
    nextMonthLabel: 'خطة الشهر القادم', nextMonthPh: 'ما الأولويات والمبادرات المخطط لها الشهر القادم؟…',
    aiSuggest: 'اقتراح ذكي', analyzing: 'يحلل…', download: 'تحميل التقرير',
    autoSave: 'يُحفظ تلقائياً', aiError: 'تعذّر الاتصال بالذكاء الاصطناعي',
    org: 'Q-Insight للجودة الصحية', reportTitle: 'التقرير الشهري للجودة',
    trendUp: '↑ تحسن', trendDown: '↓ تراجع', trendStable: '→ مستقر',
    statusDone: 'منجز', statusOngoing: 'جاري', statusDelayed: 'متأخر',
  },
  en: { dir: 'ltr' as const, title: 'Smart Monthly Quality Report', badge: 'AI-Powered',
    deptPh: 'Department…', monthPh: 'Month', yearPh: 'Year', preparedByPh: 'Prepared by…',
    execSummaryLabel: 'Executive Summary', execSummaryPh: 'Executive summary of key achievements and challenges…',
    kpisTitle: 'Key Performance Indicators', kpiName: 'Indicator', kpiTarget: 'Target', kpiActual: 'Actual', kpiTrend: 'Trend',
    incidentsLabel: 'Incidents & Events', incidentsCountPh: 'Incident count', incidentsPh: 'Description of main incidents and actions taken…',
    improvementsLabel: 'Completed Improvement Initiatives', improvementsPh: 'What improvements were implemented this month?…',
    risksLabel: 'Risks & Open Issues', risksPh: 'Identified risks and mitigation plans…',
    actionsTitle: 'Action Plan Follow-up',
    actionText: 'Action', actionOwner: 'Owner', actionDeadline: 'Deadline', actionStatus: 'Status',
    addAction: '+ Add Action',
    recommendationsLabel: 'Recommendations', recommendationsPh: 'Recommendations from this month\'s findings…',
    nextMonthLabel: 'Next Month Plan', nextMonthPh: 'What are the priorities and initiatives for next month?…',
    aiSuggest: 'AI Suggest', analyzing: 'Analyzing…', download: 'Download Report',
    autoSave: 'Auto-saved', aiError: 'Could not connect to AI — try again',
    org: 'Q-Insight Healthcare Quality', reportTitle: 'Monthly Quality Report',
    trendUp: '↑ Improving', trendDown: '↓ Declining', trendStable: '→ Stable',
    statusDone: 'Done', statusOngoing: 'Ongoing', statusDelayed: 'Delayed',
  },
};

const months = { ar: ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'], en: ['January','February','March','April','May','June','July','August','September','October','November','December'] };
const blankKPI = (): KPIRow => ({ id: Date.now().toString() + Math.random(), name: '', target: '', actual: '', trend: 'stable' });
const blankAction = (): ActionRow => ({ id: Date.now().toString() + Math.random(), action: '', owner: '', deadline: '', status: 'ongoing' });
const blank = (): ReportData => ({
  dept: '', month: '', year: new Date().getFullYear().toString(), preparedBy: '',
  executiveSummary: '', kpis: Array.from({ length: 4 }, blankKPI),
  incidents: '', incidentCount: '',
  improvements: '', risks: '',
  actions: Array.from({ length: 3 }, blankAction),
  recommendations: '', nextMonthPlan: '',
});

type TextField = 'executiveSummary' | 'incidents' | 'improvements' | 'risks' | 'recommendations' | 'nextMonthPlan';

const actionStatusColors = { done: '#22c55e', ongoing: '#f59e0b', delayed: '#ef4444' };

export default function MonthlyQualityReportModal({ template, onClose }: Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `mqr_${template.id}`;
  const [data, setData] = useState<ReportData>(() => { try { const s = localStorage.getItem(LS_KEY); return s ? JSON.parse(s) : blank(); } catch { return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiField, setAiField] = useState<string | null>(null);
  const [aiError, setAiError] = useState('');
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const save = useCallback((d: ReportData) => { localStorage.setItem(LS_KEY, JSON.stringify(d)); setSavedAt(new Date()); }, [LS_KEY]);
  useEffect(() => { const id = setTimeout(() => save(data), 800); return () => clearTimeout(id); }, [data, save]);

  const updKPI = (id: string, field: keyof KPIRow, val: string) =>
    setData(p => ({ ...p, kpis: p.kpis.map(k => k.id === id ? { ...k, [field]: val } : k) }));
  const addKPI = () => setData(p => ({ ...p, kpis: [...p.kpis, blankKPI()] }));
  const delKPI = (id: string) => setData(p => ({ ...p, kpis: p.kpis.filter(k => k.id !== id) }));
  const updAction = (id: string, field: keyof ActionRow, val: string) =>
    setData(p => ({ ...p, actions: p.actions.map(a => a.id === id ? { ...a, [field]: val } : a) }));
  const addAction = () => setData(p => ({ ...p, actions: [...p.actions, blankAction()] }));
  const delAction = (id: string) => setData(p => ({ ...p, actions: p.actions.filter(a => a.id !== id) }));

  const validKPIs = data.kpis.filter(k => k.name);

  const askAI = async (field: TextField) => {
    setAiLoading(true); setAiError(''); setAiField(field);
    const period = `${data.month} ${data.year}`;
    const kpiStr = validKPIs.map(k => `${k.name}: هدف ${k.target} فعلي ${k.actual} (${k.trend === 'up' ? 'تحسن' : k.trend === 'down' ? 'تراجع' : 'مستقر'})`).join(' | ');
    const fieldLabels: Record<TextField, string> = {
      executiveSummary: lang === 'ar' ? 'الملخص التنفيذي' : 'Executive Summary',
      incidents: lang === 'ar' ? 'الحوادث' : 'Incidents',
      improvements: lang === 'ar' ? 'مبادرات التحسين' : 'Improvement Initiatives',
      risks: lang === 'ar' ? 'المخاطر' : 'Risks',
      recommendations: lang === 'ar' ? 'التوصيات' : 'Recommendations',
      nextMonthPlan: lang === 'ar' ? 'خطة الشهر القادم' : 'Next Month Plan',
    };
    const instr = lang === 'ar'
      ? `التقرير الشهري للجودة لـ "${data.dept}" — ${period}\nمؤشرات الأداء: ${kpiStr || 'لم تُدخل بعد'}\nحوادث: ${data.incidentCount || '0'}\naكتب محتوى احترافياً لقسم "${fieldLabels[field]}" في التقرير. 4-5 جمل مباشرة ومنظمة.`
      : `Monthly Quality Report for "${data.dept}" — ${period}\nKPIs: ${kpiStr || 'Not entered yet'}\nIncidents: ${data.incidentCount || '0'}\nWrite professional content for the "${fieldLabels[field]}" section. 4-5 direct organized sentences.`;
    try {
      const res = await fetch('/api/smart-template', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ templateType: 'Monthly Quality Report', fieldKey: field, fieldLabel: fieldLabels[field], language: lang, formData: { dept: data.dept, period }, instruction: instr }) });
      const json = await res.json(); if (!res.ok) throw new Error();
      setData(p => ({ ...p, [field]: json.suggestion || '' }));
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiField(null);
  };

  const download = () => {
    save(data);
    const period = `${data.month} ${data.year}`;
    const kpiRows = validKPIs.map(k => {
      const trendColor = k.trend === 'up' ? '#22c55e' : k.trend === 'down' ? '#ef4444' : '#94a3b8';
      const trendLabel = k.trend === 'up' ? t.trendUp : k.trend === 'down' ? t.trendDown : t.trendStable;
      return `<tr><td style="padding:6px 10px;border:1px solid #e2e8f0">${k.name}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center">${k.target}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center;font-weight:800">${k.actual}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center;font-weight:800;color:${trendColor}">${trendLabel}</td></tr>`;
    }).join('');
    const actionRows = data.actions.filter(a => a.action).map(a => {
      const color = actionStatusColors[a.status];
      const label = a.status === 'done' ? t.statusDone : a.status === 'ongoing' ? t.statusOngoing : t.statusDelayed;
      return `<tr style="${a.status === 'delayed' ? 'background:#fef2f2' : ''}"><td style="padding:6px 10px;border:1px solid #e2e8f0">${a.action}</td><td style="padding:6px 10px;border:1px solid #e2e8f0">${a.owner}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center">${a.deadline}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center;font-weight:800;color:${color}">${label}</td></tr>`;
    }).join('');
    const section = (title: string, content: string, borderColor = '#6366f1') => content ? `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-right:4px solid ${borderColor};border-radius:8px;padding:10px 14px;margin-bottom:10px"><div style="font-weight:800;font-size:12px;margin-bottom:5px">${title}</div><div style="font-size:11px;color:#475569;white-space:pre-wrap">${content}</div></div>` : '';
    const html = `<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4;margin:13mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:14px;color:#1e293b;font-size:11px}
.hdr{background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;padding:14px 18px;border-radius:8px;margin-bottom:14px}
h1{margin:0;font-size:16px;color:#fff}.org{font-size:9px;opacity:.8}.meta{font-size:10px;opacity:.8;margin-top:6px}
th{background:#f1f5f9;padding:5px 8px;border:1px solid #cbd5e1;font-weight:800;font-size:9.5px}
.footer{margin-top:14px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr">
  <div class="org">${t.org}</div>
  <h1>${t.reportTitle}: ${data.dept}</h1>
  <div class="meta">${period} | ${lang === 'ar' ? 'أعده' : 'Prepared by'}: ${data.preparedBy}</div>
</div>
${section(t.execSummaryLabel, data.executiveSummary, '#4f46e5')}
${validKPIs.length > 0 ? `<div style="margin-bottom:10px"><div style="font-weight:800;font-size:12px;margin-bottom:6px">📊 ${t.kpisTitle}</div><table style="width:100%;border-collapse:collapse"><thead><tr><th>${t.kpiName}</th><th>${t.kpiTarget}</th><th>${t.kpiActual}</th><th>${t.kpiTrend}</th></tr></thead><tbody>${kpiRows}</tbody></table></div>` : ''}
${data.incidents || data.incidentCount ? `<div style="background:#fef2f2;border:1px solid #fecaca;border-right:4px solid #ef4444;border-radius:8px;padding:10px 14px;margin-bottom:10px"><div style="font-weight:800;font-size:12px;margin-bottom:5px">⚠️ ${t.incidentsLabel} (${data.incidentCount})</div><div style="font-size:11px;color:#475569">${data.incidents}</div></div>` : ''}
${section(t.improvementsLabel, data.improvements, '#22c55e')}
${section(t.risksLabel, data.risks, '#f59e0b')}
${data.actions.filter(a => a.action).length > 0 ? `<div style="margin-bottom:10px"><div style="font-weight:800;font-size:12px;margin-bottom:6px">📋 ${t.actionsTitle}</div><table style="width:100%;border-collapse:collapse"><thead><tr><th>${t.actionText}</th><th>${t.actionOwner}</th><th>${t.actionDeadline}</th><th>${t.actionStatus}</th></tr></thead><tbody>${actionRows}</tbody></table></div>` : ''}
${section(t.recommendationsLabel, data.recommendations, '#8b5cf6')}
${section(t.nextMonthLabel, data.nextMonthPlan, '#06b6d4')}
<div class="footer">${t.org} — ${t.reportTitle} — ${period}</div>
<script>window.onload=function(){setTimeout(function(){window.print();},400);}</script></body></html>`;
    const win = window.open('', '_blank'); if (win) { win.document.write(html); win.document.close(); }
  };

  const textFields: { key: TextField; label: string; ph: string; rows: number; accent: string }[] = [
    { key: 'executiveSummary', label: t.execSummaryLabel, ph: t.execSummaryPh, rows: 3, accent: 'indigo' },
    { key: 'improvements', label: t.improvementsLabel, ph: t.improvementsPh, rows: 2, accent: 'emerald' },
    { key: 'risks', label: t.risksLabel, ph: t.risksPh, rows: 2, accent: 'amber' },
    { key: 'recommendations', label: t.recommendationsLabel, ph: t.recommendationsPh, rows: 2, accent: 'violet' },
    { key: 'nextMonthPlan', label: t.nextMonthLabel, ph: t.nextMonthPh, rows: 2, accent: 'cyan' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/40 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }} transition={{ type: 'spring', damping: 28, stiffness: 320 }}
        dir={t.dir} className="relative w-full max-w-5xl max-h-[93vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex-none p-5 bg-gradient-to-r from-indigo-700 to-violet-700 text-white">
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
          <div className="grid grid-cols-4 gap-2 mt-3">
            <input value={data.dept} onChange={e => setData(p => ({ ...p, dept: e.target.value }))} placeholder={t.deptPh} dir={t.dir} className="col-span-2 px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
            <select value={data.month} onChange={e => setData(p => ({ ...p, month: e.target.value }))} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white text-sm font-bold focus:outline-none">
              <option value="">{t.monthPh}</option>
              {months[lang].map((m, i) => <option key={i} value={m}>{m}</option>)}
            </select>
            <input value={data.year} onChange={e => setData(p => ({ ...p, year: e.target.value }))} placeholder={t.yearPh} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
          </div>
          <input value={data.preparedBy} onChange={e => setData(p => ({ ...p, preparedBy: e.target.value }))} placeholder={t.preparedByPh} dir={t.dir} className="mt-2 w-full px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {aiError && <div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12} />{aiError}</div>}

          {/* KPIs */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-black text-slate-700">📊 {t.kpisTitle}</span>
              <button type="button" onClick={addKPI} className="flex items-center gap-1 text-xs font-black text-indigo-600 hover:text-indigo-800"><Plus size={13} />+</button>
            </div>
            <div className="divide-y divide-slate-50">
              {data.kpis.map(k => (
                <div key={k.id} className="grid grid-cols-[3fr_1fr_1fr_1fr_auto] gap-1 items-center px-3 py-2">
                  <input value={k.name} onChange={e => updKPI(k.id, 'name', e.target.value)} placeholder={t.kpiName} className="text-sm px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:border-indigo-400" />
                  <input value={k.target} onChange={e => updKPI(k.id, 'target', e.target.value)} placeholder={t.kpiTarget} className="text-xs text-center px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" />
                  <input value={k.actual} onChange={e => updKPI(k.id, 'actual', e.target.value)} placeholder={t.kpiActual} className="text-xs text-center px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" />
                  <select value={k.trend} onChange={e => updKPI(k.id, 'trend', e.target.value)} className="text-xs px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" style={{ color: k.trend === 'up' ? '#22c55e' : k.trend === 'down' ? '#ef4444' : '#94a3b8' }}>
                    <option value="up">↑</option><option value="stable">→</option><option value="down">↓</option>
                  </select>
                  {data.kpis.length > 1 && <button type="button" onClick={() => delKPI(k.id)} className="p-1 text-red-300 hover:text-red-500"><Trash2 size={11} /></button>}
                </div>
              ))}
            </div>
          </div>

          {/* Incidents */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-black text-slate-700">⚠️ {t.incidentsLabel}</label>
              <button type="button" onClick={() => askAI('incidents')} disabled={aiLoading}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border bg-red-50 border-red-200 text-red-600 hover:bg-red-100 disabled:opacity-50">
                {aiLoading && aiField === 'incidents' ? <><Loader2 size={10} className="animate-spin" />{t.analyzing}</> : <><Sparkles size={10} />{t.aiSuggest}</>}
              </button>
            </div>
            <div className="flex gap-2 mb-2">
              <input value={data.incidentCount} onChange={e => setData(p => ({ ...p, incidentCount: e.target.value }))} placeholder={t.incidentsCountPh} className="w-36 text-sm px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-red-400" />
            </div>
            <textarea value={data.incidents} onChange={e => setData(p => ({ ...p, incidents: e.target.value }))} dir={t.dir} rows={2}
              placeholder={t.incidentsPh}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 transition-all" />
          </div>

          {/* Text fields */}
          {textFields.map(f => (
            <div key={f.key} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-black text-slate-700">{f.label}</label>
                <button type="button" onClick={() => askAI(f.key)} disabled={aiLoading}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors disabled:opacity-50 bg-${f.accent}-50 border-${f.accent}-200 text-${f.accent}-600 hover:bg-${f.accent}-100`}>
                  {aiLoading && aiField === f.key ? <><Loader2 size={10} className="animate-spin" />{t.analyzing}</> : <><Sparkles size={10} />{t.aiSuggest}</>}
                </button>
              </div>
              <textarea value={data[f.key]} onChange={e => setData(p => ({ ...p, [f.key]: e.target.value }))} dir={t.dir} rows={f.rows}
                placeholder={f.ph}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
            </div>
          ))}

          {/* Actions */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-black text-slate-700">📋 {t.actionsTitle}</span>
              <button type="button" onClick={addAction} className="flex items-center gap-1 text-xs font-black text-indigo-600 hover:text-indigo-800"><Plus size={13} />{t.addAction}</button>
            </div>
            <div className="divide-y divide-slate-50">
              {data.actions.map(a => (
                <div key={a.id} className={`grid grid-cols-[3fr_1fr_1fr_1fr_auto] gap-1 items-center px-3 py-2 ${a.status === 'delayed' ? 'bg-red-50/40' : ''}`}>
                  <input value={a.action} onChange={e => updAction(a.id, 'action', e.target.value)} placeholder={t.actionText} className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:border-indigo-400" />
                  <input value={a.owner} onChange={e => updAction(a.id, 'owner', e.target.value)} placeholder={t.actionOwner} className="text-xs px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" />
                  <input type="date" value={a.deadline} onChange={e => updAction(a.id, 'deadline', e.target.value)} className="text-xs px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" />
                  <select value={a.status} onChange={e => updAction(a.id, 'status', e.target.value as ActionRow['status'])} className="text-xs px-1 py-1 rounded-lg border border-slate-200 bg-white focus:outline-none font-bold" style={{ color: actionStatusColors[a.status] }}>
                    <option value="done">{t.statusDone}</option>
                    <option value="ongoing">{t.statusOngoing}</option>
                    <option value="delayed">{t.statusDelayed}</option>
                  </select>
                  {data.actions.length > 1 && <button type="button" onClick={() => delAction(a.id)} className="p-1 text-red-300 hover:text-red-500"><Trash2 size={11} /></button>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt ? `${t.autoSave} ${savedAt.toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}` : t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-700 to-violet-700 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15} />{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
