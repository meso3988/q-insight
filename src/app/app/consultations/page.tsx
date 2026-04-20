'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Search, Filter, Plus, MessageSquare, Building, Calendar, ArrowLeft, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton, StatusBadge, EmptyState } from '@/components/ui';
import { hospitals, pathwayMetadata } from '@/data/mock-data';

interface Consultation {
  id: string;
  case_number: string;
  subject: string;
  status: string;
  specialty: string;
  facility_id: string;
  created_at: string;
}

export default function ConsultationsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/consultations/my')
      .then(r => r.json())
      .then(d => { setConsultations(d.consultations || []); setIsLoading(false); })
      .catch(() => setIsLoading(false));
  }, []);

  const filteredCases = consultations.filter(c => {
    const matchesSearch = !searchQuery ||
      c.subject.includes(searchQuery) ||
      c.case_number.includes(searchQuery);
    const matchesStatus = !statusFilter || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getHospitalName = (id: string) => hospitals.find(h => h.id === id)?.nameAr || id || '';
  const getPathwayName = (pathway: string) => pathwayMetadata[pathway as keyof typeof pathwayMetadata]?.nameAr || pathway || '';

  return (
    <div className="space-y-10 p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 light:border-slate-200/60">
        <div>
          <h1 className="text-4xl font-black text-white mb-3 light:text-slate-900 tracking-tight">استشاراتي</h1>
          <p className="text-white/50 text-xl light:text-slate-500 font-medium max-w-2xl">إدارة ومتابعة جميع الاستشارات العلمية والمهنية المقدمة للمنصة</p>
        </div>
        <Link href="/app/consultation/new">
          <GlowButton icon={<Plus size={22} strokeWidth={2.5} />} variant="primary" size="lg" className="rounded-2xl px-10">
            استشارة جديدة
          </GlowButton>
        </Link>
      </div>

      {/* Filters */}
      <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[2.5rem]">
        <div className="flex flex-col lg:flex-row gap-8 items-center">
          <div className="relative flex-1 w-full group">
            <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-indigo-400 light:text-slate-400 light:group-focus-within:text-indigo-600 transition-colors" size={22} />
            <input
              type="text"
              placeholder="ابحث برقم الاستشارة، العنوان، أو الكلمات الدلالية..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                'w-full h-14 pr-14 pl-6 rounded-[2rem] text-xl font-medium transition-all duration-300',
                'bg-white/[0.03] border border-white/5 text-white shadow-inner',
                'light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder:text-slate-400',
                'focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/50 light:focus:bg-white'
              )}
            />
          </div>
          
          <div className="flex items-center gap-4 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 no-scrollbar">
            <div className="flex items-center gap-3 text-white/30 ml-2 light:text-slate-400">
              <Filter size={20} />
              <span className="text-xs font-black uppercase tracking-widest">تصفية</span>
            </div>
            {[
              { value: 'all',          label: 'الكل' },
              { value: 'pending',      label: 'مقدمة' },
              { value: 'under_review', label: 'قيد المراجعة' },
              { value: 'answered',     label: 'معتمدة' },
              { value: 'closed',       label: 'مغلقة' },
            ].map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setStatusFilter(value === 'all' ? null : value)}
                className={cn(
                  'px-6 py-2.5 rounded-2xl text-sm font-black transition-all whitespace-nowrap uppercase tracking-wider',
                  (value === 'all' && !statusFilter) || statusFilter === value
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 light:bg-white light:text-slate-600 light:border-slate-200 light:hover:bg-slate-50 light:shadow-sm'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>


      {/* Consultations List */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={40} className="animate-spin text-indigo-400" />
          </div>
        ) : filteredCases.length > 0 ? (
          <motion.div 
            layout
            className="grid gap-4"
          >
            {filteredCases.map((consultation, idx) => (
              <motion.div
                key={consultation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -4 }}
                className="group"
              >
                <Link href={`/app/consultations/${consultation.id}`}>
                  <GlassCard className="p-10 hover:border-indigo-500/30 transition-all duration-500 light:bg-white light:border-slate-200/60 light:shadow-premium-lg light:hover:shadow-premium-xl rounded-[2.5rem] relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-1.5 h-full bg-gradient-to-b from-indigo-500/0 via-indigo-500/50 to-indigo-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-4 mb-6">
                          <span className="text-[10px] text-indigo-400 font-black tracking-[0.2em] bg-indigo-500/10 px-3 py-1 rounded-lg border border-indigo-500/20 light:bg-indigo-50 light:text-indigo-600 uppercase">
                            CASE {consultation.case_number}
                          </span>
                          <span className={cn(
                            'px-3 py-1 rounded-full text-xs font-bold border',
                            consultation.status === 'pending'      && 'bg-amber-500/10 text-amber-400 border-amber-500/20',
                            consultation.status === 'under_review' && 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
                            consultation.status === 'answered'     && 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                            consultation.status === 'closed'       && 'bg-white/5 text-white/40 border-white/10',
                          )}>
                            {consultation.status === 'pending'      ? 'مقدمة' :
                             consultation.status === 'under_review' ? 'قيد المراجعة' :
                             consultation.status === 'answered'     ? 'تم الرد' :
                             consultation.status === 'closed'       ? 'مغلقة' : consultation.status}
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-white/5 light:bg-slate-50 border border-white/5 light:border-slate-100 text-[10px] font-black text-white/30 light:text-slate-400 uppercase tracking-widest">
                            {getPathwayName(consultation.specialty)}
                          </span>
                        </div>
                        <h3 className="text-2xl font-black text-white mb-3 group-hover:text-indigo-400 transition-colors light:text-slate-900 tracking-tight line-clamp-1">
                          {consultation.subject}
                        </h3>
                        <div className="flex flex-wrap items-center gap-8 py-4 px-6 rounded-2xl bg-white/5 border border-white/5 light:bg-slate-50 light:border-slate-100 w-fit">
                          <div className="flex items-center gap-3">
                            <Building size={18} className="text-indigo-400/50" />
                            <div className="flex flex-col">
                              <span className="text-[10px] font-black text-white/20 light:text-slate-400 uppercase tracking-widest">المنشأة</span>
                              <span className="text-sm font-black text-white/60 light:text-slate-700">{getHospitalName(consultation.facility_id)}</span>
                            </div>
                          </div>
                          <div className="w-px h-8 bg-white/10 light:bg-slate-200" />
                          <div className="flex items-center gap-3">
                            <Calendar size={18} className="text-indigo-400/50" />
                            <div className="flex flex-col">
                              <span className="text-[10px] font-black text-white/20 light:text-slate-400 uppercase tracking-widest">التاريخ</span>
                              <span className="text-sm font-black text-white/60 light:text-slate-700">{new Date(consultation.created_at).toLocaleDateString('ar-SA')}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-8 border-t lg:border-t-0 lg:border-r border-white/5 light:border-slate-100 pt-6 lg:pt-0 lg:pr-10">
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-black text-white/20 light:text-slate-400 uppercase tracking-widest">عرض التفاصيل</span>
                          <div className="w-12 h-12 rounded-full bg-white/5 light:bg-slate-50 flex items-center justify-center border border-white/5 light:border-slate-100 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-transparent transition-all">
                            <ArrowLeft className="transform group-hover:-translate-x-1 transition-transform" size={24} strokeWidth={2.5} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
              </Link>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <EmptyState
              icon={MessageSquare}
              title="لا توجد استشارات"
              description="لم يتم العثور على استشارات تطابق معايير البحث"
              action={
                <Link href="/app/consultation/new">
                  <GlowButton size="md" variant="primary">إنشاء استشارة جديدة</GlowButton>
                </Link>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
