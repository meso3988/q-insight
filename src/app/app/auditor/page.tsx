'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileSearch, Upload, CheckCircle, AlertTriangle, Clock,
  ChevronDown, Plus, Trash2, BookOpen, X, Loader2,
  ShieldCheck, Sparkles, FolderOpen, ChevronRight, FileText,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { GlassCard, ComplianceRing, RiskIndicator } from '@/components/ui';

// ─── Types ────────────────────────────────────────────────────────────────────
interface ReferenceDoc {
  id: string;
  name: string;
  category: string;
  addedAt: string;
}

interface Gap {
  standard: string;
  description: string;
  severity: string;
  suggestion: string;
}

interface AnalysisResult {
  complianceScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  gaps: Gap[];
  strengths: string[];
  recommendations: string[];
}

interface HistoryEntry {
  id: string;
  docName: string;
  refDocName: string;
  category: string;
  result: AnalysisResult;
  date: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { id: 'patient_safety', label: 'سلامة المرضى',   icon: '🛡️' },
  { id: 'accreditation',  label: 'الاعتماد',        icon: '🏥' },
  { id: 'risk',           label: 'إدارة المخاطر',   icon: '⚠️' },
  { id: 'charters',       label: 'إدارة المواثيق',  icon: '�' },
  { id: 'committees',     label: 'اللجان',           icon: '👥' },
];

const LS_REF = 'q_insight_ref_docs';
const LS_HIST = 'q_insight_audit_hist';
const btnBase = 'flex items-center gap-2 px-4 py-2.5 rounded-2xl font-black text-sm transition-all disabled:opacity-40';

// ─── AI Helpers ───────────────────────────────────────────────────────────────
async function callAI(instruction: string): Promise<string> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 55000);
  try {
    const res = await fetch('/api/smart-template', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ instruction, language: 'ar' }),
      signal: ctrl.signal,
    });
    clearTimeout(t);
    const d = await res.json();
    return d.result || '';
  } catch (e) { clearTimeout(t); throw e; }
}

function parseResult(raw: string): AnalysisResult | null {
  try {
    const clean = raw.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
    const s = clean.indexOf('{'), e = clean.lastIndexOf('}');
    if (s === -1 || e === -1) return null;
    return JSON.parse(clean.slice(s, e + 1)) as AnalysisResult;
  } catch { return null; }
}

const riskColor: Record<string, string> = {
  low: 'text-emerald-400', medium: 'text-amber-400',
  high: 'text-orange-400', critical: 'text-rose-400',
};
const riskBg: Record<string, string> = {
  low: 'bg-emerald-500/10 border-emerald-500/20', medium: 'bg-amber-500/10 border-amber-500/20',
  high: 'bg-orange-500/10 border-orange-500/20', critical: 'bg-rose-500/10 border-rose-500/20',
};
const riskLabel: Record<string, string> = {
  low: 'مخاطر منخفضة', medium: 'مخاطر متوسطة',
  high: 'مخاطر عالية', critical: 'مخاطر حرجة',
};
const sevColor: Record<string, string> = {
  low: 'text-emerald-400 bg-emerald-500/10',
  medium: 'text-amber-400 bg-amber-500/10',
  high: 'text-rose-400 bg-rose-500/10',
};

export default function DocumentAuditorPage() {
  const [activeTab, setActiveTab] = useState<'upload' | 'references' | 'history'>('upload');

  // ── Reference docs ──────────────────────────────────────────────
  const [refDocs, setRefDocs]     = useState<ReferenceDoc[]>([]);
  const [newDocName, setNewDocName] = useState('');
  const [newDocCat,  setNewDocCat]  = useState(CATEGORIES[0].id);
  const [openCat,    setOpenCat]    = useState<string | null>(null);

  // ── Upload / compare flow ────────────────────────────────────────
  const [step,        setStep]       = useState<1 | 2 | 3>(1);
  const [fileName,    setFileName]   = useState('');
  const [docContent,  setDocContent] = useState('');
  const [selCat,      setSelCat]     = useState('');
  const [selRef,      setSelRef]     = useState<ReferenceDoc | null>(null);
  const [analyzing,   setAnalyzing]  = useState(false);
  const [result,      setResult]     = useState<AnalysisResult | null>(null);
  const [aiError,     setAiError]    = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // ── History ──────────────────────────────────────────────────────
  const [history,     setHistory]    = useState<HistoryEntry[]>([]);
  const [selHistory,  setSelHistory] = useState<HistoryEntry | null>(null);

  useEffect(() => {
    try { setRefDocs(JSON.parse(localStorage.getItem(LS_REF) || '[]')); }  catch {}
    try { setHistory(JSON.parse(localStorage.getItem(LS_HIST) || '[]')); } catch {}
  }, []);

  // ── Helpers ──────────────────────────────────────────────────────
  const saveRefs = (docs: ReferenceDoc[]) => {
    setRefDocs(docs);
    localStorage.setItem(LS_REF, JSON.stringify(docs));
  };

  const addRef = () => {
    if (!newDocName.trim()) return;
    saveRefs([...refDocs, { id: Date.now().toString(), name: newDocName.trim(), category: newDocCat, addedAt: new Date().toISOString() }]);
    setNewDocName('');
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = ev => setDocContent(ev.target?.result as string || '');
      reader.readAsText(file, 'utf-8');
    }
    e.target.value = '';
  };

  const handleCompare = async () => {
    if (!selRef) return;
    setAnalyzing(true); setAiError(null);
    const catLabel = CATEGORIES.find(c => c.id === selCat)?.label || selCat;
    const contentPart = docContent.trim()
      ? `\n\nمحتوى الوثيقة المُحمَّلة:\n---\n${docContent.slice(0, 3500)}\n---`
      : `\n\nاسم الوثيقة المُحمَّلة: "${fileName}"`;
    const instr = `أنت خبير اعتماد صحي. قارن الوثيقة التالية بالوثيقة المرجعية "${selRef.name}" من قسم "${catLabel}" وفق معايير CBAHI وJCI.${contentPart}

أجب بـ JSON فقط بدون أي نص خارجه:
{"complianceScore":رقم_0_إلى_100,"riskLevel":"low|medium|high|critical","gaps":[{"standard":"كود","description":"وصف الفجوة","severity":"low|medium|high","suggestion":"اقتراح"}],"strengths":["نقطة قوة"],"recommendations":["توصية"]}`;
    try {
      const raw = await callAI(instr);
      const parsed = parseResult(raw);
      if (parsed) {
        setResult(parsed); setStep(3);
        const entry: HistoryEntry = { id: Date.now().toString(), docName: fileName || 'وثيقة غير مسماة', refDocName: selRef.name, category: catLabel, result: parsed, date: new Date().toISOString() };
        const h = [entry, ...history].slice(0, 50);
        setHistory(h); localStorage.setItem(LS_HIST, JSON.stringify(h));
      } else { setAiError('تعذّر تحليل الرد — حاول مجدداً.'); }
    } catch (e: unknown) {
      setAiError(e instanceof Error && e.name === 'AbortError' ? 'انتهت مهلة الاتصال — حاول مرة أخرى.' : 'خطأ في الاتصال بالذكاء الاصطناعي.');
    }
    setAnalyzing(false);
  };

  const resetFlow = () => { setStep(1); setFileName(''); setDocContent(''); setSelCat(''); setSelRef(null); setResult(null); setAiError(null); };

  const catDocsForSel = refDocs.filter(d => d.category === selCat);
  const tabCls = (t: typeof activeTab) => cn('flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm transition-all whitespace-nowrap', activeTab === t ? 'bg-indigo-500 text-white' : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10');

  return (
    <div className="space-y-8 p-6 max-w-5xl mx-auto">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">مدقق الوثائق</h1>
        <p className="text-white/50 text-sm mt-1">مقارنة ذكية للوثائق بالمراجع المعتمدة وفق CBAHI · JCI</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-3 flex-wrap">
        <button onClick={() => setActiveTab('upload')} className={tabCls('upload')}><Upload size={16}/> تحميل ومقارنة</button>
        <button onClick={() => setActiveTab('references')} className={tabCls('references')}><BookOpen size={16}/> الوثائق المرجعية <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-full">{refDocs.length}</span></button>
        <button onClick={() => setActiveTab('history')} className={tabCls('history')}><Clock size={16}/> سجل التدقيق <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-full">{history.length}</span></button>
      </div>

      <AnimatePresence mode="wait">

        {/* ══════════════ TAB 1 — UPLOAD & COMPARE ══════════════ */}
        {activeTab === 'upload' && (
          <motion.div key="upload" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="space-y-6">

            {/* Step indicator */}
            <div className="flex items-center gap-3">
              {[{ n: 1, label: 'رفع الوثيقة' }, { n: 2, label: 'اختيار المرجع' }, { n: 3, label: 'النتيجة' }].map(({ n, label }) => (
                <div key={n} className="flex items-center gap-2">
                  <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all', step >= n ? 'bg-indigo-500 text-white' : 'bg-white/10 text-white/40')}>{step > n ? <CheckCircle size={14}/> : n}</div>
                  <span className={cn('text-xs font-bold hidden sm:block', step >= n ? 'text-white' : 'text-white/30')}>{label}</span>
                  {n < 3 && <ChevronRight size={14} className="text-white/20"/>}
                </div>
              ))}
              {step > 1 && <button onClick={resetFlow} className="mr-auto text-xs text-white/30 hover:text-white flex items-center gap-1 transition-colors"><X size={12}/> إعادة</button>}
            </div>

            {/* STEP 1 */}
            {step === 1 && (
              <GlassCard className="p-8 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center"><Upload size={22} className="text-indigo-400"/></div>
                  <div><h2 className="text-lg font-black text-white">رفع وثيقتك</h2><p className="text-white/40 text-xs">PDF · DOC · DOCX · TXT</p></div>
                </div>

                {/* File picker */}
                <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" className="hidden" onChange={onFileChange}/>
                <button onClick={() => fileRef.current?.click()}
                  className={cn('w-full py-10 rounded-2xl border-2 border-dashed flex flex-col items-center gap-3 transition-all', fileName ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-white/15 hover:border-white/30 bg-white/[0.02]')}>
                  {fileName ? (
                    <>
                      <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center"><FileText size={24} className="text-indigo-400"/></div>
                      <span className="text-white font-black text-sm">{fileName}</span>
                      <span className="text-indigo-400 text-xs font-bold">اضغط لتغيير الملف</span>
                    </>
                  ) : (
                    <>
                      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center"><FolderOpen size={28} className="text-white/30"/></div>
                      <span className="text-white/50 font-bold text-sm">اسحب الملف هنا أو اضغط للاختيار</span>
                    </>
                  )}
                </button>

                {/* Optional paste */}
                <div>
                  <label className="text-xs font-black text-white/40 uppercase tracking-widest mb-2 block">أو الصق نص الوثيقة مباشرة (اختياري — يرفع دقة التحليل)</label>
                  <textarea value={docContent} onChange={e => setDocContent(e.target.value)} rows={5} dir="rtl"
                    placeholder="الصق محتوى الوثيقة هنا…"
                    className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"/>
                </div>

                <button onClick={() => setStep(2)} disabled={!fileName && !docContent.trim()}
                  className={cn(btnBase, 'w-full justify-center bg-indigo-500 text-white hover:bg-indigo-600 disabled:opacity-40')}>
                  <ChevronRight size={16}/> التالي — اختيار الوثيقة المرجعية
                </button>
              </GlassCard>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <GlassCard className="p-8 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center"><BookOpen size={22} className="text-violet-400"/></div>
                  <div><h2 className="text-lg font-black text-white">اختر القسم والوثيقة المرجعية</h2><p className="text-white/40 text-xs">سيقارن الذكاء وثيقتك بها</p></div>
                </div>

                {/* Category grid */}
                <div>
                  <label className="text-xs font-black text-white/40 uppercase tracking-widest mb-3 block">القسم</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {CATEGORIES.map(cat => (
                      <button key={cat.id} onClick={() => { setSelCat(cat.id); setSelRef(null); }}
                        className={cn('flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-black border transition-all', selCat === cat.id ? 'bg-violet-500/20 border-violet-500/40 text-violet-300' : 'bg-white/5 border-white/10 text-white/50 hover:border-white/25 hover:text-white')}>
                        <span>{cat.icon}</span><span>{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reference docs list */}
                {selCat && (
                  <div>
                    <label className="text-xs font-black text-white/40 uppercase tracking-widest mb-3 block">الوثائق المرجعية في هذا القسم</label>
                    {catDocsForSel.length === 0 ? (
                      <div className="py-8 text-center rounded-2xl border border-dashed border-white/10">
                        <BookOpen size={28} className="mx-auto text-white/20 mb-2"/>
                        <p className="text-white/30 text-xs font-bold">لا توجد وثائق مرجعية في هذا القسم بعد</p>
                        <button onClick={() => setActiveTab('references')} className="mt-2 text-indigo-400 text-xs font-black hover:underline">أضف وثيقة مرجعية ←</button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {catDocsForSel.map(doc => (
                          <button key={doc.id} onClick={() => setSelRef(doc)}
                            className={cn('w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-right transition-all', selRef?.id === doc.id ? 'bg-indigo-500/15 border-indigo-500/40 text-white' : 'bg-white/[0.03] border-white/8 text-white/60 hover:border-white/20 hover:text-white')}>
                            <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all', selRef?.id === doc.id ? 'border-indigo-400 bg-indigo-500' : 'border-white/20')}>
                              {selRef?.id === doc.id && <CheckCircle size={10} className="text-white"/>}
                            </div>
                            <FileText size={14} className="shrink-0"/>
                            <span className="font-bold text-sm flex-1 text-right">{doc.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <AnimatePresence>
                  {aiError && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-bold">
                      ⚠️ {aiError}
                    </motion.div>
                  )}
                </AnimatePresence>

                <button onClick={handleCompare} disabled={!selRef || analyzing}
                  className={cn(btnBase, 'w-full justify-center bg-indigo-500 text-white hover:bg-indigo-600 disabled:opacity-40')}>
                  {analyzing ? <><Loader2 size={16} className="animate-spin"/> جارٍ التحليل…</> : <><Sparkles size={16}/> بدء المقارنة بالذكاء الاصطناعي</>}
                </button>
              </GlassCard>
            )}

            {/* STEP 3 — Results */}
            {step === 3 && result && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">

                {/* Score header */}
                <GlassCard className="p-8">
                  <div className="flex flex-col sm:flex-row items-center gap-8">
                    <ComplianceRing score={result.complianceScore} size="lg"/>
                    <div className="flex-1 space-y-3 text-center sm:text-right">
                      <h2 className="text-2xl font-black text-white">نتيجة مقارنة الوثيقة</h2>
                      <p className="text-white/50 text-sm"><span className="font-bold text-white/80">{fileName || 'وثيقتك'}</span> مقارنةً بـ <span className="font-bold text-indigo-300">{selRef?.name}</span></p>
                      <div className={cn('inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-black', riskBg[result.riskLevel])}>
                        <ShieldCheck size={14} className={riskColor[result.riskLevel]}/>
                        <span className={riskColor[result.riskLevel]}>{riskLabel[result.riskLevel]}</span>
                      </div>
                    </div>
                  </div>
                </GlassCard>

                <div className="grid md:grid-cols-2 gap-5">
                  {/* Gaps */}
                  <GlassCard className="p-6 space-y-4">
                    <h3 className="flex items-center gap-2 font-black text-white"><AlertTriangle size={16} className="text-amber-400"/> الفجوات ({result.gaps.length})</h3>
                    {result.gaps.length === 0 ? (
                      <p className="text-emerald-400 text-sm font-bold flex items-center gap-2"><CheckCircle size={14}/> لا توجد فجوات</p>
                    ) : result.gaps.map((g, i) => (
                      <div key={i} className="p-4 rounded-2xl bg-white/[0.03] border border-white/8 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-300">{g.standard}</span>
                          <span className={cn('text-[10px] font-black px-2 py-0.5 rounded-lg', sevColor[g.severity] || sevColor.medium)}>{g.severity === 'high' ? 'عالية' : g.severity === 'medium' ? 'متوسطة' : 'منخفضة'}</span>
                        </div>
                        <p className="text-white/80 text-xs leading-relaxed">{g.description}</p>
                        <p className="text-indigo-300 text-xs font-bold">💡 {g.suggestion}</p>
                      </div>
                    ))}
                  </GlassCard>

                  <div className="space-y-5">
                    {/* Strengths */}
                    <GlassCard className="p-6 space-y-3">
                      <h3 className="flex items-center gap-2 font-black text-white"><CheckCircle size={16} className="text-emerald-400"/> نقاط القوة</h3>
                      {result.strengths.map((s, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm text-white/70">
                          <span className="text-emerald-400 mt-0.5 shrink-0">✓</span>{s}
                        </div>
                      ))}
                    </GlassCard>

                    {/* Recommendations */}
                    <GlassCard className="p-6 space-y-3">
                      <h3 className="flex items-center gap-2 font-black text-white"><Sparkles size={16} className="text-violet-400"/> التوصيات</h3>
                      {result.recommendations.map((r, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm text-white/70">
                          <span className="text-violet-400 font-black shrink-0">{i + 1}.</span>{r}
                        </div>
                      ))}
                    </GlassCard>
                  </div>
                </div>

                <button onClick={resetFlow} className={cn(btnBase, 'bg-white/10 text-white hover:bg-white/15')}>
                  <Plus size={15}/> مقارنة وثيقة جديدة
                </button>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ══════════════ TAB 2 — REFERENCE DOCS ══════════════ */}
        {activeTab === 'references' && (
          <motion.div key="refs" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">

            {/* Add new doc */}
            <GlassCard className="p-6">
              <h3 className="flex items-center gap-2 font-black text-white mb-5"><Plus size={16} className="text-indigo-400"/> إضافة وثيقة مرجعية جديدة</h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-shrink-0">
                  <select value={newDocCat} onChange={e => setNewDocCat(e.target.value)}
                    className="appearance-none pl-8 pr-4 py-3 rounded-2xl bg-white/5 border border-white/15 text-white text-sm font-bold focus:outline-none focus:border-indigo-500 cursor-pointer">
                    {CATEGORIES.map(c => <option key={c.id} value={c.id} className="bg-slate-900">{c.icon} {c.label}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"/>
                </div>
                <input value={newDocName} onChange={e => setNewDocName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addRef()}
                  placeholder="اسم الوثيقة المرجعية…" dir="rtl"
                  className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/15 text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-indigo-500"/>
                <button onClick={addRef} disabled={!newDocName.trim()}
                  className={cn(btnBase, 'bg-indigo-500 text-white hover:bg-indigo-600 shrink-0 px-6')}>
                  <Plus size={16}/> إضافة
                </button>
              </div>
            </GlassCard>

            {/* Docs by category */}
            {CATEGORIES.map(cat => {
              const docs = refDocs.filter(d => d.category === cat.id);
              if (docs.length === 0) return null;
              return (
                <GlassCard key={cat.id} className="p-0 overflow-hidden">
                  <button onClick={() => setOpenCat(openCat === cat.id ? null : cat.id)}
                    className="w-full flex items-center gap-3 px-6 py-4 hover:bg-white/5 transition-colors">
                    <span className="text-2xl">{cat.icon}</span>
                    <span className="font-black text-white flex-1 text-right">{cat.label}</span>
                    <span className="text-xs font-black px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300">{docs.length}</span>
                    <ChevronDown size={16} className={cn('text-white/30 transition-transform', openCat === cat.id ? 'rotate-180' : '')}/>
                  </button>
                  <AnimatePresence>
                    {openCat === cat.id && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                        <div className="divide-y divide-white/5 border-t border-white/8">
                          {docs.map(doc => (
                            <div key={doc.id} className="flex items-center gap-3 px-6 py-3 hover:bg-white/[0.03] transition-colors">
                              <FileText size={14} className="text-white/30 shrink-0"/>
                              <span className="flex-1 text-white/80 text-sm font-medium">{doc.name}</span>
                              <span className="text-white/25 text-[10px]">{new Date(doc.addedAt).toLocaleDateString('ar-SA')}</span>
                              <button onClick={() => saveRefs(refDocs.filter(d => d.id !== doc.id))} className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center hover:bg-rose-500/20 transition-all">
                                <Trash2 size={12}/>
                              </button>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </GlassCard>
              );
            })}

            {refDocs.length === 0 && (
              <div className="py-16 text-center">
                <BookOpen size={40} className="mx-auto text-white/15 mb-4"/>
                <p className="text-white/30 font-bold">لا توجد وثائق مرجعية بعد</p>
                <p className="text-white/20 text-sm mt-1">أضف وثائق لتُستخدم مرجعاً في المقارنة</p>
              </div>
            )}
          </motion.div>
        )}

        {/* ══════════════ TAB 3 — HISTORY ══════════════ */}
        {activeTab === 'history' && (
          <motion.div key="hist" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            {history.length === 0 ? (
              <div className="py-16 text-center">
                <Clock size={40} className="mx-auto text-white/15 mb-4"/>
                <p className="text-white/30 font-bold">لا توجد مقارنات سابقة</p>
              </div>
            ) : history.map((entry, i) => (
              <motion.div key={entry.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                <GlassCard className={cn('p-5 cursor-pointer hover:border-indigo-500/30 transition-all', selHistory?.id === entry.id ? 'border-indigo-500/40' : '')}
                  onClick={() => setSelHistory(selHistory?.id === entry.id ? null : entry)}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center shrink-0">
                      <FileSearch size={18} className="text-indigo-400"/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-black text-sm truncate">{entry.docName}</p>
                      <p className="text-white/40 text-xs mt-0.5">مقارنةً بـ <span className="text-indigo-300 font-bold">{entry.refDocName}</span> · {entry.category}</p>
                    </div>
                    <div className="text-center shrink-0">
                      <p className="text-2xl font-black text-white">{entry.result.complianceScore}%</p>
                      <p className={cn('text-[10px] font-black', riskColor[entry.result.riskLevel])}>{riskLabel[entry.result.riskLevel]}</p>
                    </div>
                    <ChevronDown size={14} className={cn('text-white/30 transition-transform', selHistory?.id === entry.id ? 'rotate-180' : '')}/>
                  </div>

                  <AnimatePresence>
                    {selHistory?.id === entry.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="mt-5 pt-5 border-t border-white/8 grid md:grid-cols-2 gap-5">
                          <div className="space-y-2">
                            <h4 className="text-xs font-black text-white/50 uppercase tracking-widest">الفجوات</h4>
                            {entry.result.gaps.map((g, j) => (
                              <div key={j} className="p-3 rounded-xl bg-white/[0.03] border border-white/8 space-y-1">
                                <span className="text-[10px] font-black text-indigo-300">{g.standard}</span>
                                <p className="text-white/70 text-xs">{g.description}</p>
                                <p className="text-indigo-300 text-[11px] font-bold">💡 {g.suggestion}</p>
                              </div>
                            ))}
                          </div>
                          <div className="space-y-2">
                            <h4 className="text-xs font-black text-white/50 uppercase tracking-widest">التوصيات</h4>
                            {entry.result.recommendations.map((r, j) => (
                              <p key={j} className="text-white/60 text-xs flex gap-2"><span className="text-violet-400 font-black shrink-0">{j + 1}.</span>{r}</p>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </GlassCard>
              </motion.div>
            ))}
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
