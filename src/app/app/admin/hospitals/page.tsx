'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  Search, 
  Plus, 
  Edit3, 
  Eye,
  MapPin,
  Users,
  FileText,
  CheckCircle,
  Video,
  MessageSquare,
  Calendar,
  Clock,
  ChevronDown,
  User,
  ArrowLeft
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton } from '@/components/ui';
import { hospitals, phcCenters, hospitalConsultationStats } from '@/data/mock-data';

// Mock consultations data per facility
const facilityConsultations: Record<string, {
  id: string;
  type: 'regular' | 'live';
  question: string;
  askerName: string;
  date: string;
  status: 'pending' | 'answered' | 'in_progress';
  pathway: string;
}[]> = {
  'hosp-1': [
    { id: 'c1', type: 'regular', question: 'ما هي متطلبات توثيق الموافقة المستنيرة للعمليات الجراحية؟', askerName: 'أحمد الغامدي', date: '2026-02-02', status: 'pending', pathway: 'الاعتماد' },
    { id: 'c2', type: 'live', question: 'استشارة مباشرة حول معايير مكافحة العدوى', askerName: 'سارة العتيبي', date: '2026-02-01', status: 'answered', pathway: 'مكافحة العدوى' },
    { id: 'c3', type: 'regular', question: 'كيفية حساب مؤشر معدل السقوط؟', askerName: 'محمد الشهري', date: '2026-01-30', status: 'answered', pathway: 'سلامة المرضى' },
    { id: 'c4', type: 'regular', question: 'متطلبات تخزين الأدوية عالية الخطورة', askerName: 'نورة القحطاني', date: '2026-01-28', status: 'answered', pathway: 'الصيدلية' },
  ],
  'hosp-2': [
    { id: 'c5', type: 'regular', question: 'إجراءات التعامل مع الحالات الطارئة', askerName: 'خالد المالكي', date: '2026-02-02', status: 'in_progress', pathway: 'الطوارئ' },
    { id: 'c6', type: 'live', question: 'استشارة حول تقييم المخاطر', askerName: 'فاطمة الحربي', date: '2026-02-01', status: 'answered', pathway: 'الجودة' },
  ],
  'hosp-3': [
    { id: 'c7', type: 'regular', question: 'معايير توثيق السجل الطبي الإلكتروني', askerName: 'عبدالله الدوسري', date: '2026-02-02', status: 'pending', pathway: 'التوثيق' },
  ],
  'phc-1': [
    { id: 'c8', type: 'regular', question: 'بروتوكول الفحص الدوري للأمراض المزمنة', askerName: 'ريم السبيعي', date: '2026-02-01', status: 'answered', pathway: 'الرعاية الأولية' },
    { id: 'c9', type: 'live', question: 'استشارة حول برنامج التطعيمات', askerName: 'منى العنزي', date: '2026-01-29', status: 'answered', pathway: 'الصحة العامة' },
  ],
  'phc-2': [
    { id: 'c10', type: 'regular', question: 'إجراءات تحويل المرضى للمستشفيات', askerName: 'سلطان الزهراني', date: '2026-02-02', status: 'pending', pathway: 'التحويلات' },
  ],
};

const specialtyMeta: Record<string, { label: string; color: string; bar: string }> = {
  accreditation:       { label: 'الاعتماد',        color: 'text-cyan-400',    bar: 'bg-cyan-500' },
  risk_management:     { label: 'إدارة المخاطر',   color: 'text-amber-400',   bar: 'bg-amber-500' },
  patient_safety:      { label: 'سلامة المرضى',    color: 'text-rose-400',    bar: 'bg-rose-500' },
  committees:          { label: 'اللجان',          color: 'text-emerald-400', bar: 'bg-emerald-500' },
  charters_management: { label: 'إدارة المواثيق',  color: 'text-violet-400',  bar: 'bg-violet-500' },
};

// Get consultations count for a facility
const getConsultationsCount = (facilityId: string) => {
  const stat = hospitalConsultationStats.find(s => s.hospitalId === facilityId);
  return stat?.total || facilityConsultations[facilityId]?.length || Math.floor(Math.random() * 20) + 5;
};

const getLiveCount = (facilityId: string) => {
  return facilityConsultations[facilityId]?.filter(c => c.type === 'live').length || Math.floor(Math.random() * 3);
};

const getPendingCount = (facilityId: string) => {
  const stat = hospitalConsultationStats.find(s => s.hospitalId === facilityId);
  return stat?.pending || facilityConsultations[facilityId]?.filter(c => c.status === 'pending').length || Math.floor(Math.random() * 5);
};

export default function HospitalsManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'hospitals' | 'phc'>('hospitals');
  const [expandedFacility, setExpandedFacility] = useState<string | null>(null);

  const allFacilities = activeTab === 'hospitals' ? hospitals : phcCenters;
  
  const filteredFacilities = allFacilities.filter(f => 
    f.nameAr.includes(searchQuery) || f.nameEn.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalConsultations = [...hospitals, ...phcCenters].reduce((acc, f) => acc + getConsultationsCount(f.id), 0);
  const totalLive = [...hospitals, ...phcCenters].reduce((acc, f) => acc + getLiveCount(f.id), 0);
  const totalPending = [...hospitals, ...phcCenters].reduce((acc, f) => acc + getPendingCount(f.id), 0);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 text-xs font-medium border border-amber-500/20">في الانتظار</span>;
      case 'answered':
        return <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-medium border border-emerald-500/20">تم الرد</span>;
      case 'in_progress':
        return <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 text-xs font-medium border border-cyan-500/20">قيد المعالجة</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-10 p-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 light:border-slate-200/60">
        <div>
          <h1 className="text-4xl font-black text-white mb-3 light:text-slate-900 tracking-tight">إدارة المنشآت الصحية</h1>
          <p className="text-white/50 text-xl light:text-slate-500 font-medium max-w-2xl">مراقبة وتتبع أداء المستشفيات والمراكز الصحية عبر المنصة</p>
        </div>
        <GlowButton icon={<Plus size={22} strokeWidth={2.5} />} variant="primary" size="lg" className="rounded-2xl px-10">
          إضافة منشأة جديدة
        </GlowButton>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8">
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem] group">
          <div className="text-5xl font-black text-white mb-3 light:text-slate-900 tracking-tight group-hover:scale-110 transition-transform">{hospitals.length + phcCenters.length}</div>
          <p className="text-xs font-black text-white light:text-slate-500 uppercase tracking-[0.2em]">إجمالي المنشآت</p>
        </GlassCard>
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem] group">
          <div className="text-5xl font-black text-indigo-500 mb-3 light:text-indigo-600 tracking-tight group-hover:scale-110 transition-transform">{totalConsultations}</div>
          <p className="text-xs font-black text-white light:text-slate-500 uppercase tracking-[0.2em]">إجمالي الاستشارات</p>
        </GlassCard>
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem] group">
          <div className="text-5xl font-black text-violet-500 mb-3 light:text-violet-600 tracking-tight group-hover:scale-110 transition-transform">{totalLive}</div>
          <p className="text-xs font-black text-white light:text-slate-500 uppercase tracking-[0.2em]">استشارات مباشرة</p>
        </GlassCard>
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem] group">
          <div className="text-5xl font-black text-amber-500 mb-3 light:text-amber-600 tracking-tight group-hover:scale-110 transition-transform">{totalPending}</div>
          <p className="text-xs font-black text-white light:text-slate-500 uppercase tracking-[0.2em]">في الانتظار</p>
        </GlassCard>
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem] group">
          <div className="text-5xl font-black text-emerald-500 mb-3 light:text-emerald-600 tracking-tight group-hover:scale-110 transition-transform">{totalConsultations - totalPending}</div>
          <p className="text-xs font-black text-white light:text-slate-500 uppercase tracking-[0.2em]">تم الرد عليها</p>
        </GlassCard>
      </div>

      {/* Tabs and Search */}
      <div className="flex flex-col lg:flex-row gap-8 items-center justify-between">
        <div className="flex gap-4 p-1.5 bg-white/5 rounded-[2rem] border border-white/5 light:bg-slate-100 light:border-slate-200">
          <button
            onClick={() => { setActiveTab('hospitals'); setExpandedFacility(null); }}
            className={cn(
              'flex items-center gap-3 px-8 py-3 rounded-[1.5rem] text-sm font-black transition-all duration-500 uppercase tracking-wider',
              activeTab === 'hospitals'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 light:bg-indigo-600 light:text-white'
                : 'text-white/40 hover:text-white/70 light:text-slate-500 light:hover:text-slate-700'
            )}
          >
            <Building2 size={20} />
            المستشفيات ({hospitals.length})
          </button>
          <button
            onClick={() => { setActiveTab('phc'); setExpandedFacility(null); }}
            className={cn(
              'flex items-center gap-3 px-8 py-3 rounded-[1.5rem] text-sm font-black transition-all duration-500 uppercase tracking-wider',
              activeTab === 'phc'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 light:bg-indigo-600 light:text-white'
                : 'text-white/40 hover:text-white/70 light:text-slate-500 light:hover:text-slate-700'
            )}
          >
            <MapPin size={20} />
            المراكز ({phcCenters.length})
          </button>
        </div>

        <div className="relative group w-full lg:w-96">
          <Search size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-indigo-400 light:text-slate-400 light:group-focus-within:text-indigo-600 transition-colors" />
          <input
            type="text"
            placeholder="البحث بالاسم..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              'w-full pr-14 pl-6 py-4 rounded-2xl text-lg font-medium transition-all duration-300',
              'bg-white/[0.03] border border-white/5 text-white shadow-inner',
              'light:bg-white light:border-slate-200 light:text-slate-900 light:placeholder:text-slate-400',
              'focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/50 light:focus:bg-white'
            )}
          />
        </div>
      </div>

      {/* Facilities List */}
      <div className="space-y-6">
        {filteredFacilities.map((facility, idx) => {
          const isExpanded = expandedFacility === facility.id;
          const consultations = facilityConsultations[facility.id] || [];
          const consultCount = getConsultationsCount(facility.id);
          const liveCount = getLiveCount(facility.id);
          const pendingCount = getPendingCount(facility.id);

          return (
            <motion.div
              key={facility.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <GlassCard className={cn(
                'transition-all duration-500 overflow-hidden p-0 rounded-2xl',
                isExpanded 
                  ? 'border-indigo-500/30 bg-white/[0.04] light:bg-white light:shadow-premium-xl' 
                  : 'hover:border-indigo-500/20 light:bg-white light:border-slate-200/60 light:shadow-premium-lg'
              )}>
                {/* Facility Header */}
                <div 
                  className="flex flex-col lg:flex-row items-center gap-5 cursor-pointer p-6 group"
                  onClick={() => setExpandedFacility(isExpanded ? null : facility.id)}
                >
                  <div className={cn(
                    'w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-500 shadow-md',
                    isExpanded ? 'scale-110 rotate-3' : 'group-hover:scale-105',
                    activeTab === 'hospitals' 
                      ? 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-indigo-500/20' 
                      : 'bg-gradient-to-br from-violet-500 to-violet-700 text-white shadow-violet-500/20'
                  )}>
                    {activeTab === 'hospitals' ? <Building2 size={26} strokeWidth={1.5} /> : <MapPin size={26} strokeWidth={1.5} />}
                  </div>
                  
                  <div className="flex-1 min-w-0 text-center lg:text-right">
                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-1.5">
                      <h3 className="text-xl font-black text-white light:text-slate-900 tracking-tight group-hover:text-indigo-400 transition-colors">{facility.nameAr}</h3>
                      <span className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] border border-emerald-500/20 light:bg-emerald-50 shadow-sm">
                        <CheckCircle size={14} />
                        Active System
                      </span>
                    </div>
                    <p className="text-sm text-white/30 light:text-slate-400 font-bold uppercase tracking-widest">{facility.nameEn}</p>
                  </div>
                  
                  {/* Quick Stats */}
                  <div className="flex items-center gap-6 py-3 px-5 rounded-2xl bg-white/5 border border-white/5 light:bg-slate-50 light:border-slate-100 shadow-inner">
                    <div className="text-center">
                      <div className="flex items-center gap-2 text-indigo-400 mb-1 justify-center">
                        <MessageSquare size={18} />
                        <span className="font-black text-lg tracking-tight">{consultCount}</span>
                      </div>
                      <p className="text-[10px] text-white/70 light:text-slate-500 font-black uppercase tracking-widest">Consultations</p>
                    </div>
                    <div className="w-px h-10 bg-white/10 light:bg-slate-200" />
                    <div className="text-center">
                      <div className="flex items-center gap-2 text-violet-400 mb-1 justify-center">
                        <Video size={18} />
                        <span className="font-black text-lg tracking-tight">{liveCount}</span>
                      </div>
                      <p className="text-[10px] text-white/70 light:text-slate-500 font-black uppercase tracking-widest">Live Sessions</p>
                    </div>
                    <div className="w-px h-10 bg-white/10 light:bg-slate-200" />
                    <div className="text-center">
                      <div className="flex items-center gap-2 text-amber-400 mb-1 justify-center">
                        <Clock size={18} />
                        <span className="font-black text-lg tracking-tight">{pendingCount}</span>
                      </div>
                      <p className="text-[10px] text-white/70 light:text-slate-500 font-black uppercase tracking-widest">Pending</p>
                    </div>
                  </div>
                  
                  <div className={cn(
                    'w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/20 transition-all duration-500 border border-white/5 light:bg-slate-50 light:border-slate-100 light:text-slate-400 group-hover:text-indigo-400 group-hover:border-indigo-500/30 group-hover:scale-110 shadow-sm',
                    isExpanded ? 'rotate-180 bg-indigo-600 text-white border-transparent' : ''
                  )}>
                    <ChevronDown size={20} strokeWidth={2.5} />
                  </div>
                </div>

                {/* Expanded Content - Consultations List */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.5, ease: "circOut" }}
                    >
                      <div className="px-10 pb-10 pt-4 border-t border-white/5 bg-indigo-500/[0.02] light:bg-slate-50/30">
                        <div className="flex items-center justify-between mb-6 mt-6 border-b border-white/5 pb-4 light:border-slate-100">
                          <h4 className="text-xl font-black text-white flex items-center gap-3 light:text-slate-900 tracking-tight">
                            <div className="p-2 rounded-xl bg-indigo-500/10 light:bg-white light:shadow-sm">
                              <FileText size={22} className="text-indigo-400 light:text-indigo-600" />
                            </div>
                            سجل الاستشارات والطلبات
                          </h4>
                          <GlowButton size="sm" variant="ghost" className="font-black text-indigo-400 light:text-indigo-600">
                            عرض التقرير المفصل
                          </GlowButton>
                        </div>

                        {/* Specialty Breakdown */}
                        {(() => {
                          const stat = hospitalConsultationStats.find(s => s.hospitalId === facility.id);
                          if (!stat) return null;
                          const maxVal = Math.max(...Object.values(stat.bySpecialty));
                          return (
                            <div className="mb-8 p-5 rounded-2xl bg-white/[0.02] border border-white/5 light:bg-white light:border-slate-100">
                              <h5 className="text-sm font-black text-white/50 light:text-slate-500 uppercase tracking-widest mb-4">توزيع الاستشارات حسب التخصص</h5>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {Object.entries(stat.bySpecialty).map(([key, val]) => {
                                  const meta = specialtyMeta[key];
                                  if (!meta || val === 0) return null;
                                  const pct = maxVal > 0 ? (val / maxVal) * 100 : 0;
                                  return (
                                    <div key={key}>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <span className={`text-xs font-bold ${meta.color}`}>{meta.label}</span>
                                        <span className="text-xs font-black text-white/60 light:text-slate-600">{val} استشارة</span>
                                      </div>
                                      <div className="h-2 rounded-full bg-white/10 light:bg-slate-100">
                                        <div className={`h-2 rounded-full ${meta.bar}`} style={{ width: `${pct}%` }} />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-white/5 light:border-slate-100">
                                <span className="text-xs text-white/30 light:text-slate-400">معدل الإجابة:</span>
                                <span className="text-sm font-black text-emerald-400">{Math.round((stat.answered / stat.total) * 100)}%</span>
                                <span className="text-xs text-white/30 light:text-slate-400 mr-4">متوسط وقت الرد:</span>
                                <span className="text-sm font-black text-amber-400">{stat.avgResponseHours} ساعة</span>
                              </div>
                            </div>
                          );
                        })()}
                        
                        {consultations.length > 0 ? (
                          <div className="grid gap-4">
                            {consultations.map((consultation, cIdx) => (
                              <motion.div
                                key={consultation.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: cIdx * 0.05 }}
                                className={cn(
                                  'p-6 rounded-[2rem] border transition-all duration-300 group/item cursor-pointer shadow-inner',
                                  'bg-white/[0.02] border-white/5 hover:border-indigo-500/30 hover:bg-white/[0.04]',
                                  'light:bg-white light:border-slate-100 light:hover:border-indigo-200 light:hover:shadow-premium'
                                )}
                              >
                                <div className="flex items-center justify-between gap-8">
                                  <div className="flex items-center gap-6 flex-1 min-w-0">
                                    <div className={cn(
                                      'w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-500 shadow-sm',
                                      consultation.type === 'live' 
                                        ? 'bg-violet-500/10 text-violet-400 group-hover/item:bg-violet-500 group-hover/item:text-white' 
                                        : 'bg-indigo-500/10 text-indigo-400 group-hover/item:bg-indigo-500 group-hover/item:text-white'
                                    )}>
                                      {consultation.type === 'live' ? <Video size={24} /> : <MessageSquare size={24} />}
                                    </div>
                                    
                                    <div className="flex-1 min-w-0">
                                      <div className="flex flex-wrap items-center gap-3 mb-2">
                                        <span className="px-3 py-1 rounded-lg bg-white/5 light:bg-slate-50 border border-white/5 light:border-slate-100 text-[10px] font-black text-white/30 light:text-slate-400 uppercase tracking-widest">{consultation.pathway}</span>
                                        {getStatusBadge(consultation.status)}
                                      </div>
                                      <p className="text-xl font-black text-white mb-2 line-clamp-1 group-hover/item:text-indigo-400 transition-colors light:text-slate-800">{consultation.question}</p>
                                      <div className="flex flex-wrap items-center gap-6 text-xs font-black text-white/20 light:text-slate-400 uppercase tracking-widest">
                                        <span className="flex items-center gap-2">
                                          <User size={14} className="text-indigo-500/50" />
                                          {consultation.askerName}
                                        </span>
                                        <span className="w-1 h-1 rounded-full bg-indigo-500/20" />
                                        <span className="flex items-center gap-2">
                                          <Calendar size={14} className="text-indigo-500/50" />
                                          {new Date(consultation.date).toLocaleDateString('ar-SA')}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="w-12 h-12 rounded-full bg-white/5 light:bg-slate-50 flex items-center justify-center border border-white/5 light:border-slate-100 group-hover/item:bg-indigo-600 group-hover/item:text-white group-hover/item:border-transparent transition-all">
                                    <ArrowLeft className="transform group-hover/item:-translate-x-1 transition-transform" size={24} strokeWidth={2.5} />
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-20 rounded-[3rem] border-dashed border-2 border-white/5 light:border-slate-200 bg-white/[0.01]">
                            <MessageSquare size={48} strokeWidth={1} className="mx-auto mb-4 text-white/10" />
                            <p className="text-xl text-white/20 light:text-slate-400 font-black">لا توجد استشارات نشطة حالياً</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {filteredFacilities.length === 0 && (
        <GlassCard className="text-center py-20 border-white/5">
          <Building2 size={48} className="mx-auto mb-4 text-white/20" />
          <h3 className="text-xl font-bold text-white mb-2">لا توجد نتائج</h3>
          <p className="text-white/50">جرب تغيير معايير البحث</p>
        </GlassCard>
      )}
    </div>
  );
}
