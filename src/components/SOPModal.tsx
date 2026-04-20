'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

type Lang = 'ar' | 'en';
interface SOPStep { id: string; title: string; details: string; responsible: string; }
interface SOPData {
  title: string; code: string; dept: string; scope: string;
  objectives: string; definitions: string; responsibilities: string;
  steps: SOPStep[];
  relatedDocs: string; revHistory: string;
}
export interface SOPTarget { id: string; nameAr: string; category: string; }
interface Props { template: SOPTarget; onClose: () => void; }

const T = {
  ar: { dir: 'rtl' as const, title: 'قالب الإجراء التشغيلي الذكي', badge: 'مدعوم بالذكاء الاصطناعي',
    titlePh: 'عنوان الإجراء…', codePh: 'رقم الوثيقة…', deptPh: 'القسم / الإدارة…',
    scopeLabel: 'نطاق التطبيق', scopePh: 'من يطبق هذا الإجراء وأين…',
    objectivesLabel: 'أهداف الإجراء', objectivesPh: 'ما الهدف من هذا الإجراء؟…',
    definitionsLabel: 'التعريفات والمصطلحات', definitionsPh: 'تعريف المصطلحات الواردة في الإجراء…',
    responsibilitiesLabel: 'المسؤوليات', responsibilitiesPh: 'من المسؤول عن تطبيق هذا الإجراء؟…',
    stepsTitle: 'خطوات الإجراء', stepTitle: 'عنوان الخطوة', stepDetails: 'تفاصيل الخطوة',
    stepResponsible: 'المسؤول', addStep: '+ إضافة خطوة',
    relatedDocsLabel: 'الوثائق ذات الصلة', relatedDocsPh: 'قائمة الوثائق والسياسات المرتبطة…',
    revHistoryLabel: 'سجل المراجعات', revHistoryPh: 'التاريخ — الإصدار — التغييرات — المراجع…',
    aiSuggest: 'اقتراح ذكي', analyzing: 'يحلل…', download: 'تحميل الإجراء',
    autoSave: 'يُحفظ تلقائياً', aiError: 'تعذّر الاتصال بالذكاء الاصطناعي',
    org: 'Q-Insight للجودة الصحية', reportTitle: 'الإجراء التشغيلي الموحد (SOP)',
    step: 'الخطوة',
  },
  en: { dir: 'ltr' as const, title: 'Smart SOP Template', badge: 'AI-Powered',
    titlePh: 'Procedure title…', codePh: 'Document code…', deptPh: 'Department…',
    scopeLabel: 'Scope', scopePh: 'Who applies this procedure and where…',
    objectivesLabel: 'Objectives', objectivesPh: 'What is the purpose of this procedure?…',
    definitionsLabel: 'Definitions & Terms', definitionsPh: 'Define terms used in this procedure…',
    responsibilitiesLabel: 'Responsibilities', responsibilitiesPh: 'Who is responsible for implementing this procedure?…',
    stepsTitle: 'Procedure Steps', stepTitle: 'Step Title', stepDetails: 'Step Details',
    stepResponsible: 'Responsible', addStep: '+ Add Step',
    relatedDocsLabel: 'Related Documents', relatedDocsPh: 'List related policies and documents…',
    revHistoryLabel: 'Revision History', revHistoryPh: 'Date — Version — Changes — Reviewer…',
    aiSuggest: 'AI Suggest', analyzing: 'Analyzing…', download: 'Download SOP',
    autoSave: 'Auto-saved', aiError: 'Could not connect to AI — try again',
    org: 'Q-Insight Healthcare Quality', reportTitle: 'Standard Operating Procedure (SOP)',
    step: 'Step',
  },
};

const blankStep = (): SOPStep => ({ id: Date.now().toString() + Math.random(), title: '', details: '', responsible: '' });
const blank = (): SOPData => ({
  title: '', code: '', dept: '', scope: '', objectives: '', definitions: '', responsibilities: '',
  steps: Array.from({ length: 4 }, blankStep),
  relatedDocs: '', revHistory: '',
});

type TextField = 'scope' | 'objectives' | 'definitions' | 'responsibilities' | 'relatedDocs' | 'revHistory';

export default function SOPModal({ template, onClose }: Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `sop_${template.id}`;
  const [data, setData] = useState<SOPData>(() => { try { const s = localStorage.getItem(LS_KEY); return s ? JSON.parse(s) : blank(); } catch { return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiField, setAiField] = useState<string | null>(null);
  const [aiError, setAiError] = useState('');
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  const save = useCallback((d: SOPData) => { localStorage.setItem(LS_KEY, JSON.stringify(d)); setSavedAt(new Date()); }, [LS_KEY]);
  useEffect(() => { const id = setTimeout(() => save(data), 800); return () => clearTimeout(id); }, [data, save]);

  const updStep = (id: string, field: keyof SOPStep, val: string) =>
    setData(p => ({ ...p, steps: p.steps.map(s => s.id === id ? { ...s, [field]: val } : s) }));
  const addStep = () => { const s = blankStep(); setData(p => ({ ...p, steps: [...p.steps, s] })); setExpandedStep(s.id); };
  const delStep = (id: string) => setData(p => ({ ...p, steps: p.steps.filter(s => s.id !== id) }));

  const askAI = async (field: TextField) => {
    setAiLoading(true); setAiError(''); setAiField(field);
    const fieldLabels: Record<TextField, string> = {
      scope: lang === 'ar' ? 'نطاق التطبيق' : 'Scope',
      objectives: lang === 'ar' ? 'الأهداف' : 'Objectives',
      definitions: lang === 'ar' ? 'التعريفات' : 'Definitions',
      responsibilities: lang === 'ar' ? 'المسؤوليات' : 'Responsibilities',
      relatedDocs: lang === 'ar' ? 'الوثائق ذات الصلة' : 'Related Documents',
      revHistory: lang === 'ar' ? 'سجل المراجعات' : 'Revision History',
    };
    const instr = lang === 'ar'
      ? `للإجراء التشغيلي "${data.title}" في "${data.dept}":\nاكتب محتوى احترافياً لقسم "${fieldLabels[field]}" مناسباً للسياق الصحي. 3-5 جمل مباشرة ومنظمة.`
      : `For SOP "${data.title}" in "${data.dept}":\nWrite professional content for the "${fieldLabels[field]}" section suitable for healthcare context. 3-5 direct structured sentences.`;
    try {
      const res = await fetch('/api/smart-template', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ templateType: 'SOP', fieldKey: field, fieldLabel: fieldLabels[field], language: lang, formData: { title: data.title, dept: data.dept }, instruction: instr }) });
      const json = await res.json(); if (!res.ok) throw new Error();
      setData(p => ({ ...p, [field]: json.suggestion || '' }));
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiField(null);
  };

  const askStepAI = async (stepId: string, stepTitle: string) => {
    setAiLoading(true); setAiError(''); setAiField(`step_${stepId}`);
    const instr = lang === 'ar'
      ? `في إجراء "${data.title}": اكتب تفاصيل واضحة وعملية لخطوة "${stepTitle}" في السياق الصحي. فقرات قصيرة ومرتبة.`
      : `In SOP "${data.title}": Write clear practical details for the step "${stepTitle}" in healthcare context. Short organized paragraphs.`;
    try {
      const res = await fetch('/api/smart-template', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ templateType: 'SOP Step', fieldKey: 'stepDetails', fieldLabel: stepTitle, language: lang, formData: { sopTitle: data.title }, instruction: instr }) });
      const json = await res.json(); if (!res.ok) throw new Error();
      updStep(stepId, 'details', json.suggestion || '');
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiField(null);
  };

  const download = () => {
    save(data);
    const stepsHTML = data.steps.map((s, i) => `
<div style="margin-bottom:12px;padding:10px 14px;border:1px solid #e2e8f0;border-radius:8px;border-right:4px solid #7c3aed">
  <div style="font-weight:800;color:#7c3aed;margin-bottom:6px;font-size:12px">${t.step} ${i + 1}: ${s.title}</div>
  ${s.responsible ? `<div style="font-size:10px;color:#94a3b8;margin-bottom:6px">👤 ${s.responsible}</div>` : ''}
  <div style="font-size:11px;color:#475569;white-space:pre-wrap">${s.details}</div>
</div>`).join('');
    const html = `<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4;margin:14mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:0;color:#1e293b;font-size:11px}
.hdr{background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;padding:16px 20px;margin-bottom:14px}
h1{margin:0 0 4px 0;font-size:17px;color:#fff}.code{font-size:10px;opacity:.7}
.meta{display:flex;gap:20px;font-size:10px;opacity:.8;margin-top:8px}
.section{margin-bottom:14px;padding:10px 14px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0}
.section-title{font-weight:800;color:#0f172a;font-size:12px;margin-bottom:6px;padding-bottom:4px;border-bottom:2px solid #e2e8f0}
.section-body{font-size:11px;color:#475569;white-space:pre-wrap}
.footer{margin-top:20px;font-size:9px;color:#94a3b8;text-align:center;border-top:1px solid #e2e8f0;padding-top:8px}
@media print{.hdr{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr">
  <div class="code">${t.org} | ${data.code}</div>
  <h1>${data.title}</h1>
  <div class="meta"><span>📂 ${data.dept}</span><span>📅 ${new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span></div>
</div>
${data.scope ? `<div class="section"><div class="section-title">${t.scopeLabel}</div><div class="section-body">${data.scope}</div></div>` : ''}
${data.objectives ? `<div class="section"><div class="section-title">${t.objectivesLabel}</div><div class="section-body">${data.objectives}</div></div>` : ''}
${data.definitions ? `<div class="section"><div class="section-title">${t.definitionsLabel}</div><div class="section-body">${data.definitions}</div></div>` : ''}
${data.responsibilities ? `<div class="section"><div class="section-title">${t.responsibilitiesLabel}</div><div class="section-body">${data.responsibilities}</div></div>` : ''}
${data.steps.filter(s => s.title).length > 0 ? `<div class="section"><div class="section-title">📋 ${t.stepsTitle}</div>${stepsHTML}</div>` : ''}
${data.relatedDocs ? `<div class="section"><div class="section-title">${t.relatedDocsLabel}</div><div class="section-body">${data.relatedDocs}</div></div>` : ''}
${data.revHistory ? `<div class="section"><div class="section-title">${t.revHistoryLabel}</div><div class="section-body">${data.revHistory}</div></div>` : ''}
<div class="footer">${t.org} — ${t.reportTitle}</div>
<script>window.onload=function(){setTimeout(function(){window.print();},400);}</script></body></html>`;
    const win = window.open('', '_blank'); if (win) { win.document.write(html); win.document.close(); }
  };

  const fields: { key: TextField; label: string; ph: string }[] = [
    { key: 'scope', label: t.scopeLabel, ph: t.scopePh },
    { key: 'objectives', label: t.objectivesLabel, ph: t.objectivesPh },
    { key: 'definitions', label: t.definitionsLabel, ph: t.definitionsPh },
    { key: 'responsibilities', label: t.responsibilitiesLabel, ph: t.responsibilitiesPh },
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
          <div className="grid grid-cols-3 gap-2 mt-3">
            <input value={data.title} onChange={e => setData(p => ({ ...p, title: e.target.value }))} placeholder={t.titlePh} dir={t.dir} className="col-span-2 px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
            <div className="flex gap-2">
              <input value={data.code} onChange={e => setData(p => ({ ...p, code: e.target.value }))} placeholder={t.codePh} className="flex-1 px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-xs font-bold focus:outline-none" />
              <input value={data.dept} onChange={e => setData(p => ({ ...p, dept: e.target.value }))} placeholder={t.deptPh} className="flex-1 px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-xs font-bold focus:outline-none" />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {aiError && <div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12} />{aiError}</div>}

          {/* Section fields */}
          {fields.map(f => (
            <div key={f.key} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-black text-slate-700">{f.label}</label>
                <button type="button" onClick={() => askAI(f.key)} disabled={aiLoading || !data.title}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors disabled:opacity-50 bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-100">
                  {aiLoading && aiField === f.key ? <><Loader2 size={10} className="animate-spin" />{t.analyzing}</> : <><Sparkles size={10} />{t.aiSuggest}</>}
                </button>
              </div>
              <textarea value={data[f.key]} onChange={e => setData(p => ({ ...p, [f.key]: e.target.value }))} dir={t.dir} rows={2}
                placeholder={f.ph}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
            </div>
          ))}

          {/* Steps */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-black text-slate-700">📋 {t.stepsTitle}</span>
              <button type="button" onClick={addStep} className="flex items-center gap-1 text-xs font-black text-indigo-600 hover:text-indigo-800"><Plus size={13} />{t.addStep}</button>
            </div>
            <div className="divide-y divide-slate-50 p-2 space-y-1">
              {data.steps.map((s, i) => (
                <div key={s.id} className="rounded-xl border border-slate-100 overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 cursor-pointer" onClick={() => setExpandedStep(expandedStep === s.id ? null : s.id)}>
                    <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-xs font-black flex items-center justify-center shrink-0">{i + 1}</span>
                    <input value={s.title} onChange={e => { e.stopPropagation(); updStep(s.id, 'title', e.target.value); }} onClick={e => e.stopPropagation()} placeholder={t.stepTitle} className="flex-1 text-sm font-bold bg-transparent focus:outline-none text-slate-700" />
                    <input value={s.responsible} onChange={e => { e.stopPropagation(); updStep(s.id, 'responsible', e.target.value); }} onClick={e => e.stopPropagation()} placeholder={t.stepResponsible} className="w-28 text-xs px-2 py-0.5 rounded-lg border border-slate-200 bg-white focus:outline-none" />
                    {data.steps.length > 1 && <button type="button" onClick={e => { e.stopPropagation(); delStep(s.id); }} className="p-0.5 text-red-300 hover:text-red-500"><Trash2 size={11} /></button>}
                    {expandedStep === s.id ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
                  </div>
                  {expandedStep === s.id && (
                    <div className="p-3 border-t border-slate-100">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-slate-500 font-bold">{t.stepDetails}</span>
                        <button type="button" onClick={() => askStepAI(s.id, s.title)} disabled={aiLoading || !s.title}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-black bg-indigo-50 border border-indigo-200 text-indigo-600 hover:bg-indigo-100 disabled:opacity-50">
                          {aiLoading && aiField === `step_${s.id}` ? <><Loader2 size={9} className="animate-spin" />{t.analyzing}</> : <><Sparkles size={9} />{t.aiSuggest}</>}
                        </button>
                      </div>
                      <textarea value={s.details} onChange={e => updStep(s.id, 'details', e.target.value)} dir={t.dir} rows={3}
                        placeholder={t.stepDetails}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-indigo-400 transition-all" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Related Docs + Revision History */}
          {(['relatedDocs', 'revHistory'] as const).map(f => (
            <div key={f} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-black text-slate-700">{f === 'relatedDocs' ? t.relatedDocsLabel : t.revHistoryLabel}</label>
                <button type="button" onClick={() => askAI(f)} disabled={aiLoading || !data.title}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors disabled:opacity-50 bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-100">
                  {aiLoading && aiField === f ? <><Loader2 size={10} className="animate-spin" />{t.analyzing}</> : <><Sparkles size={10} />{t.aiSuggest}</>}
                </button>
              </div>
              <textarea value={data[f]} onChange={e => setData(p => ({ ...p, [f]: e.target.value }))} dir={t.dir} rows={2}
                placeholder={f === 'relatedDocs' ? t.relatedDocsPh : t.revHistoryPh}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-indigo-400 transition-all" />
            </div>
          ))}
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
