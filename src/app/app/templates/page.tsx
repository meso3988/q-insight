'use client';

import { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import {
  Download, Search, FileText, FileSpreadsheet, Presentation, File,
  Wrench, ClipboardList, BarChart, CheckSquare, Tag, Sparkles,
  Plus, Trash2, X, Upload, AlertTriangle, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton } from '@/components/ui';
import { templates as mockTemplates, templateCategories } from '@/data/mock-data';
import SmartTemplateModal, { type SmartTemplateTarget } from '@/components/SmartTemplateModal';
import FishboneModal, { type FishboneTarget } from '@/components/FishboneModal';
import PDCAModal, { type PDCATarget } from '@/components/PDCAModal';
import FMEAModal, { type FMEATarget } from '@/components/FMEAModal';
import ParetoModal, { type ParetoTarget } from '@/components/ParetoModal';
import FlowchartModal, { type FlowchartTarget } from '@/components/FlowchartModal';
import SWOTModal, { type SWOTTarget } from '@/components/SWOTModal';
import FiveWhysModal, { type FiveWhysTarget } from '@/components/FiveWhysModal';
import ControlChartModal, { type ControlChartTarget } from '@/components/ControlChartModal';
import PriorityMatrixModal, { type PriorityMatrixTarget } from '@/components/PriorityMatrixModal';
import GembaWalkModal, { type GembaWalkTarget } from '@/components/GembaWalkModal';
import ImprovementPlanModal, { type ImprovementPlanTarget } from '@/components/ImprovementPlanModal';
import KPITrackingModal, { type KPITrackingTarget } from '@/components/KPITrackingModal';
import RecommendationsModal, { type RecommendationsTarget } from '@/components/RecommendationsModal';
import SOPModal, { type SOPTarget } from '@/components/SOPModal';
import PolicyReviewModal, { type PolicyReviewTarget } from '@/components/PolicyReviewModal';
import PatientSafetyModal, { type PatientSafetyTarget } from '@/components/PatientSafetyModal';
import MonthlyQualityReportModal, { type MonthlyQualityReportTarget } from '@/components/MonthlyQualityReportModal';

interface DBTemplate {
  id: string;
  name: string;
  description: string | null;
  category: string;
  file_url: string;
  file_type: string;
  file_size: string | null;
  downloads: number;
  created_at: string;
}

interface MergedTemplate {
  id: string;
  nameAr: string;
  description: string;
  category: string;
  fileType: string;
  fileSize: string;
  downloads: number;
  tags: string[];
  fileUrl: string | null;
  isDB: boolean;
}

const categoryIcons: Record<string, React.ElementType> = {
  quality_tools: Wrench, follow_up: ClipboardList, policies: FileText,
  forms: File, reports: BarChart, checklists: CheckSquare,
};
const fileTypeIcons: Record<string, React.ElementType> = {
  docx: FileText, xlsx: FileSpreadsheet, pdf: File, pptx: Presentation,
};
const fileTypeCols: Record<string, string> = {
  docx: 'bg-blue-500/20 text-blue-400 light:bg-blue-50 light:text-blue-600',
  xlsx: 'bg-emerald-500/20 text-emerald-400 light:bg-emerald-50 light:text-emerald-600',
  pdf:  'bg-rose-500/20 text-rose-400 light:bg-rose-50 light:text-rose-600',
  pptx: 'bg-orange-500/20 text-orange-400 light:bg-orange-50 light:text-orange-600',
};

const INPUT_CLS = 'w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900';

function TemplatesPageInner() {
  const searchParams = useSearchParams();
  const userRole  = searchParams.get('role') || 'hospital_user';
  const canUpload = userRole === 'admin' || userRole === 'consultant';
  const isAdmin   = userRole === 'admin';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [dbTemplates, setDbTemplates] = useState<DBTemplate[]>([]);
  const [loadingDB, setLoadingDB]     = useState(true);

  const [showUpload, setShowUpload] = useState(false);
  const [uploadName, setUploadName] = useState('');
  const [uploadCat,  setUploadCat]  = useState('');
  const [uploadDesc, setUploadDesc] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading,  setUploading]  = useState(false);
  const [uploadErr,  setUploadErr]  = useState('');

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting,     setDeleting]     = useState(false);
  const [editTargetId, setEditTargetId] = useState<string | null>(null);
  const [smartTarget,    setSmartTarget]    = useState<SmartTemplateTarget | null>(null);
  const [fishboneTarget, setFishboneTarget] = useState<FishboneTarget | null>(null);
  const [pdcaTarget,     setPdcaTarget]     = useState<PDCATarget | null>(null);
  const [fmeaTarget,     setFmeaTarget]     = useState<FMEATarget | null>(null);
  const [paretoTarget,   setParetoTarget]   = useState<ParetoTarget | null>(null);
  const [flowTarget,     setFlowTarget]     = useState<FlowchartTarget | null>(null);
  const [swotTarget,     setSwotTarget]     = useState<SWOTTarget | null>(null);
  const [fiveWhysTarget, setFiveWhysTarget] = useState<FiveWhysTarget | null>(null);
  const [ctrlTarget,     setCtrlTarget]     = useState<ControlChartTarget | null>(null);
  const [prioTarget,     setPrioTarget]     = useState<PriorityMatrixTarget | null>(null);
  const [gembaTarget,    setGembaTarget]    = useState<GembaWalkTarget | null>(null);
  const [impPlanTarget,  setImpPlanTarget]  = useState<ImprovementPlanTarget | null>(null);
  const [kpiTarget,      setKpiTarget]      = useState<KPITrackingTarget | null>(null);
  const [recsTarget,     setRecsTarget]     = useState<RecommendationsTarget | null>(null);
  const [sopTarget,      setSopTarget]      = useState<SOPTarget | null>(null);
  const [policyTarget,      setPolicyTarget]      = useState<PolicyReviewTarget | null>(null);
  const [safetyTarget,     setSafetyTarget]     = useState<PatientSafetyTarget | null>(null);
  const [mqrTarget,        setMqrTarget]        = useState<MonthlyQualityReportTarget | null>(null);

  const categories = Object.entries(templateCategories);

  const fetchDB = async (silent = false) => {
    if (!silent) setLoadingDB(true);
    try {
      const res  = await fetch('/api/templates');
      const data = await res.json();
      if (res.ok) setDbTemplates(data.templates || []);
    } finally {
      if (!silent) setLoadingDB(false);
    }
  };

  useEffect(() => { fetchDB(); }, []);

  const allTemplates: MergedTemplate[] = [
    ...mockTemplates.map(t => ({
      id: t.id, nameAr: t.nameAr, description: t.description,
      category: t.category, fileType: t.fileType, fileSize: t.fileSize,
      downloads: t.downloads, tags: t.tags, fileUrl: null, isDB: false,
    })),
    ...dbTemplates.map(t => ({
      id: t.id, nameAr: t.name, description: t.description || '',
      category: t.category, fileType: t.file_type, fileSize: t.file_size || '',
      downloads: t.downloads, tags: [], fileUrl: t.file_url, isDB: true,
    })),
  ];

  const filtered = allTemplates.filter(t => {
    const q = !searchQuery ||
      t.nameAr.includes(searchQuery) ||
      t.description.includes(searchQuery) ||
      t.tags.some(g => g.includes(searchQuery));
    const c = !selectedCat || t.category === selectedCat;
    return q && c;
  });

  const openUploadFor = (t: MergedTemplate) => {
    setUploadName(t.nameAr);
    setUploadCat(t.category);
    setUploadDesc(t.description);
    setUploadFile(null);
    setUploadErr('');
    setEditTargetId(t.isDB ? t.id : null);
    setShowUpload(true);
  };

  const handleUpload = async () => {
    if (!uploadName || !uploadCat || !uploadFile) {
      setUploadErr('يرجى تعبئة الاسم والتصنيف واختيار ملف');
      return;
    }
    setUploading(true);
    setUploadErr('');
    try {
      const fd = new FormData();
      fd.append('name', uploadName);
      fd.append('category', uploadCat);
      fd.append('description', uploadDesc);
      fd.append('file', uploadFile);
      const res  = await fetch('/api/templates', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (editTargetId) {
        await fetch(`/api/templates/${editTargetId}`, { method: 'DELETE' });
        setEditTargetId(null);
      }
      setShowUpload(false);
      setUploadName('');
      setUploadCat('');
      setUploadDesc('');
      setUploadFile(null);
      fetchDB(true);
    } catch (e) {
      setUploadErr(e instanceof Error ? e.message : 'حدث خطأ');
    }
    setUploading(false);
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/templates/${id}`, { method: 'DELETE' });
      const d   = await res.json();
      if (!res.ok) throw new Error(d.error);
      setDeleteTarget(null);
      fetchDB(true);
    } catch (e) {
      console.error(e);
    }
    setDeleting(false);
  };

  const handleDownload = async (t: MergedTemplate) => {
    if (!t.fileUrl) return;
    if (t.isDB) {
      await fetch(`/api/templates/${t.id}`, { method: 'PATCH' });
    }
    window.open(t.fileUrl, '_blank');
  };

  return (
    <div className="space-y-10 p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 light:border-slate-200/60">
        <div>
          <h1 className="text-4xl font-extrabold text-white mb-3 light:text-slate-900 tracking-tight">مكتبة القوالب</h1>
          <p className="text-white/50 text-xl light:text-slate-500 font-medium max-w-2xl">
            نماذج احترافية جاهزة ومعتمدة للسياسات والإجراءات وأدوات الجودة الصحية
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          {canUpload && (
            <GlowButton variant="primary" size="md" icon={<Plus size={18} />} onClick={() => setShowUpload(true)}>
              إدراج قالب / نموذج جديد
            </GlowButton>
          )}
          <GlowButton variant="secondary" size="md" icon={<Download size={18} />} className="light:shadow-sm">
            تحميل الكل (.zip)
          </GlowButton>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
          <div className="text-5xl font-black text-white mb-3 light:text-slate-900 tracking-tight">{allTemplates.length}</div>
          <p className="text-xs font-black text-white/50 light:text-slate-500 uppercase tracking-[0.2em]">إجمالي القوالب</p>
        </GlassCard>
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
          <div className="text-5xl font-black text-indigo-500 mb-3 tracking-tight">{categories.length}</div>
          <p className="text-xs font-black text-white/50 light:text-slate-500 uppercase tracking-[0.2em]">فئات التخصص</p>
        </GlassCard>
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
          <div className="text-5xl font-black text-emerald-500 mb-3 tracking-tight">
            {allTemplates.reduce((a, t) => a + t.downloads, 0).toLocaleString()}
          </div>
          <p className="text-xs font-black text-white/50 light:text-slate-500 uppercase tracking-[0.2em]">إجمالي التحميلات</p>
        </GlassCard>
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
          <div className="text-5xl font-black text-violet-500 mb-3 tracking-tight">{dbTemplates.length}</div>
          <p className="text-xs font-black text-white/50 light:text-slate-500 uppercase tracking-[0.2em]">قوالب مُضافة</p>
        </GlassCard>
      </div>

      {/* Categories */}
      <div className="grid grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {categories.map(([key, cat]) => {
          const Icon  = categoryIcons[key] || FileText;
          const isSel = selectedCat === key;
          const count = allTemplates.filter(t => t.category === key).length;
          return (
            <motion.button key={key}
              onClick={() => setSelectedCat(isSel ? null : key)}
              className={cn(
                'p-4 rounded-2xl text-center transition-all duration-500 border-2',
                isSel
                  ? 'bg-indigo-600 text-white border-transparent shadow-xl shadow-indigo-500/20'
                  : 'bg-white/[0.03] border-white/5 hover:border-indigo-500/30 hover:bg-white/5 light:bg-white light:border-slate-200 light:hover:border-indigo-200 light:shadow-premium'
              )}
              whileHover={{ scale: 1.03, y: -4 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="relative">
                <div className={cn(
                  'w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3 transition-all duration-500',
                  isSel ? 'bg-white/20 text-white ring-2 ring-white/10' : 'bg-white/5 text-white/30 light:bg-slate-50 light:text-slate-400'
                )}>
                  <Icon size={20} strokeWidth={isSel ? 2.5 : 1.5} />
                </div>
                {canUpload && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={e => { e.stopPropagation(); setUploadCat(key); setShowUpload(true); }}
                    onKeyDown={e => { if (e.key === 'Enter') { e.stopPropagation(); setUploadCat(key); setShowUpload(true); } }}
                    title="إدراج قالب في هذه الفئة"
                    className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center hover:bg-indigo-400 transition-colors shadow-md cursor-pointer"
                  >
                    <Plus size={10} />
                  </div>
                )}
              </div>
              <p className={cn('text-sm font-black tracking-tight mb-1', isSel ? 'text-white' : 'text-white/80 light:text-slate-800')}>
                {cat.nameAr}
              </p>
              <p className={cn('text-[11px] font-bold', isSel ? 'text-white/70' : 'text-white/50 light:text-slate-500')}>
                {count} قالب
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* ── Smart Analysis Tools ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* RCA Smart Template */}
        <motion.button type="button" whileHover={{scale:1.02}} whileTap={{scale:0.98}}
          onClick={()=>setSmartTarget({id:'rca-standalone',nameAr:'نموذج تحليل السبب الجذري (RCA)',category:'quality'})}
          className="flex items-center gap-4 p-5 rounded-2xl bg-gradient-to-l from-indigo-600/10 to-violet-600/10 border border-indigo-500/20 hover:border-indigo-500/40 transition-all text-right">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/30">
            <Sparkles size={22} className="text-white"/>
          </div>
          <div>
            <p className="font-black text-white light:text-slate-900 text-base">نموذج تحليل السبب الجذري</p>
            <p className="text-xs text-white/50 light:text-slate-500 mt-0.5">RCA — مدعوم بالذكاء الاصطناعي</p>
          </div>
        </motion.button>
        {/* Fishbone */}
        <motion.button type="button" whileHover={{scale:1.02}} whileTap={{scale:0.98}}
          onClick={()=>setFishboneTarget({id:'fishbone-standalone',nameAr:'مخطط عظمة السمكة (Fishbone)',category:'quality'})}
          className="flex items-center gap-4 p-5 rounded-2xl bg-gradient-to-l from-emerald-600/10 to-teal-600/10 border border-emerald-500/20 hover:border-emerald-500/40 transition-all text-right">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/30">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 12h12"/><path d="M18 12c0 0 2-4 2-6s-2-4-4-2c-2 2-4 4-4 8s-2 6-4 8c-2 2-4 0-4-2s2-6 2-6"/>
              <path d="M10 8l-2-2"/><path d="M10 16l-2 2"/><path d="M14 8l2-2"/><path d="M14 16l2 2"/>
            </svg>
          </div>
          <div>
            <p className="font-black text-white light:text-slate-900 text-base">مخطط عظمة السمكة</p>
            <p className="text-xs text-white/50 light:text-slate-500 mt-0.5">Fishbone / Ishikawa — تحليل الأسباب البيانية</p>
          </div>
        </motion.button>
      </div>

      {/* Search */}
      <GlassCard className="p-6 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[2.5rem]">
        <div className="relative group">
          <Search size={22} className="absolute right-5 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-indigo-400 transition-colors" />
          <input
            type="text"
            placeholder="ابحث بالاسم، الوصف، أو الكلمات الدلالية..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pr-14 pl-6 py-5 rounded-[2rem] text-xl font-medium bg-white/[0.03] border border-white/5 text-white light:bg-slate-50 light:border-slate-200 light:text-slate-900 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/50"
          />
        </div>
      </GlassCard>

      {/* Grid */}
      {loadingDB ? (
        <div className="flex justify-center py-12">
          <Loader2 size={36} className="animate-spin text-indigo-400" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 pb-10">
          {filtered.map((t, idx) => {
            const FileIcon = fileTypeIcons[t.fileType] || File;
            const colCls   = fileTypeCols[t.fileType] || 'bg-slate-500/20 text-slate-400';
            return (
              <motion.div key={t.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                whileHover={{ y: -8 }}
                className="group"
              >
                <GlassCard className="h-full flex flex-col border border-white/5 hover:border-indigo-500/30 transition-all duration-500 p-6 light:bg-white light:border-slate-200/60 light:shadow-premium-lg light:hover:shadow-premium-xl rounded-2xl">
                  <div className="flex items-start gap-4 mb-4">
                    <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md transition-transform duration-500 group-hover:scale-110', colCls)}>
                      <FileIcon size={22} strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-black text-white light:text-slate-900 line-clamp-2 leading-tight tracking-tight mb-1 group-hover:text-indigo-400 light:group-hover:text-indigo-600 transition-colors">
                          {t.nameAr}
                        </h3>
                        {t.isDB && isAdmin && (
                          <div className="flex gap-1 shrink-0 mt-0.5">
                            <button onClick={() => openUploadFor(t)} title="تعديل القالب"
                              className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 flex items-center justify-center transition-colors">
                              <Upload size={12} />
                            </button>
                            <button onClick={() => setDeleteTarget(t.id)} title="حذف القالب"
                              className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 flex items-center justify-center transition-colors">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs font-black text-white/30 light:text-slate-400 uppercase tracking-widest">
                        <span className="bg-white/5 light:bg-slate-50 border border-white/5 light:border-slate-100 px-2 py-0.5 rounded-lg">{t.fileType}</span>
                        {t.fileSize && (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                            <span>{t.fileSize}</span>
                          </>
                        )}
                        {t.isDB && <span className="text-indigo-400/60 normal-case tracking-normal">مُضاف</span>}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-white/60 mb-4 line-clamp-2 flex-1 light:text-slate-600 font-medium leading-relaxed">
                    {t.description}
                  </p>

                  {t.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {t.tags.slice(0, 3).map((tag, i) => (
                        <span key={i} className="px-3 py-1.5 rounded-xl bg-white/5 text-[11px] font-black text-white/60 flex items-center gap-1.5 light:bg-slate-50 light:text-slate-500 cursor-default">
                          <Tag size={11} className="text-indigo-500/50" />{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-4 border-t border-white/5 light:border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-black text-white/40 light:text-slate-500">
                        <Download size={14} className="text-indigo-400" />
                        <span>{t.downloads.toLocaleString()} تحميل</span>
                      </div>
                      {/* Upload link for mock templates (no file yet) */}
                      {!t.isDB && canUpload && (
                        <button onClick={() => openUploadFor(t)}
                          className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors border border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 px-2.5 py-1 rounded-lg">
                          <Upload size={11} /> إدراج ملف القالب
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <GlowButton
                        size="md" variant="primary"
                        icon={<Download size={18} strokeWidth={2.5} />}
                        onClick={() => handleDownload(t)}
                        disabled={!t.fileUrl}
                        className="font-black flex-1 py-3 rounded-2xl shadow-lg shadow-indigo-500/20"
                      >
                        تحميل القالب
                      </GlowButton>
                      <GlowButton
                        size="md" variant="ghost"
                        icon={<Sparkles size={18} />}
                        onClick={() => {
                          const n = t.nameAr;
                          if (n.includes('عظمة السمكة') || n.toLowerCase().includes('fishbone')) {
                            setFishboneTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('PDCA') || n.toLowerCase().includes('pdca')) {
                            setPdcaTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('FMEA') || n.toLowerCase().includes('fmea')) {
                            setFmeaTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('باريتو') || n.toLowerCase().includes('pareto')) {
                            setParetoTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('خريطة التدفق') || n.toLowerCase().includes('flowchart')) {
                            setFlowTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('SWOT') || n.toLowerCase().includes('swot')) {
                            setSwotTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('5 لماذا') || n.toLowerCase().includes('5 why') || n.toLowerCase().includes('five why')) {
                            setFiveWhysTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('مخطط التحكم') || n.toLowerCase().includes('control chart')) {
                            setCtrlTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('مصفوفة الأولويات') || n.toLowerCase().includes('priority matrix')) {
                            setPrioTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('Gemba') || n.toLowerCase().includes('gemba')) {
                            setGembaTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('متابعة خطط') || n.toLowerCase().includes('improvement plan')) {
                            setImpPlanTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('مؤشرات الأداء') || n.toLowerCase().includes('kpi')) {
                            setKpiTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('متابعة التوصيات') || n.toLowerCase().includes('recommendation')) {
                            setRecsTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('الإجراء التشغيلي') || n.toLowerCase().includes('sop') || n.toLowerCase().includes('standard operating')) {
                            setSopTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('مراجعة السياسات') || n.includes('مراجعة سياسة') || n.toLowerCase().includes('policy review')) {
                            setPolicyTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('سلامة المرضى') || n.toLowerCase().includes('patient safety')) {
                            setSafetyTarget({ id: t.id, nameAr: n, category: t.category });
                          } else if (n.includes('التقرير الشهري') || n.toLowerCase().includes('monthly quality')) {
                            setMqrTarget({ id: t.id, nameAr: n, category: t.category });
                          } else {
                            setSmartTarget({ id: t.id, nameAr: n, category: t.category });
                          }
                        }}
                        className="font-black flex-1 py-3 rounded-2xl border border-violet-500/30 bg-violet-500/5 text-violet-400 hover:bg-violet-500/10 light:bg-violet-50 light:text-violet-600 light:border-violet-200"
                      >
                        القالب الذكي
                      </GlowButton>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      )}

      {filtered.length === 0 && !loadingDB && (
        <GlassCard className="text-center py-24 rounded-[3rem] border-dashed border-2 border-white/10 light:border-slate-200">
          <FileText size={48} strokeWidth={1} className="text-white/20 mx-auto mb-6 light:text-slate-300" />
          <h3 className="text-3xl font-black text-white mb-3 light:text-slate-900">لا توجد نتائج مطابقة</h3>
          <p className="text-xl text-white/40 light:text-slate-500 font-medium">جرب تغيير معايير البحث أو اختيار فئة أخرى</p>
          <GlowButton variant="ghost" className="mt-8 text-indigo-400"
            onClick={() => { setSearchQuery(''); setSelectedCat(null); }}>
            إعادة تعيين البحث
          </GlowButton>
        </GlassCard>
      )}

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={e => { if (e.target === e.currentTarget) setShowUpload(false); }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-lg bg-[#0f0f1a] border border-white/10 rounded-3xl p-8 shadow-2xl light:bg-white light:border-slate-200"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black text-white light:text-slate-900">{editTargetId ? 'تعديل / استبدال ملف القالب' : 'إدراج قالب / نموذج جديد'}</h2>
                <button
                  onClick={() => setShowUpload(false)}
                  className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-white/50 hover:text-white flex items-center justify-center transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-4">
                {uploadErr && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-bold flex items-center gap-2">
                    <AlertTriangle size={14} />{uploadErr}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-white/40 mb-1.5 light:text-slate-500">اسم القالب / النموذج *</label>
                  <input type="text" value={uploadName} onChange={e => setUploadName(e.target.value)}
                    placeholder="مثال: قالب سياسة مكافحة العدوى" className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/40 mb-1.5 light:text-slate-500">التصنيف *</label>
                  <select value={uploadCat} onChange={e => setUploadCat(e.target.value)} className={INPUT_CLS}>
                    <option value="">— اختر التصنيف —</option>
                    {categories.map(([key, cat]) => (
                      <option key={key} value={key}>{cat.nameAr}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/40 mb-1.5 light:text-slate-500">وصف مختصر (اختياري)</label>
                  <textarea value={uploadDesc} onChange={e => setUploadDesc(e.target.value)} rows={2}
                    placeholder="وصف القالب واستخدامه..." className={cn(INPUT_CLS, 'resize-none')} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/40 mb-1.5 light:text-slate-500">
                    الملف * (.docx, .xlsx, .pdf, .pptx)
                  </label>
                  <label className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-dashed border-white/20 hover:border-indigo-500/40 cursor-pointer transition-colors light:bg-slate-50 light:border-slate-200">
                    <Upload size={18} className="text-indigo-400 shrink-0" />
                    <span className="text-white/60 text-sm light:text-slate-500 truncate">
                      {uploadFile ? uploadFile.name : 'انقر لاختيار الملف'}
                    </span>
                    <input
                      type="file"
                      accept=".docx,.xlsx,.pdf,.pptx,.doc,.xls"
                      className="hidden"
                      onChange={e => setUploadFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
                <GlowButton
                  variant="primary"
                  onClick={handleUpload}
                  disabled={uploading || !uploadName || !uploadCat || !uploadFile}
                  icon={uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                  className="w-full py-3.5 rounded-2xl font-black text-base mt-2"
                >
                  {uploading ? 'جاري الرفع...' : editTargetId ? 'استبدال الملف وحفظ التعديل' : 'رفع القالب وإدراجه في المكتبة'}
                </GlowButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Smart Template Modal */}
      <AnimatePresence>
        {smartTarget && (
          <SmartTemplateModal template={smartTarget} onClose={() => setSmartTarget(null)} />
        )}
      </AnimatePresence>

      {/* Fishbone Modal */}
      <AnimatePresence>
        {fishboneTarget && (
          <FishboneModal template={fishboneTarget} onClose={() => setFishboneTarget(null)} />
        )}
      </AnimatePresence>

      {/* PDCA Modal */}
      <AnimatePresence>
        {pdcaTarget && (
          <PDCAModal template={pdcaTarget} onClose={() => setPdcaTarget(null)} />
        )}
      </AnimatePresence>

      {/* FMEA Modal */}
      <AnimatePresence>
        {fmeaTarget && (
          <FMEAModal template={fmeaTarget} onClose={() => setFmeaTarget(null)} />
        )}
      </AnimatePresence>

      {/* Pareto Modal */}
      <AnimatePresence>
        {paretoTarget && (
          <ParetoModal template={paretoTarget} onClose={() => setParetoTarget(null)} />
        )}
      </AnimatePresence>

      {/* Flowchart Modal */}
      <AnimatePresence>
        {flowTarget && (
          <FlowchartModal template={flowTarget} onClose={() => setFlowTarget(null)} />
        )}
      </AnimatePresence>

      {/* SWOT Modal */}
      <AnimatePresence>
        {swotTarget && (
          <SWOTModal template={swotTarget} onClose={() => setSwotTarget(null)} />
        )}
      </AnimatePresence>

      {/* 5 Whys Modal */}
      <AnimatePresence>
        {fiveWhysTarget && (
          <FiveWhysModal template={fiveWhysTarget} onClose={() => setFiveWhysTarget(null)} />
        )}
      </AnimatePresence>

      {/* Control Chart Modal */}
      <AnimatePresence>
        {ctrlTarget && (
          <ControlChartModal template={ctrlTarget} onClose={() => setCtrlTarget(null)} />
        )}
      </AnimatePresence>

      {/* Priority Matrix Modal */}
      <AnimatePresence>
        {prioTarget && (
          <PriorityMatrixModal template={prioTarget} onClose={() => setPrioTarget(null)} />
        )}
      </AnimatePresence>

      {/* Gemba Walk Modal */}
      <AnimatePresence>
        {gembaTarget && (
          <GembaWalkModal template={gembaTarget} onClose={() => setGembaTarget(null)} />
        )}
      </AnimatePresence>

      {/* Improvement Plan Modal */}
      <AnimatePresence>
        {impPlanTarget && (
          <ImprovementPlanModal template={impPlanTarget} onClose={() => setImpPlanTarget(null)} />
        )}
      </AnimatePresence>

      {/* KPI Tracking Modal */}
      <AnimatePresence>
        {kpiTarget && (
          <KPITrackingModal template={kpiTarget} onClose={() => setKpiTarget(null)} />
        )}
      </AnimatePresence>

      {/* Recommendations Modal */}
      <AnimatePresence>
        {recsTarget && (
          <RecommendationsModal template={recsTarget} onClose={() => setRecsTarget(null)} />
        )}
      </AnimatePresence>

      {/* SOP Modal */}
      <AnimatePresence>
        {sopTarget && (
          <SOPModal template={sopTarget} onClose={() => setSopTarget(null)} />
        )}
      </AnimatePresence>

      {/* Policy Review Modal */}
      <AnimatePresence>
        {policyTarget && (
          <PolicyReviewModal template={policyTarget} onClose={() => setPolicyTarget(null)} />
        )}
      </AnimatePresence>

      {/* Patient Safety Checklist Modal */}
      <AnimatePresence>
        {safetyTarget && (
          <PatientSafetyModal template={safetyTarget} onClose={() => setSafetyTarget(null)} />
        )}
      </AnimatePresence>

      {/* Monthly Quality Report Modal */}
      <AnimatePresence>
        {mqrTarget && (
          <MonthlyQualityReportModal template={mqrTarget} onClose={() => setMqrTarget(null)} />
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="w-full max-w-sm bg-[#0f0f1a] border border-rose-500/20 rounded-3xl p-8 shadow-2xl light:bg-white"
            >
              <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-5">
                <Trash2 size={24} className="text-rose-400" />
              </div>
              <h3 className="text-xl font-black text-white text-center mb-2 light:text-slate-900">حذف القالب</h3>
              <p className="text-white/50 text-center text-sm mb-6 light:text-slate-500">
                سيتم حذف القالب نهائياً من المكتبة ولا يمكن التراجع
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteTarget(null)} disabled={deleting}
                  className="flex-1 py-3 rounded-2xl bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 font-bold transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={() => handleDelete(deleteTarget)} disabled={deleting}
                  className="flex-1 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black transition-colors flex items-center justify-center gap-2"
                >
                  {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  {deleting ? 'جاري الحذف...' : 'تأكيد الحذف'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function TemplatesPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center py-20">
        <Loader2 size={36} className="animate-spin text-indigo-400" />
      </div>
    }>
      <TemplatesPageInner />
    </Suspense>
  );
}
