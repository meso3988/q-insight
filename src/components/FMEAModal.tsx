'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2, Copy, BarChart2, Filter, Layout, Info } from 'lucide-react';

type Lang = 'ar' | 'en';
type RowStatus = 'open' | 'in_progress' | 'closed';
interface FMEARow {
  id: string;
  step: string;
  failureMode: string;
  effect: string;
  severity: number;
  cause: string;
  occurrence: number;
  controls: string;
  detection: number;
  actions: string;
  responsible: string;
  status: RowStatus;
  deadline: string;
}
interface FMEAData { processName: string; scope: string; rows: FMEARow[]; }
export interface FMEATarget { id: string; nameAr: string; category: string; }
interface Props { template: FMEATarget; onClose: () => void; }

const T = {
  ar: { dir: 'rtl' as const, title: 'نموذج FMEA الذكي لتحليل المخاطر', badge: 'مدعوم بالذكاء الاصطناعي',
    procLabel: 'اسم العملية / الإجراء', procPh: 'مثال: عملية إعطاء الأدوية…',
    scopeLabel: 'نطاق التحليل', scopePh: 'وصف نطاق تحليل المخاطر…',
    addRow: '+ إضافة وضع فشل', copyRow: 'نسخ', aiSuggest: 'اقتراح ذكي', aiRPN: 'تقييم RPN', analyzing: 'يحلل…',
    download: 'تحميل PDF', downloadCSV: 'تحميل CSV', autoSave: 'يُحفظ تلقائياً', aiError: 'تعذّر الاتصال بالذكاء الاصطناعي',
    org: 'Q-Insight للجودة الصحية', reportTitle: 'نموذج FMEA لتحليل أنماط الفشل وآثارها',
    headers: ['خطوة العملية','وضع الفشل','الأثر','الخطورة','السبب','التكرار','الضوابط الحالية','الكشف','RPN','الإجراءات التصحيحية','المسؤول','الحالة','الموعد'],
    severity: 'الخطورة', occurrence: 'التكرار', detection: 'الكشف', rpn: 'RPN',
    riskLow: 'منخفض', riskMed: 'متوسط', riskHigh: 'عالٍ',
    statusOpen: 'مفتوح', statusInProgress: 'قيد المعالجة', statusClosed: 'مغلق',
    deadlineLabel: 'موعد الإنجاز', filterAll: 'الكل', filterHigh: 'عالي الخطورة',
    sortRPN: 'ترتيب RPN ↓', compactView: 'عرض مضغوط', summaryTitle: 'ملخص التحليل',
    resolved: 'معالج', criticalWarning: 'خطر حرج',
  },
  en: { dir: 'ltr' as const, title: 'Smart FMEA Risk Analysis Form', badge: 'AI-Powered',
    procLabel: 'Process / Procedure Name', procPh: 'e.g. Medication administration process…',
    scopeLabel: 'Analysis Scope', scopePh: 'Describe the scope of this risk analysis…',
    addRow: '+ Add Failure Mode', copyRow: 'Copy', aiSuggest: 'AI Suggest', aiRPN: 'Rate RPN', analyzing: 'Analyzing…',
    download: 'Download PDF', downloadCSV: 'Download CSV', autoSave: 'Auto-saved', aiError: 'Could not connect to AI — try again',
    org: 'Q-Insight Healthcare Quality', reportTitle: 'FMEA — Failure Mode & Effects Analysis',
    headers: ['Process Step','Failure Mode','Effect','Severity','Cause','Occurrence','Current Controls','Detection','RPN','Corrective Actions','Responsible','Status','Deadline'],
    severity: 'Severity', occurrence: 'Occurrence', detection: 'Detection', rpn: 'RPN',
    riskLow: 'Low', riskMed: 'Medium', riskHigh: 'High',
    statusOpen: 'Open', statusInProgress: 'In Progress', statusClosed: 'Closed',
    deadlineLabel: 'Deadline', filterAll: 'All', filterHigh: 'High Risk',
    sortRPN: 'Sort by RPN ↓', compactView: 'Compact View', summaryTitle: 'Summary',
    resolved: 'Resolved', criticalWarning: 'Critical Risk',
  },
};

const statusColors: Record<RowStatus, string> = { open: '#ef4444', in_progress: '#f59e0b', closed: '#22c55e' };

const SCORE_GUIDE = {
  severity: {
    ar: [
      { range: '1', label: 'لا أثر', desc: 'لا تأثير على المريض' },
      { range: '2–3', label: 'طفيف', desc: 'أثر بسيط لا يستلزم تدخلاً' },
      { range: '4–6', label: 'معتدل', desc: 'يتطلب تدخلاً أو مراقبة إضافية' },
      { range: '7–8', label: 'خطير', desc: 'ضرر دائم أو إصابة جسيمة' },
      { range: '9–10', label: 'كارثي', desc: 'وفاة أو ضرر لا رجعة فيه' },
    ],
    en: [
      { range: '1', label: 'No effect', desc: 'No impact on patient' },
      { range: '2–3', label: 'Minor', desc: 'Minor effect, no intervention needed' },
      { range: '4–6', label: 'Moderate', desc: 'Requires extra monitoring or intervention' },
      { range: '7–8', label: 'Serious', desc: 'Permanent harm or major injury' },
      { range: '9–10', label: 'Catastrophic', desc: 'Death or irreversible harm' },
    ],
  },
  occurrence: {
    ar: [
      { range: '1', label: 'نادر جداً', desc: 'مرة كل عدة سنوات' },
      { range: '2–3', label: 'نادر', desc: 'مرة في السنة أو أقل' },
      { range: '4–6', label: 'أحياناً', desc: 'مرة شهرياً أو فصلياً' },
      { range: '7–8', label: 'متكرر', desc: 'أسبوعياً أو أكثر' },
      { range: '9–10', label: 'شبه مؤكد', desc: 'يحدث في معظم الحالات' },
    ],
    en: [
      { range: '1', label: 'Almost never', desc: 'Once every few years' },
      { range: '2–3', label: 'Rare', desc: 'Once a year or less' },
      { range: '4–6', label: 'Occasional', desc: 'Monthly or quarterly' },
      { range: '7–8', label: 'Frequent', desc: 'Weekly or more' },
      { range: '9–10', label: 'Almost certain', desc: 'Occurs in most cases' },
    ],
  },
  detection: {
    ar: [
      { range: '1', label: 'اكتشاف شبه مؤكد', desc: 'ضوابط موثوقة تكتشفه دائماً' },
      { range: '2–3', label: 'احتمال عالٍ', desc: 'معظم الحالات تُكتشف' },
      { range: '4–6', label: 'متوسط', desc: 'يُكتشف أحياناً فقط' },
      { range: '7–8', label: 'صعب الاكتشاف', desc: 'الضوابط الحالية ضعيفة' },
      { range: '9–10', label: 'شبه مستحيل', desc: 'لا توجد آلية كشف فعّالة' },
    ],
    en: [
      { range: '1', label: 'Almost certain', desc: 'Reliable controls always detect it' },
      { range: '2–3', label: 'High', desc: 'Most cases are detected' },
      { range: '4–6', label: 'Moderate', desc: 'Detected only sometimes' },
      { range: '7–8', label: 'Low', desc: 'Weak current controls' },
      { range: '9–10', label: 'Almost impossible', desc: 'No effective detection mechanism' },
    ],
  },
};

const newRow = (): FMEARow => ({ id: Date.now().toString() + Math.random(), step: '', failureMode: '', effect: '', severity: 5, cause: '', occurrence: 5, controls: '', detection: 5, actions: '', responsible: '', status: 'open', deadline: '' });

function buildSummaryChart(rows: FMEARow[]): string {
  const high = rows.filter(r => rpn(r) >= 200).length;
  const med  = rows.filter(r => rpn(r) >= 100 && rpn(r) < 200).length;
  const low  = rows.filter(r => rpn(r) < 100).length;
  const mx = Math.max(high, med, low, 1);
  const bW = 36, gap = 18;
  const bar = (val: number, x: number, color: string, label: string) => {
    const h = Math.round((val / mx) * 55);
    return `<rect x="${x}" y="${70 - h}" width="${bW}" height="${Math.max(h,2)}" rx="4" fill="${color}"/><text x="${x + bW/2}" y="${65 - h}" text-anchor="middle" font-size="10" font-weight="900" fill="${color}">${val}</text><text x="${x + bW/2}" y="82" text-anchor="middle" font-size="8" fill="#94a3b8">${label}</text>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 88" width="180" height="88" style="font-family:Arial,sans-serif">${bar(high,8,'#ef4444','High')}${bar(med,8+bW+gap,'#f59e0b','Med')}${bar(low,8+(bW+gap)*2,'#22c55e','Low')}</svg>`;
}
const rpn = (r: FMEARow) => r.severity * r.occurrence * r.detection;
const riskColor = (n: number) => n >= 200 ? '#ef4444' : n >= 100 ? '#f59e0b' : '#22c55e';
const riskBg    = (n: number) => n >= 200 ? '#fef2f2' : n >= 100 ? '#fffbeb' : '#f0fdf4';
const blank = (): FMEAData => ({ processName:'', scope:'', rows:[newRow()] });

function ScoreInput({ value, onChange, color }:{ value:number; onChange:(n:number)=>void; color:string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <input type="range" min={1} max={10} value={value}
        onChange={e=>onChange(Number(e.target.value))}
        className="w-16 accent-current" style={{accentColor:color}}/>
      <span className="text-xs font-black" style={{color}}>{value}</span>
    </div>
  );
}

function ScoreGuide({ scoreKey, lang, color }: { scoreKey: 'severity'|'occurrence'|'detection'; lang: Lang; color: string }) {
  const [open, setOpen] = useState(false);
  const items = SCORE_GUIDE[scoreKey][lang];
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(o => !o)}
        className="p-0.5 rounded text-slate-300 hover:text-slate-500 transition-colors"
        title={lang === 'ar' ? 'دليل التقييم' : 'Scoring guide'}>
        <Info size={12} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 w-52 bg-white border border-slate-200 rounded-xl shadow-xl p-3 text-xs" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            <div className="font-black text-slate-600 mb-2 border-b pb-1" style={{ color }}>
              {lang === 'ar' ? 'دليل درجات التقييم' : 'Scoring Guide'}
            </div>
            <div className="space-y-1.5">
              {items.map(item => (
                <div key={item.range} className="flex items-start gap-2">
                  <span className="font-black shrink-0 w-8 text-center rounded px-1" style={{ background: color + '18', color }}>{item.range}</span>
                  <div>
                    <div className="font-bold text-slate-700">{item.label}</div>
                    <div className="text-slate-400 text-[10px]">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function FMEAModal({ template, onClose }:Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `fmea_${template.id}`;
  const [data, setData] = useState<FMEAData>(()=>{ try{ const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }catch{ return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiRowId,   setAiRowId]   = useState<string|null>(null);
  const [aiError,   setAiError]   = useState('');
  const [filterHigh,   setFilterHigh]   = useState(false);
  const [sortByRPN,    setSortByRPN]    = useState(false);
  const [compactView,  setCompactView]  = useState(false);
  const [showSummary,  setShowSummary]  = useState(false);
  const [savedAt,   setSavedAt]   = useState<Date|null>(null);

  const save = useCallback((d:FMEAData)=>{ localStorage.setItem(LS_KEY,JSON.stringify(d)); setSavedAt(new Date()); },[LS_KEY]);
  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const updRow = (id:string, field:keyof FMEARow, val:string|number) =>
    setData(p=>({...p, rows:p.rows.map(r=>r.id===id?{...r,[field]:val}:r)}));

  const addRow  = () => setData(p => ({ ...p, rows: [...p.rows, newRow()] }));
  const delRow  = (id: string) => setData(p => ({ ...p, rows: p.rows.filter(r => r.id !== id) }));
  const copyRow = (row: FMEARow) => setData(p => ({ ...p, rows: [...p.rows, { ...row, id: Date.now().toString() + Math.random(), status: 'open' as RowStatus, deadline: '' }] }));

  const allRows = data.rows;
  let displayRows = filterHigh ? allRows.filter(r => rpn(r) >= 200) : [...allRows];
  if (sortByRPN) displayRows = [...displayRows].sort((a, b) => rpn(b) - rpn(a));
  const highCount   = allRows.filter(r => rpn(r) >= 200).length;
  const medCount    = allRows.filter(r => rpn(r) >= 100 && rpn(r) < 200).length;
  const lowCount    = allRows.filter(r => rpn(r) < 100).length;
  const closedCount = allRows.filter(r => r.status === 'closed').length;
  const progressPct = allRows.length > 0 ? Math.round((closedCount / allRows.length) * 100) : 0;

  const [aiFieldKey, setAiFieldKey] = useState<string|null>(null);

  const askAIRPN = async (row: FMEARow) => {
    const ck = `${row.id}_rpn`;
    setAiLoading(true); setAiError(''); setAiRowId(row.id); setAiFieldKey(ck);
    const instr = lang === 'ar'
      ? `FMEA لعملية "${data.processName}":
وضع الفشل: "${row.failureMode}"
الأثر: "${row.effect}"
السبب: "${row.cause}"
الضوابط: "${row.controls}"

قيّم الخطورة S والتكرار O والكشف D (كل من 1 إلى 10) في السياق الصحي.
أجب فقط بهذا الشكل على سطر واحد: S=X O=Y D=Z`
      : `FMEA for "${data.processName}":
Failure Mode: "${row.failureMode}"
Effect: "${row.effect}"
Cause: "${row.cause}"
Controls: "${row.controls}"

Rate Severity S, Occurrence O, Detection D (each 1-10) in healthcare context.
Respond ONLY as: S=X O=Y D=Z`;
    try {
      const res = await fetch('/api/smart-template', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateType: 'FMEA RPN', fieldKey: 'rpn', fieldLabel: 'RPN Rating', language: lang, formData: { processName: data.processName, failureMode: row.failureMode }, instruction: instr }) });
      const json = await res.json(); if (!res.ok) throw new Error();
      const text: string = json.suggestion || '';
      const sM = text.match(/S=([0-9]+)/i); const oM = text.match(/O=([0-9]+)/i); const dM = text.match(/D=([0-9]+)/i);
      if (sM) updRow(row.id, 'severity',   Math.min(10, Math.max(1, parseInt(sM[1]))));
      if (oM) updRow(row.id, 'occurrence', Math.min(10, Math.max(1, parseInt(oM[1]))));
      if (dM) updRow(row.id, 'detection',  Math.min(10, Math.max(1, parseInt(dM[1]))));
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiRowId(null); setAiFieldKey(null);
  };

  const downloadCSV = () => {
    save(data);
    const hdr = T[lang].headers.join(',');
    const rows = data.rows.map(r => [
      `"${r.step}"`,`"${r.failureMode}"`,`"${r.effect}"`,r.severity,`"${r.cause}"`,
      r.occurrence,`"${r.controls}"`,r.detection,rpn(r),`"${r.actions}"`,`"${r.responsible}"`,
      r.status,`"${r.deadline}"`
    ].join(','));
    const csv = [hdr, ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `FMEA_${data.processName || 'Report'}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const askAI = async (row: FMEARow, fieldKey: keyof FMEARow, fieldLabelAr: string, fieldLabelEn: string) => {
    const compositeKey = `${row.id}_${fieldKey}`;
    setAiLoading(true); setAiError(''); setAiRowId(row.id); setAiFieldKey(compositeKey);
    const fieldLabel = lang === 'ar' ? fieldLabelAr : fieldLabelEn;
    const currentVal = (row[fieldKey] as string) || '';
    const ctx = lang === 'ar'
      ? [
          data.processName && `العملية: "${data.processName}"`,
          data.scope && `النطاق: "${data.scope}"`,
          row.step && `خطوة العملية: "${row.step}"`,
          row.failureMode && `وضع الفشل: "${row.failureMode}"`,
          row.effect && fieldKey !== 'effect' && `الأثر المحتمل: "${row.effect}"`,
          row.cause && fieldKey !== 'cause' && `السبب الجذري: "${row.cause}"`,
          row.controls && fieldKey !== 'controls' && `الضوابط الحالية: "${row.controls}"`,
          row.actions && fieldKey !== 'actions' && `الإجراءات التصحيحية: "${row.actions}"`,
          `خطورة: ${row.severity}، تكرار: ${row.occurrence}، كشف: ${row.detection}، RPN: ${rpn(row)}`,
        ].filter(Boolean).join('\n')
      : [
          data.processName && `Process: "${data.processName}"`,
          data.scope && `Scope: "${data.scope}"`,
          row.step && `Process Step: "${row.step}"`,
          row.failureMode && `Failure Mode: "${row.failureMode}"`,
          row.effect && fieldKey !== 'effect' && `Effect: "${row.effect}"`,
          row.cause && fieldKey !== 'cause' && `Root Cause: "${row.cause}"`,
          row.controls && fieldKey !== 'controls' && `Current Controls: "${row.controls}"`,
          row.actions && fieldKey !== 'actions' && `Corrective Actions: "${row.actions}"`,
          `Severity: ${row.severity}, Occurrence: ${row.occurrence}, Detection: ${row.detection}, RPN: ${rpn(row)}`,
        ].filter(Boolean).join('\n');
    const instr = lang === 'ar'
      ? `تحليل FMEA في السياق الصحي:\n${ctx}\n\nالحقل المطلوب الاقتراح فيه: "${fieldLabel}"\n${currentVal ? `المحتوى الحالي في الحقل: "${currentVal}"\nحسّن أو أكمل هذا المحتوى.` : 'الحقل فارغ، اكتب محتوى مناسباً.'}\n\nاكتب فقط محتوى هذا الحقل مباشرة بدون عنوان أو مقدمة. جملة أو جملتان مركّزتان.`
      : `FMEA Analysis in healthcare context:\n${ctx}\n\nField to suggest: "${fieldLabel}"\n${currentVal ? `Current content: "${currentVal}"\nImprove or complete this content.` : 'Field is empty, write appropriate content.'}\n\nWrite only the field content directly, no title or preamble. One or two focused sentences.`;
    try {
      const res = await fetch('/api/smart-template', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateType: `FMEA — ${data.processName}`, fieldKey, fieldLabel,
          language: lang, formData: { processName: data.processName, step: row.step, failureMode: row.failureMode }, instruction: instr }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      updRow(row.id, fieldKey, json.suggestion?.trim() || '');
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiRowId(null); setAiFieldKey(null);
  };

  const download = () => {
    save(data);
    const headers = T[lang].headers;
    const chart = buildSummaryChart(data.rows);
    const pdfRows = data.rows.map(r => {
      const n = rpn(r); const rc = riskColor(n); const rb = riskBg(n);
      const sLabel = r.status === 'closed' ? t.statusClosed : r.status === 'in_progress' ? t.statusInProgress : t.statusOpen;
      return `<tr>
        <td style="padding:5px 6px;border:1px solid #e2e8f0">${r.step}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0;font-weight:700">${r.failureMode}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0">${r.effect}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0;text-align:center;font-weight:800">${r.severity}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0">${r.cause}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0;text-align:center;font-weight:800">${r.occurrence}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0">${r.controls}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0;text-align:center;font-weight:800">${r.detection}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0;text-align:center;font-weight:900;background:${rb};color:${rc}">${n}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0">${r.actions}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0">${r.responsible}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0;text-align:center;font-weight:800;color:${statusColors[r.status]}">${sLabel}</td>
        <td style="padding:5px 6px;border:1px solid #e2e8f0;text-align:center">${r.deadline}</td>
      </tr>`;
    }).join('');
    const html = `<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A3 landscape;margin:9mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:14px;color:#1e293b;font-size:10px}
.hdr{background:linear-gradient(135deg,#f59e0b,#ef4444);color:#fff;padding:12px 18px;border-radius:8px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center}
h1{margin:0;font-size:15px;color:#fff}.org{font-size:9px;opacity:.8}
.stats{display:flex;gap:8px;margin-bottom:10px}
.stat-box{padding:6px 10px;border-radius:8px;text-align:center;font-size:10px;font-weight:800;min-width:65px}
.proc{background:#fffbeb;border:2px solid #fde68a;border-radius:8px;padding:7px 12px;margin-bottom:10px;font-weight:800;color:#92400e;font-size:11px}
th{background:#f1f5f9;padding:5px 6px;border:1px solid #cbd5e1;font-weight:800;font-size:9px;text-align:center}
.footer{margin-top:14px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.stat-box{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr">
  <div><div class="org">${t.org}</div><h1>${t.reportTitle}</h1><div style="font-size:9px;opacity:.8">${data.processName}</div></div>
  <div>${chart}</div>
</div>
${data.processName ? `<div class="proc">\u2699\ufe0f ${t.procLabel}: ${data.processName}${data.scope ? ` | ${t.scopeLabel}: ${data.scope}` : ''}</div>` : ''}
<div class="stats">
  <div class="stat-box" style="background:#fef2f2;color:#ef4444">${highCount} ${t.riskHigh}</div>
  <div class="stat-box" style="background:#fffbeb;color:#f59e0b">${medCount} ${t.riskMed}</div>
  <div class="stat-box" style="background:#f0fdf4;color:#22c55e">${lowCount} ${t.riskLow}</div>
  <div class="stat-box" style="background:#eff6ff;color:#3b82f6">${closedCount} ${t.resolved} (${progressPct}%)</div>
</div>
<table style="width:100%;border-collapse:collapse"><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${pdfRows}</tbody></table>
<div class="footer">${t.org} — ${t.reportTitle} — ${new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
<script>window.onload=function(){setTimeout(function(){window.print();},400);}</script></body></html>`;
    const win = window.open('', '_blank'); if (win) { win.document.write(html); win.document.close(); }
  };

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/40 backdrop-blur-sm"
      onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <motion.div initial={{opacity:0,scale:0.95,y:16}} animate={{opacity:1,scale:1,y:0}}
        exit={{opacity:0,scale:0.95}} transition={{type:'spring',damping:28,stiffness:320}}
        dir={t.dir} className="relative w-full max-w-6xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex-none p-5 bg-gradient-to-r from-amber-500 to-red-500 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="text-xs font-bold opacity-70 mb-1">{t.badge}</div>
              <h2 className="text-xl font-black">{t.title}</h2>
              <p className="text-sm opacity-70 mt-0.5">{template.nameAr}</p>
              {allRows.length > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-2 bg-white/30 rounded-full overflow-hidden">
                    <div className="h-full bg-white rounded-full transition-all" style={{ width: `${progressPct}%` }} />
                  </div>
                  <span className="text-xs font-black opacity-90">{progressPct}% {t.resolved}</span>
                  <span className="text-xs opacity-60">({closedCount}/{allRows.length})</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-end">
              {highCount > 0 && <span className="text-xs font-black bg-white/25 px-2 py-1 rounded-lg animate-pulse">⚠️ {t.criticalWarning} ×{highCount}</span>}
              <button type="button" onClick={()=>setLang(l=>l==='ar'?'en':'ar')} className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors"><Languages size={16}/></button>
              <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors"><X size={18}/></button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <input value={data.processName} onChange={e=>setData(p=>({...p,processName:e.target.value}))}
              placeholder={t.procPh} dir={t.dir}
              className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none focus:bg-white/20"/>
            <input value={data.scope} onChange={e=>setData(p=>({...p,scope:e.target.value}))}
              placeholder={t.scopePh} dir={t.dir}
              className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none focus:bg-white/20"/>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex-none flex items-center gap-2 px-4 py-2 bg-slate-50 border-b border-slate-100 flex-wrap">
          <button type="button" onClick={() => setFilterHigh(f => !f)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors ${filterHigh ? 'bg-red-100 border-red-300 text-red-700' : 'bg-white border-slate-200 text-slate-500 hover:border-red-300'}`}>
            <Filter size={11}/>{filterHigh ? t.filterAll : t.filterHigh}
          </button>
          <button type="button" onClick={() => setSortByRPN(s => !s)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors ${sortByRPN ? 'bg-amber-100 border-amber-300 text-amber-700' : 'bg-white border-slate-200 text-slate-500 hover:border-amber-300'}`}>
            <BarChart2 size={11}/>{t.sortRPN}
          </button>
          <button type="button" onClick={() => setCompactView(c => !c)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors ${compactView ? 'bg-indigo-100 border-indigo-300 text-indigo-700' : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-300'}`}>
            <Layout size={11}/>{t.compactView}
          </button>
          <button type="button" onClick={() => setShowSummary(s => !s)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors ${showSummary ? 'bg-teal-100 border-teal-300 text-teal-700' : 'bg-white border-slate-200 text-slate-500 hover:border-teal-300'}`}>
            <BarChart2 size={11}/>{t.summaryTitle}
          </button>
          <div className="flex gap-1.5 ms-auto">
            <span className="px-2 py-1 rounded-lg text-[10px] font-black bg-red-50 text-red-600 border border-red-100">{highCount} ↑</span>
            <span className="px-2 py-1 rounded-lg text-[10px] font-black bg-amber-50 text-amber-600 border border-amber-100">{medCount} ~</span>
            <span className="px-2 py-1 rounded-lg text-[10px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100">{lowCount} ↓</span>
          </div>
        </div>

        {/* Summary panel */}
        {showSummary && (
          <div className="flex-none px-4 py-3 bg-white border-b border-slate-100 flex items-center gap-6">
            <div dangerouslySetInnerHTML={{ __html: buildSummaryChart(allRows) }} />
            <div className="grid grid-cols-4 gap-3 flex-1">
              {([{label:t.riskHigh,val:highCount,bg:'#fef2f2',color:'#ef4444'},{label:t.riskMed,val:medCount,bg:'#fffbeb',color:'#f59e0b'},{label:t.riskLow,val:lowCount,bg:'#f0fdf4',color:'#22c55e'},{label:t.resolved,val:closedCount,bg:'#eff6ff',color:'#3b82f6'}]).map(s=>(
                <div key={s.label} className="text-center p-3 rounded-xl border" style={{background:s.bg,borderColor:s.color+'40'}}>
                  <div className="text-2xl font-black" style={{color:s.color}}>{s.val}</div>
                  <div className="text-xs text-slate-500 font-bold">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Table */}
        <div className="flex-1 overflow-auto bg-slate-50 p-4">
          {aiError&&<div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2 mb-3"><AlertTriangle size={12}/>{aiError}</div>}
          <div className="space-y-3">
            {displayRows.map((row, ri) => {
              const n = rpn(row); const rc = riskColor(n); const rb = riskBg(n);
              const rpnLoading = aiLoading && aiFieldKey === `${row.id}_rpn`;

              if (compactView) return (
                <div key={row.id} className="bg-white rounded-xl border border-slate-200 px-4 py-2.5 flex items-center gap-3 shadow-sm" style={{borderRight: `3px solid ${rc}`}}>
                  <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 font-black text-xs flex items-center justify-center shrink-0">{ri+1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-black text-slate-700 truncate">{row.step || '—'}</div>
                    <div className="text-xs text-slate-400 truncate">{row.failureMode || '—'}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-xs font-black shrink-0" style={{background:rb,color:rc}}>RPN {n}</span>
                  <select value={row.status} onChange={e=>updRow(row.id,'status',e.target.value)} className="text-xs px-2 py-1 rounded-lg border border-slate-200 font-black focus:outline-none" style={{color:statusColors[row.status]}}>
                    <option value="open">{t.statusOpen}</option>
                    <option value="in_progress">{t.statusInProgress}</option>
                    <option value="closed">{t.statusClosed}</option>
                  </select>
                  {allRows.length > 1 && <button type="button" onClick={()=>delRow(row.id)} className="p-1 text-red-300 hover:text-red-500"><Trash2 size={13}/></button>}
                </div>
              );

              return (
                <div key={row.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm" style={{borderRight:`4px solid ${rc}`}}>
                  <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 font-black text-sm flex items-center justify-center">{ri+1}</span>
                      <span className="font-black text-slate-600 text-sm">{lang==='ar'?'وضع الفشل':'Failure Mode'} #{ri+1}</span>
                      <span className="px-3 py-1 rounded-full text-xs font-black" style={{background:rb,color:rc}}>RPN: {n} — {n>=200?t.riskHigh:n>=100?t.riskMed:t.riskLow}</span>
                      {n >= 200 && <span className="text-xs font-black text-red-500 animate-pulse">⚠️ {t.criticalWarning}</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={()=>copyRow(row)} className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-black bg-slate-50 border border-slate-200 text-slate-500 hover:bg-slate-100">
                        <Copy size={11}/>{t.copyRow}
                      </button>
                      {allRows.length > 1 && <button type="button" onClick={()=>delRow(row.id)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-50"><Trash2 size={14}/></button>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    {([
                      {k:'step',       ar:'خطوة العملية',            en:'Process Step',         pAr:'مثال: إعداد الدواء في الصيدلية…',           pEn:'e.g. Preparing medication in pharmacy…'},
                      {k:'failureMode',ar:'وضع الفشل',               en:'Failure Mode',          pAr:'مثال: صرف جرعة خاطئة…',                    pEn:'e.g. Dispensing wrong dose…'},
                      {k:'effect',     ar:'الأثر المحتمل',            en:'Potential Effect',      pAr:'مثال: إلحاق الضرر بالمريض أو تأخر العلاج…', pEn:'e.g. Patient harm or delayed treatment…'},
                      {k:'cause',      ar:'السبب الجذري',             en:'Root Cause',            pAr:'مثال: عدم التحقق من هوية المريض…',          pEn:'e.g. Failure to verify patient identity…'},
                      {k:'controls',   ar:'الضوابط الحالية',          en:'Current Controls',      pAr:'مثال: مراجعة الوصفة من قِبل الصيدلاني…',   pEn:'e.g. Pharmacist prescription review…'},
                      {k:'actions',    ar:'الإجراءات التصحيحية',      en:'Corrective Actions',    pAr:'مثال: تدريب الكوادر وتحديث بروتوكول التحقق…',pEn:'e.g. Staff training & updated verification protocol…'},
                      {k:'responsible',ar:'المسؤول',                  en:'Responsible',           pAr:'الاسم والمنصب الوظيفي…',                   pEn:'Name & job title…'},
                    ] as {k:keyof FMEARow;ar:string;en:string;pAr:string;pEn:string}[]).map(f=>{
                      const fKey = `${row.id}_${f.k}`;
                      const isLoading = aiLoading && aiFieldKey === fKey;
                      return (
                        <div key={f.k} className={f.k==='controls'||f.k==='actions'?'col-span-2':''}>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-bold text-slate-500">{lang==='ar'?f.ar:f.en}</label>
                            <button type="button" onClick={()=>askAI(row,f.k,f.ar,f.en)} disabled={aiLoading}
                              className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-black bg-amber-50 border border-amber-200 text-amber-600 hover:bg-amber-100 disabled:opacity-40">
                              {isLoading?<Loader2 size={9} className="animate-spin"/>:<Sparkles size={9}/>}
                              {isLoading?(lang==='ar'?'يحلل…':'…'):t.aiSuggest}
                            </button>
                          </div>
                          <input value={(row as unknown as Record<string,string>)[f.k as string]||''} onChange={e=>updRow(row.id,f.k,e.target.value)}
                            placeholder={lang==='ar'?f.pAr:f.pEn}
                            dir={t.dir} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm placeholder:text-slate-300 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"/>
                        </div>
                      );
                    })}
                    <div>
                      <label className="text-xs font-bold text-slate-500 mb-1 block">{lang==='ar'?'الحالة':'Status'}</label>
                      <select value={row.status} onChange={e=>updRow(row.id,'status',e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-amber-400 font-black"
                        style={{color:statusColors[row.status]}}>
                        <option value="open">{t.statusOpen}</option>
                        <option value="in_progress">{t.statusInProgress}</option>
                        <option value="closed">{t.statusClosed}</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 mb-1 block">{t.deadlineLabel}</label>
                      <input type="date" value={row.deadline} onChange={e=>updRow(row.id,'deadline',e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-amber-400 transition-all"/>
                    </div>
                  </div>
                  {/* Scores row */}
                  <div className="flex items-center gap-4 justify-center p-3 rounded-xl bg-slate-50 border border-slate-100 flex-wrap">
                    {([{k:'severity',ar:'الخطورة (S)',en:'Severity (S)',c:'#ef4444'},{k:'occurrence',ar:'التكرار (O)',en:'Occurrence (O)',c:'#f59e0b'},{k:'detection',ar:'الكشف (D)',en:'Detection (D)',c:'#3b82f6'}] as const).map(s=>(
                      <div key={s.k} className="flex flex-col items-center gap-1">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-black" style={{color:s.c}}>{lang==='ar'?s.ar:s.en}</span>
                          <ScoreGuide scoreKey={s.k} lang={lang} color={s.c} />
                        </div>
                        <ScoreInput value={row[s.k]} onChange={v=>updRow(row.id,s.k,v)} color={s.c}/>
                      </div>
                    ))}
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-xs font-black text-slate-500">RPN</span>
                      <span className="text-2xl font-black" style={{color:rc}}>{n}</span>
                    </div>
                    <button type="button" onClick={()=>askAIRPN(row)} disabled={aiLoading||!row.failureMode}
                      className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl text-xs font-black bg-amber-50 border border-amber-200 text-amber-600 hover:bg-amber-100 disabled:opacity-40 transition-colors">
                      {rpnLoading?<Loader2 size={14} className="animate-spin"/>:<Sparkles size={14}/>}
                      {rpnLoading?(lang==='ar'?'يقيّم…':'Rating…'):t.aiRPN}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <button type="button" onClick={addRow}
            className="mt-3 w-full py-3 rounded-2xl border-2 border-dashed border-amber-200 text-amber-500 font-black text-sm hover:border-amber-400 hover:bg-amber-50 transition-all flex items-center justify-center gap-2">
            <Plus size={16}/>{t.addRow}
          </button>
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt?`${t.autoSave} ${savedAt.toLocaleTimeString(lang==='ar'?'ar-SA':'en-US',{hour:'2-digit',minute:'2-digit'})}`:t.autoSave}</span>
          <div className="flex gap-2">
            <button type="button" onClick={downloadCSV} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
              <Download size={14}/>{t.downloadCSV}
            </button>
            <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-red-500 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
              <Download size={15}/>{t.download}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
