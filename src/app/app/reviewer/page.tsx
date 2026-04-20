'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  MessageSquare,
  Building,
  TrendingUp,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  GlassCard, 
  GlowButton, 
  StatusBadge, 
  FloatingStatCard,
  RiskIndicator 
} from '@/components/ui';
import { consultationCases, hospitals, pathwayMetadata } from '@/data/mock-data';

export default function ReviewerDashboardPage() {
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  // Filter cases that need review
  const pendingCases = consultationCases.filter(c => 
    c.status === 'submitted' || c.status === 'in_review'
  );
  
  const filteredCases = statusFilter 
    ? pendingCases.filter(c => c.status === statusFilter)
    : pendingCases;

  const getHospitalName = (id: string) => hospitals.find(h => h.id === id)?.nameAr || '';
  const getPathwayName = (pathway: string) => pathwayMetadata[pathway as keyof typeof pathwayMetadata]?.nameAr || '';

  // Stats
  const stats = {
    pending: consultationCases.filter(c => c.status === 'submitted').length,
    inReview: consultationCases.filter(c => c.status === 'in_review').length,
    approved: consultationCases.filter(c => c.status === 'approved').length,
    avgResponseTime: '4.2 ساعة',
  };

  return (
    <div className="space-y-10 p-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 light:border-slate-200/60">
        <div>
          <h1 className="text-4xl font-black text-white mb-3 light:text-slate-900 tracking-tight">لوحة المراجعة</h1>
          <p className="text-white/50 text-xl light:text-slate-500 font-medium">إدارة ومراجعة الاستشارات الواردة من المنشآت الصحية</p>
        </div>
        <div className="flex gap-3">
          <GlowButton variant="secondary" size="md" icon={<Filter size={18} />} className="light:shadow-sm">تصفية متقدمة</GlowButton>
        </div>
      </div>


      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <FloatingStatCard
          title="بانتظار المراجعة"
          value={stats.pending}
          subtitle="طلبات جديدة"
          icon={Clock}
          color="indigo"
          className="light:shadow-premium-lg"
        />
        <FloatingStatCard
          title="قيد المراجعة"
          value={stats.inReview}
          subtitle="حالات نشطة"
          icon={MessageSquare}
          color="indigo"
          className="light:shadow-premium-lg"
        />
        <FloatingStatCard
          title="تم الاعتماد"
          value={stats.approved}
          subtitle="إجمالي المنجز"
          icon={CheckCircle}
          color="indigo"
          className="light:shadow-premium-lg"
        />
        <FloatingStatCard
          title="متوسط وقت الرد"
          value={stats.avgResponseTime}
          subtitle="مستوى الأداء"
          icon={TrendingUp}
          color="indigo"
          className="light:shadow-premium-lg"
        />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-6 p-2">
        <div className="flex items-center gap-3 text-white/40 light:text-slate-400">
          <Filter size={20} />
          <span className="text-sm font-black uppercase tracking-widest">تصفية</span>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => setStatusFilter(null)}
            className={cn(
              'px-6 py-2.5 rounded-2xl text-sm font-black transition-all whitespace-nowrap uppercase tracking-wider',
              !statusFilter
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 light:bg-indigo-600 light:text-white'
                : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 light:bg-white light:text-slate-600 light:border-slate-200 light:hover:bg-slate-50 light:shadow-sm'
            )}
          >
            الكل ({pendingCases.length})
          </button>
          <button
            onClick={() => setStatusFilter('submitted')}
            className={cn(
              'px-6 py-2.5 rounded-2xl text-sm font-black transition-all whitespace-nowrap uppercase tracking-wider',
              statusFilter === 'submitted'
                ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20 light:bg-amber-500 light:text-white'
                : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 light:bg-white light:text-slate-600 light:border-slate-200 light:hover:bg-slate-50 light:shadow-sm'
            )}
          >
            جديدة ({stats.pending})
          </button>
          <button
            onClick={() => setStatusFilter('in_review')}
            className={cn(
              'px-6 py-2.5 rounded-2xl text-sm font-black transition-all whitespace-nowrap uppercase tracking-wider',
              statusFilter === 'in_review'
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 light:bg-indigo-500 light:text-white'
                : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 light:bg-white light:text-slate-600 light:border-slate-200 light:hover:bg-slate-50 light:shadow-sm'
            )}
          >
            قيد المراجعة ({stats.inReview})
          </button>
        </div>
      </div>


      {/* Cases List */}
      <div className="space-y-6">
        {filteredCases.map((consultation, idx) => (
          <motion.div
            key={consultation.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -4 }}
            className="group"
          >
            <GlassCard className="p-8 hover:border-indigo-500/30 transition-all duration-500 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
              <div className="flex flex-col lg:flex-row items-start justify-between gap-8">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-4 mb-6">
                    <span className="text-[10px] text-indigo-400 font-black tracking-[0.2em] bg-indigo-500/10 px-3 py-1 rounded-lg border border-indigo-500/20 light:bg-indigo-50 light:text-indigo-600 uppercase">
                      CASE {consultation.caseNumber}
                    </span>
                    <StatusBadge status={consultation.status} size="sm" />
                    <span className="px-3 py-1 rounded-lg bg-white/5 light:bg-slate-50 border border-white/5 light:border-slate-100 text-[10px] font-black text-white/30 light:text-slate-400 uppercase tracking-widest">
                      {getPathwayName(consultation.pathway)}
                    </span>
                  </div>
                  
                  <h3 className="text-2xl font-black text-white mb-3 light:text-slate-900 tracking-tight group-hover:text-indigo-400 transition-colors line-clamp-1">{consultation.subject}</h3>
                  <p className="text-lg text-white/50 mb-8 line-clamp-2 light:text-slate-600 font-medium leading-relaxed max-w-4xl">{consultation.description}</p>
                  
                  <div className="flex flex-wrap items-center gap-8 py-4 px-6 rounded-2xl bg-white/5 border border-white/5 light:bg-slate-50 light:border-slate-100 w-fit">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                        <Building size={20} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-white/20 light:text-slate-400 uppercase tracking-widest">المنشأة</span>
                        <span className="text-sm font-black text-white/60 light:text-slate-700">{getHospitalName(consultation.hospitalId)}</span>
                      </div>
                    </div>
                    <div className="w-px h-8 bg-white/10 light:bg-slate-200" />
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                        <Clock size={20} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-white/20 light:text-slate-400 uppercase tracking-widest">تاريخ التقديم</span>
                        <span className="text-sm font-black text-white/60 light:text-slate-700">{new Date(consultation.createdAt).toLocaleDateString('ar-SA')}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between self-stretch gap-6 min-w-[200px]">
                  {consultation.riskLevel && (
                    <RiskIndicator level={consultation.riskLevel} size="md" className="shadow-lg" />
                  )}
                  
                  <div className="flex items-center gap-3 mt-auto w-full lg:w-auto">
                    {consultation.status === 'submitted' && (
                      <GlowButton size="md" variant="secondary" className="rounded-2xl flex-1 lg:flex-none">
                        استلام
                      </GlowButton>
                    )}
                    <Link href={`/app/consultations/${consultation.id}`} className="flex-1 lg:flex-none">
                      <GlowButton size="md" variant="primary" className="rounded-2xl w-full">
                        مراجعة
                      </GlowButton>
                    </Link>
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ))}

        {filteredCases.length === 0 && (
          <GlassCard className="text-center py-12">
            <CheckCircle size={48} className="mx-auto mb-4 text-emerald-400" />
            <h3 className="text-xl font-semibold text-white mb-2">لا توجد استشارات معلقة</h3>
            <p className="text-white/50">تم مراجعة جميع الاستشارات الواردة</p>
          </GlassCard>
        )}
      </div>

      {/* Quick Actions */}
      <GlassCard className="p-10 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[2.5rem]">
        <div className="flex items-center gap-4 mb-10">
          <div className="p-3 rounded-2xl bg-indigo-500/10 light:bg-indigo-50">
            <TrendingUp size={24} className="text-indigo-400 light:text-indigo-600" />
          </div>
          <h3 className="text-2xl font-black text-white light:text-slate-900 tracking-tight">إجراءات سريعة للمراجع</h3>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <button className="p-8 rounded-[2rem] bg-white/5 border border-white/5 hover:border-amber-500/30 transition-all text-right group light:bg-slate-50 light:border-slate-100 light:hover:bg-white light:hover:border-indigo-200 light:hover:shadow-premium shadow-inner">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <AlertTriangle size={32} className="text-amber-400" />
            </div>
            <h4 className="text-xl font-black text-white mb-2 light:text-slate-800 tracking-tight">الاستشارات العاجلة</h4>
            <p className="text-base text-white/40 light:text-slate-500 font-medium">عرض الحالات ذات الأولوية العالية والمخاطر الحرجة</p>
          </button>
          
          <button className="p-8 rounded-[2rem] bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-all text-right group light:bg-slate-50 light:border-slate-100 light:hover:bg-white light:hover:border-indigo-200 light:hover:shadow-premium shadow-inner">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <TrendingUp size={32} className="text-indigo-400 light:text-indigo-600" />
            </div>
            <h4 className="text-xl font-black text-white mb-2 light:text-slate-800 tracking-tight">تحليلات الأداء</h4>
            <p className="text-base text-white/40 light:text-slate-500 font-medium">إحصائيات دقيقة حول سرعة وجودة عمليات المراجعة</p>
          </button>
          
          <button className="p-8 rounded-[2rem] bg-white/5 border border-white/5 hover:border-violet-500/30 transition-all text-right group light:bg-slate-50 light:border-slate-100 light:hover:bg-white light:hover:border-indigo-200 light:hover:shadow-premium shadow-inner">
            <div className="w-14 h-14 rounded-2xl bg-violet-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Building size={32} className="text-violet-400 light:text-violet-600" />
            </div>
            <h4 className="text-xl font-black text-white mb-2 light:text-slate-800 tracking-tight">إدارة المنشآت</h4>
            <p className="text-base text-white/40 light:text-slate-500 font-medium">متابعة أداء المستشفيات والمراكز الصحية في النظام</p>
          </button>
        </div>
      </GlassCard>

    </div>
  );
}
