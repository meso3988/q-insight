'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2 } from 'lucide-react';

type Lang = 'ar' | 'en';
type ReviewStatus = 'approved' | 'needs_revision' | 'pending' | 'rejected';
interface ReviewSection { id: string; section: string; currentContent: string; proposedChanges: string; rationale: string; status: ReviewStatus; }
interface PolicyData {
  policyName: string; policyCode: string; dept: string;
  issueDate: string; lastReview: string; nextReview: string;
  reviewPurpose: string;
  sections: ReviewSection[];
  complianceNotes: string; approvalChain: string; summary: string; recommendations: string;
}
export interface PolicyReviewTarget { id: string; nameAr: string; category: string; }
interface Props { template: PolicyReviewTarget; onClose: () => void; }

const statusColors: Record<ReviewStatus, string> = { approved: '#22c55e', needs_revision: '#f59e0b', pending: '#94a3b8', rejected: '#ef4444' };
const statusLabelsAr: Record<ReviewStatus, string> = { approved: 'معتمد', needs_revision: 'يحتاج تعديل', pending: 'قيد المراجعة', rejected: 'مرفوض' };
const statusLabelsEn: Record<ReviewStatus, string> = { approved: 'Approved', needs_revision: 'Needs Revision', pending: 'Pending', rejected: 'Rejected' };

const T = {
  ar: { dir: 'rtl' as const, title: 'مراجعة السياسات الذكية', badge: 'مدعوم بالذكاء الاصطناعي',
    policyNamePh: 'اسم السياسة…', policyCodePh: 'رقم الوثيقة…', deptPh: 'القسم / الإدارة…',
    issueDateLabel: 'تاريخ الإصدار', lastReviewLabel: 'آخر مراجعة', nextReviewLabel: 'المراجعة القادمة',
    reviewPurposeLabel: 'هدف المراجعة', reviewPurposePh: 'لماذا يتم مراجعة هذه السياسة الآن؟…',
    sectionsTitle: 'مراجعة أقسام السياسة',
    sectionLabel: 'القسم / البند', currentLabel: 'المحتوى الحالي', proposedLabel: 'التغييرات المقترحة',
    rationaleLabel: 'المبرر', statusLabel: 'الحالة',
    addSection: '+ إضافة قسم',
    complianceLabel: 'ملاحظات الامتثال التنظيمي', compliancePh: 'مدى توافق السياسة مع المعايير والتشريعات…',
    approvalLabel: 'سلسلة الاعتماد', approvalPh: 'المراجع — المعتمد — التاريخ…',
    summaryLabel: 'ملخص نتائج المراجعة', summaryPh: 'ما أبرز نتائج مراجعة السياسة؟…',
    recommendationsLabel: 'التوصيات الختامية', recommendationsPh: 'ما التوصيات النهائية بعد المراجعة؟…',
    aiSuggest: 'اقتراح ذكي', analyzing: 'يحلل…', download: 'تحميل تقرير المراجعة',
    autoSave: 'يُحفظ تلقائياً', aiError: 'تعذّر الاتصال بالذكاء الاصطناعي',
    org: 'Q-Insight للجودة الصحية', reportTitle: 'تقرير مراجعة السياسة',
  },
  en: { dir: 'ltr' as const, title: 'Smart Policy Review', badge: 'AI-Powered',
    policyNamePh: 'Policy name…', policyCodePh: 'Document code…', deptPh: 'Department…',
    issueDateLabel: 'Issue Date', lastReviewLabel: 'Last Review', nextReviewLabel: 'Next Review',
    reviewPurposeLabel: 'Review Purpose', reviewPurposePh: 'Why is this policy being reviewed now?…',
    sectionsTitle: 'Policy Sections Review',
    sectionLabel: 'Section / Clause', currentLabel: 'Current Content', proposedLabel: 'Proposed Changes',
    rationaleLabel: 'Rationale', statusLabel: 'Status',
    addSection: '+ Add Section',
    complianceLabel: 'Regulatory Compliance Notes', compliancePh: 'How well does the policy align with standards and regulations?…',
    approvalLabel: 'Approval Chain', approvalPh: 'Reviewer — Approver — Date…',
    summaryLabel: 'Review Findings Summary', summaryPh: 'Key findings from the policy review…',
    recommendationsLabel: 'Final Recommendations', recommendationsPh: 'Final recommendations after the review…',
    aiSuggest: 'AI Suggest', analyzing: 'Analyzing…', download: 'Download Review Report',
    autoSave: 'Auto-saved', aiError: 'Could not connect to AI — try again',
    org: 'Q-Insight Healthcare Quality', reportTitle: 'Policy Review Report',
  },
};

const blankSection = (): ReviewSection => ({ id: Date.now().toString() + Math.random(), section: '', currentContent: '', proposedChanges: '', rationale: '', status: 'pending' });
const blank = (): PolicyData => ({
  policyName: '', policyCode: '', dept: '', issueDate: '', lastReview: '', nextReview: '',
  reviewPurpose: '',
  sections: Array.from({ length: 3 }, blankSection),
  complianceNotes: '', approvalChain: '', summary: '', recommendations: '',
});

type MainField = 'reviewPurpose' | 'complianceNotes' | 'approvalChain' | 'summary' | 'recommendations';

export default function PolicyReviewModal({ template, onClose }: Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `policy_${template.id}`;
  const [data, setData] = useState<PolicyData>(() => { try { const s = localStorage.getItem(LS_KEY); return s ? JSON.parse(s) : blank(); } catch { return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiField, setAiField] = useState<string | null>(null);
  const [aiError, setAiError] = useState('');
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const save = useCallback((d: PolicyData) => { localStorage.setItem(LS_KEY, JSON.stringify(d)); setSavedAt(new Date()); }, [LS_KEY]);
  useEffect(() => { const id = setTimeout(() => save(data), 800); return () => clearTimeout(id); }, [data, save]);

  const updSection = (id: string, field: keyof ReviewSection, val: string) =>
    setData(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, [field]: val } : s) }));
  const addSection = () => setData(p => ({ ...p, sections: [...p.sections, blankSection()] }));
  const delSection = (id: string) => setData(p => ({ ...p, sections: p.sections.filter(s => s.id !== id) }));

  const validSections = data.sections.filter(s => s.section);
  const approvedCount = validSections.filter(s => s.status === 'approved').length;
  const needsRevisionCount = validSections.filter(s => s.status === 'needs_revision').length;

  const askAI = async (field: MainField) => {
    setAiLoading(true); setAiError(''); setAiField(field);
    const secStr = validSections.map(s => `"${s.section}": ${lang === 'ar' ? statusLabelsAr[s.status] : statusLabelsEn[s.status]}`).join(' | ');
    const fieldLabels: Record<MainField, string> = {
      reviewPurpose: lang === 'ar' ? 'هدف المراجعة' : 'Review Purpose',
      complianceNotes: lang === 'ar' ? 'ملاحظات الامتثال' : 'Compliance Notes',
      approvalChain: lang === 'ar' ? 'سلسلة الاعتماد' : 'Approval Chain',
      summary: lang === 'ar' ? 'ملخص المراجعة' : 'Review Summary',
      recommendations: lang === 'ar' ? 'التوصيات' : 'Recommendations',
    };
    const instr = lang === 'ar'
      ? `مراجعة السياسة "${data.policyName}" في "${data.dept}":\nالأقسام المراجعة: ${secStr}\nمعتمد: ${approvedCount}، يحتاج تعديل: ${needsRevisionCount}\naكتب محتوى احترافياً لقسم "${fieldLabels[field]}" في السياق الصحي. 3-5 جمل مباشرة.`
      : `Policy review for "${data.policyName}" in "${data.dept}":\nReviewed sections: ${secStr}\nApproved: ${approvedCount}, Needs revision: ${needsRevisionCount}\nWrite professional content for "${fieldLabels[field]}" in healthcare context. 3-5 direct sentences.`;
    try {
      const res = await fetch('/api/smart-template', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ templateType: 'Policy Review', fieldKey: field, fieldLabel: fieldLabels[field], language: lang, formData: { policyName: data.policyName, dept: data.dept }, instruction: instr }) });
      const json = await res.json(); if (!res.ok) throw new Error();
      setData(p => ({ ...p, [field]: json.suggestion || '' }));
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiField(null);
  };

  const askSectionAI = async (secId: string, secTitle: string, forField: 'proposedChanges' | 'rationale') => {
    setAiLoading(true); setAiError(''); setAiField(`${forField}_${secId}`);
    const fieldLabel = forField === 'proposedChanges' ? (lang === 'ar' ? 'التغييرات المقترحة' : 'Proposed Changes') : (lang === 'ar' ? 'المبرر' : 'Rationale');
    const instr = lang === 'ar'
      ? `في مراجعة السياسة "${data.policyName}" - القسم "${secTitle}":\naكتب ${fieldLabel} احترافياً. جمل مباشرة ومركزة.`
      : `In policy review "${data.policyName}" - section "${secTitle}":\nWrite professional ${fieldLabel}. Direct focused sentences.`;
    try {
      const res = await fetch('/api/smart-template', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ templateType: 'Policy Section', fieldKey: forField, fieldLabel, language: lang, formData: { policyName: data.policyName }, instruction: instr }) });
      const json = await res.json(); if (!res.ok) throw new Error();
      updSection(secId, forField, json.suggestion || '');
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiField(null);
  };

  const download = () => {
    save(data);
    const secRows = validSections.map(s => {
      const color = statusColors[s.status];
      const statusLabel = lang === 'ar' ? statusLabelsAr[s.status] : statusLabelsEn[s.status];
      return `<tr><td style="padding:8px 10px;border:1px solid #e2e8f0;font-weight:700">${s.section}</td><td style="padding:8px 10px;border:1px solid #e2e8f0;font-size:10px">${s.currentContent}</td><td style="padding:8px 10px;border:1px solid #e2e8f0;font-size:10px">${s.proposedChanges}</td><td style="padding:8px 10px;border:1px solid #e2e8f0;font-size:10px">${s.rationale}</td><td style="padding:8px 10px;border:1px solid #e2e8f0;text-align:center;font-weight:800;color:${color}">${statusLabel}</td></tr>`;
    }).join('');
    const html = `<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4 landscape;margin:11mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:14px;color:#1e293b;font-size:11px}
.hdr{background:linear-gradient(135deg,#be185d,#9d174d);color:#fff;padding:12px 18px;border-radius:8px;margin-bottom:12px;display:flex;justify-content:space-between}
h1{margin:0;font-size:15px;color:#fff}.org{font-size:9px;opacity:.8}
.meta{display:flex;gap:16px;margin-bottom:10px}
.meta-box{flex:1;padding:7px 10px;border-radius:8px;text-align:center;font-size:10px;font-weight:800;background:#f8fafc;border:1px solid #e2e8f0}
.stats{display:flex;gap:10px;margin-bottom:10px}
.stat-box{flex:1;padding:7px 10px;border-radius:8px;text-align:center;font-size:10px;font-weight:800}
th{background:#f1f5f9;padding:5px 8px;border:1px solid #cbd5e1;font-weight:800;font-size:9.5px}
.section-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px;margin-bottom:8px;font-size:10.5px}
.section-title{font-weight:800;color:#0f172a;margin-bottom:4px;font-size:11px}
.footer{margin-top:12px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.stat-box{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}: ${data.policyName}</h1></div><div style="font-size:9px;opacity:.8">${data.dept} | ${data.policyCode}</div></div>
<div class="meta">
<div class="meta-box">${t.issueDateLabel}<br><strong>${data.issueDate || '—'}</strong></div>
<div class="meta-box">${t.lastReviewLabel}<br><strong>${data.lastReview || '—'}</strong></div>
<div class="meta-box">${t.nextReviewLabel}<br><strong>${data.nextReview || '—'}</strong></div>
</div>
<div class="stats">
<div class="stat-box" style="background:#f0fdf4;color:#22c55e">${approvedCount}<br>${lang === 'ar' ? 'معتمد' : 'Approved'}</div>
<div class="stat-box" style="background:#fffbeb;color:#f59e0b">${needsRevisionCount}<br>${lang === 'ar' ? 'يحتاج تعديل' : 'Needs Revision'}</div>
<div class="stat-box" style="background:#f8fafc;color:#94a3b8">${validSections.filter(s => s.status === 'pending').length}<br>${lang === 'ar' ? 'قيد المراجعة' : 'Pending'}</div>
<div class="stat-box" style="background:#fef2f2;color:#ef4444">${validSections.filter(s => s.status === 'rejected').length}<br>${lang === 'ar' ? 'مرفوض' : 'Rejected'}</div>
</div>
${data.reviewPurpose ? `<div class="section-box"><div class="section-title">${t.reviewPurposeLabel}</div>${data.reviewPurpose}</div>` : ''}
<table style="width:100%;border-collapse:collapse;margin-bottom:10px"><thead><tr>
<th>${t.sectionLabel}</th><th>${t.currentLabel}</th><th>${t.proposedLabel}</th><th>${t.rationaleLabel}</th><th>${t.statusLabel}</th>
</tr></thead><tbody>${secRows}</tbody></table>
${data.complianceNotes ? `<div class="section-box"><div class="section-title">${t.complianceLabel}</div>${data.complianceNotes}</div>` : ''}
${data.summary ? `<div class="section-box"><div class="section-title">${t.summaryLabel}</div>${data.summary}</div>` : ''}
${data.recommendations ? `<div class="section-box" style="border-right:4px solid #be185d"><div class="section-title">⚡ ${t.recommendationsLabel}</div>${data.recommendations}</div>` : ''}
${data.approvalChain ? `<div class="section-box"><div class="section-title">${t.approvalLabel}</div>${data.approvalChain}</div>` : ''}
<div class="footer">${t.org} — ${t.reportTitle}</div>
<script>window.onload=function(){setTimeout(function(){window.print();},400);}</script></body></html>`;
    const win = window.open('', '_blank'); if (win) { win.document.write(html); win.document.close(); }
  };

  const mainFields: { key: MainField; label: string; ph: string }[] = [
    { key: 'reviewPurpose', label: t.reviewPurposeLabel, ph: t.reviewPurposePh },
    { key: 'complianceNotes', label: t.complianceLabel, ph: t.compliancePh },
    { key: 'summary', label: t.summaryLabel, ph: t.summaryPh },
    { key: 'recommendations', label: t.recommendationsLabel, ph: t.recommendationsPh },
    { key: 'approvalChain', label: t.approvalLabel, ph: t.approvalPh },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/40 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }} transition={{ type: 'spring', damping: 28, stiffness: 320 }}
        dir={t.dir} className="relative w-full max-w-6xl max-h-[93vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex-none p-5 bg-gradient-to-r from-rose-700 to-pink-700 text-white">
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
            <input value={data.policyName} onChange={e => setData(p => ({ ...p, policyName: e.target.value }))} placeholder={t.policyNamePh} dir={t.dir} className="col-span-2 px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none" />
            <div className="flex gap-2">
              <input value={data.policyCode} onChange={e => setData(p => ({ ...p, policyCode: e.target.value }))} placeholder={t.policyCodePh} className="flex-1 px-2 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-xs font-bold focus:outline-none" />
              <input value={data.dept} onChange={e => setData(p => ({ ...p, dept: e.target.value }))} placeholder={t.deptPh} className="flex-1 px-2 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-xs font-bold focus:outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {([['issueDate', t.issueDateLabel], ['lastReview', t.lastReviewLabel], ['nextReview', t.nextReviewLabel]] as const).map(([field, label]) => (
              <div key={field} className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-1.5 border border-white/20">
                <span className="text-xs text-white/70 shrink-0">{label}</span>
                <input type="date" value={data[field]} onChange={e => setData(p => ({ ...p, [field]: e.target.value }))} className="flex-1 bg-transparent text-white text-xs font-bold focus:outline-none" />
              </div>
            ))}
          </div>
          {validSections.length > 0 && (
            <div className="flex gap-3 mt-2 text-xs font-black">
              <span className="px-3 py-1 rounded-lg bg-white/15">✅ {approvedCount}</span>
              <span className="px-3 py-1 rounded-lg bg-white/15">⚠️ {needsRevisionCount}</span>
              <span className="px-3 py-1 rounded-lg bg-white/15">⬜ {validSections.filter(s => s.status === 'pending').length}</span>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {aiError && <div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12} />{aiError}</div>}

          {/* Sections table */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-black text-slate-700">📄 {t.sectionsTitle}</span>
              <button type="button" onClick={addSection} className="flex items-center gap-1 text-xs font-black text-rose-600 hover:text-rose-800"><Plus size={13} />{t.addSection}</button>
            </div>
            <div className="divide-y divide-slate-50">
              {data.sections.map(s => (
                <div key={s.id} className="p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <input value={s.section} onChange={e => updSection(s.id, 'section', e.target.value)} placeholder={t.sectionLabel} className="flex-1 text-sm font-bold px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:border-rose-400" />
                    <select value={s.status} onChange={e => updSection(s.id, 'status', e.target.value as ReviewStatus)} className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-white focus:outline-none font-bold" style={{ color: statusColors[s.status] }}>
                      {Object.entries(lang === 'ar' ? statusLabelsAr : statusLabelsEn).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    {data.sections.length > 1 && <button type="button" onClick={() => delSection(s.id)} className="p-1 text-red-300 hover:text-red-500"><Trash2 size={11} /></button>}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <textarea value={s.currentContent} onChange={e => updSection(s.id, 'currentContent', e.target.value)} placeholder={t.currentLabel} rows={2} className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 resize-none focus:outline-none focus:border-rose-400" />
                    <div className="relative">
                      <textarea value={s.proposedChanges} onChange={e => updSection(s.id, 'proposedChanges', e.target.value)} placeholder={t.proposedLabel} rows={2} className="w-full text-xs px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 resize-none focus:outline-none focus:border-rose-400" />
                      <button type="button" onClick={() => askSectionAI(s.id, s.section, 'proposedChanges')} disabled={aiLoading || !s.section} title={t.aiSuggest} className="absolute top-1 left-1 p-0.5 rounded bg-rose-50 border border-rose-200 text-rose-500 hover:bg-rose-100 disabled:opacity-30">
                        {aiLoading && aiField === `proposedChanges_${s.id}` ? <Loader2 size={9} className="animate-spin" /> : <Sparkles size={9} />}
                      </button>
                    </div>
                    <div className="relative">
                      <textarea value={s.rationale} onChange={e => updSection(s.id, 'rationale', e.target.value)} placeholder={t.rationaleLabel} rows={2} className="w-full text-xs px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 resize-none focus:outline-none focus:border-rose-400" />
                      <button type="button" onClick={() => askSectionAI(s.id, s.section, 'rationale')} disabled={aiLoading || !s.section} title={t.aiSuggest} className="absolute top-1 left-1 p-0.5 rounded bg-rose-50 border border-rose-200 text-rose-500 hover:bg-rose-100 disabled:opacity-30">
                        {aiLoading && aiField === `rationale_${s.id}` ? <Loader2 size={9} className="animate-spin" /> : <Sparkles size={9} />}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Main fields */}
          {mainFields.map(f => (
            <div key={f.key} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-black text-slate-700">{f.label}</label>
                <button type="button" onClick={() => askAI(f.key)} disabled={aiLoading || !data.policyName}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors disabled:opacity-50 bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100">
                  {aiLoading && aiField === f.key ? <><Loader2 size={10} className="animate-spin" />{t.analyzing}</> : <><Sparkles size={10} />{t.aiSuggest}</>}
                </button>
              </div>
              <textarea value={data[f.key]} onChange={e => setData(p => ({ ...p, [f.key]: e.target.value }))} dir={t.dir} rows={2}
                placeholder={f.ph}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition-all" />
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt ? `${t.autoSave} ${savedAt.toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}` : t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-700 to-pink-700 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15} />{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
