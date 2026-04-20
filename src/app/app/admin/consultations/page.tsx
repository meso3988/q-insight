'use client';

import { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { pathwayMetadata } from '@/data/mock-data';
import { useSearchParams } from 'next/navigation';
import {
  MessageSquare, Search, Clock, CheckCircle, AlertCircle,
  Calendar, Tag, Loader2, Bot, Eye
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton } from '@/components/ui';

interface DbConsultation {
  id: string;
  case_number: string;
  subject: string;
  description: string;
  status: string;
  specialty: string;
  facility_id: string;
  ai_answer: string | null;
  consultant_answer: string | null;
  created_at: string;
  profiles: { full_name: string | null; email: string | null } | null;
}

const statusConfig: Record<string, { label: string; icon: React.ElementType; cls: string }> = {
  pending:      { label: 'في الانتظار',   icon: Clock,        cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  under_review: { label: 'قيد المراجعة', icon: Loader2,       cls: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  answered:     { label: 'تم الرد',       icon: CheckCircle,  cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  closed:       { label: 'مغلقة',         icon: CheckCircle,  cls: 'bg-white/5 text-white/40 border-white/10' },
};

function ConsultationsContent() {
  const searchParams = useSearchParams();
  const userRole = searchParams.get('role') || 'admin';
  const userSpecialty = searchParams.get('specialty');

  const [consultations, setConsultations] = useState<DbConsultation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const url = userRole === 'consultant' && userSpecialty
      ? `/api/consultations/all?specialty=${userSpecialty}`
      : '/api/consultations/all';
    fetch(url)
      .then(r => r.json())
      .then(d => { setConsultations(d.consultations || []); setIsLoading(false); })
      .catch(() => setIsLoading(false));
  }, [userRole, userSpecialty]);

  const filtered = consultations.filter(c => {
    const matchesSearch = !searchQuery ||
      c.subject.includes(searchQuery) ||
      c.case_number.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getTimeSince = (d: string) => {
    const h = Math.floor((Date.now() - new Date(d).getTime()) / 3600000);
    if (h < 1) return 'منذ أقل من ساعة';
    if (h < 24) return `منذ ${h} ساعة`;
    return `منذ ${Math.floor(h / 24)} يوم`;
  };

  return (
    <div className="space-y-8 p-6 max-w-[1600px] mx-auto">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-3xl font-black text-white light:text-slate-900">طلبات الاستشارات</h1>
        <p className="text-white/50 mt-1">إدارة ومتابعة الاستشارات الواردة من المنشآت الصحية</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'الإجمالي', value: consultations.length, cls: 'text-white' },
          { label: 'في الانتظار', value: consultations.filter(c => c.status === 'pending').length, cls: 'text-amber-400' },
          { label: 'قيد المراجعة', value: consultations.filter(c => c.status === 'under_review').length, cls: 'text-indigo-400' },
          { label: 'تم الرد', value: consultations.filter(c => c.status === 'answered').length, cls: 'text-emerald-400' },
        ].map(s => (
          <GlassCard key={s.label} className="text-center p-6 rounded-2xl">
            <div className={cn('text-4xl font-black mb-1', s.cls)}>{s.value}</div>
            <p className="text-xs font-bold text-white/40 uppercase tracking-wider">{s.label}</p>
          </GlassCard>
        ))}
      </div>

      {/* Filters */}
      <GlassCard className="p-5 rounded-2xl">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="ابحث بالعنوان أو رقم الاستشارة..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full h-12 pr-12 pl-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-indigo-500/50"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {['all', 'pending', 'under_review', 'answered'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-bold transition-all',
                  statusFilter === s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white/5 text-white/50 hover:bg-white/10'
                )}
              >
                {s === 'all' ? 'الكل' : (statusConfig[s]?.label || s)}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 size={40} className="animate-spin text-indigo-400" /></div>
      ) : filtered.length === 0 ? (
        <GlassCard className="text-center py-16">
          <MessageSquare size={48} className="text-white/20 mx-auto mb-4" />
          <p className="text-white/50">لا توجد استشارات</p>
        </GlassCard>
      ) : (
        <AnimatePresence>
          <div className="space-y-3">
            {filtered.map((c, idx) => {
              const st = statusConfig[c.status] || statusConfig.pending;
              const StIcon = st.icon;
              const pathwayName = pathwayMetadata[c.specialty as keyof typeof pathwayMetadata]?.nameAr || c.specialty;
              return (
                <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }}>
                  <GlassCard className="p-6 rounded-2xl hover:border-indigo-500/30 transition-all">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <span className="text-[10px] font-black text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-lg border border-indigo-500/20 uppercase tracking-widest">
                            {c.case_number}
                          </span>
                          <span className={cn('px-3 py-1 rounded-full text-[10px] font-black border flex items-center gap-1.5', st.cls)}>
                            <StIcon size={12} className={c.status === 'under_review' ? 'animate-spin' : ''} />
                            {st.label}
                          </span>
                          <span className="px-3 py-1 rounded-full text-[10px] font-black bg-white/5 border border-white/10 text-white/40 flex items-center gap-1.5">
                            <Tag size={11} />{pathwayName}
                          </span>
                          {c.ai_answer && !c.consultant_answer && (
                            <span className="px-3 py-1 rounded-full text-[10px] font-black bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center gap-1.5">
                              <Bot size={11} />بانتظار مراجعتك
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-white line-clamp-1 mb-2">{c.subject}</h3>
                        <div className="flex items-center gap-4 text-sm text-white/40">
                          <span className="flex items-center gap-1.5"><Calendar size={14} />{getTimeSince(c.created_at)}</span>
                          {c.profiles?.full_name && <span>• {c.profiles.full_name}</span>}
                        </div>
                      </div>
                      <Link href={`/app/admin/consultations/${c.id}?role=${userRole}&specialty=${userSpecialty || ''}`}>
                        <GlowButton
                          size="md"
                          variant={c.status === 'pending' || (c.ai_answer && !c.consultant_answer) ? 'primary' : 'ghost'}
                          icon={c.status === 'pending' ? <Bot size={18} /> : <Eye size={18} />}
                        >
                          {c.status === 'pending' ? 'توليد إجابة AI' :
                           (c.ai_answer && !c.consultant_answer) ? 'مراجعة واعتماد' : 'عرض'}
                        </GlowButton>
                      </Link>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}

export default function AdminConsultationsPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><Loader2 size={40} className="animate-spin text-indigo-400" /></div>}>
      <ConsultationsContent />
    </Suspense>
  );
}
