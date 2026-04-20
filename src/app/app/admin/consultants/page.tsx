'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Clock,
  CheckCircle2,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  Star,
  ChevronRight,
  BarChart3,
  Award,
  AlertCircle,
  X,
  ArrowUpDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton } from '@/components/ui';
import { consultantStats, ConsultantStat } from '@/data/mock-data';

const specialtyColors: Record<string, { bg: string; border: string; text: string; bar: string }> = {
  cyan:    { bg: 'bg-cyan-500/10',    border: 'border-cyan-500/30',    text: 'text-cyan-400',    bar: 'bg-cyan-500' },
  amber:   { bg: 'bg-amber-500/10',   border: 'border-amber-500/30',   text: 'text-amber-400',   bar: 'bg-amber-500' },
  rose:    { bg: 'bg-rose-500/10',    border: 'border-rose-500/30',    text: 'text-rose-400',    bar: 'bg-rose-500' },
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400', bar: 'bg-emerald-500' },
  violet:  { bg: 'bg-violet-500/10',  border: 'border-violet-500/30',  text: 'text-violet-400',  bar: 'bg-violet-500' },
};

type SortKey = 'totalAssigned' | 'answered' | 'avgResponseHours' | 'satisfactionScore' | 'thisMonth';

function StarRating({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={12}
          className={i <= Math.round(score) ? 'text-amber-400 fill-amber-400' : 'text-white/20'}
        />
      ))}
      <span className="text-sm font-bold text-white/70 mr-1">{score.toFixed(1)}</span>
    </div>
  );
}

function StatusDot({ status }: { status: string }) {
  const map: Record<string, { color: string; label: string }> = {
    answered:  { color: 'bg-emerald-400', label: 'تمت الإجابة' },
    in_review: { color: 'bg-amber-400',   label: 'قيد المراجعة' },
    pending:   { color: 'bg-rose-400',    label: 'معلق' },
  };
  const s = map[status] || { color: 'bg-white/20', label: status };
  return (
    <span className="flex items-center gap-1.5 text-xs font-medium text-white/60">
      <span className={cn('w-2 h-2 rounded-full', s.color)} />
      {s.label}
    </span>
  );
}

function ConsultantDetailPanel({ consultant, onClose }: { consultant: ConsultantStat; onClose: () => void }) {
  const colors = specialtyColors[consultant.specialtyColor] || specialtyColors.cyan;
  const completionRate = Math.round((consultant.answered / consultant.totalAssigned) * 100);
  const trendDiff = consultant.thisMonth - consultant.lastMonth;

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      className="space-y-6"
    >
      {/* Header */}
      <GlassCard className="p-6 light:bg-white light:border-slate-200/60 rounded-[2rem]">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className={cn('w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-lg', colors.bg, colors.border, 'border-2')}>
              {consultant.avatar}
            </div>
            <div>
              <h2 className="text-2xl font-black text-white light:text-slate-900">{consultant.nameAr}</h2>
              <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border mt-1', colors.bg, colors.border, colors.text)}>
                {consultant.specialtyLabel}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-4 mb-6">
          <StarRating score={consultant.satisfactionScore} />
          <span className="text-white/30 text-sm">تقييم المستفيدين</span>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'إجمالي الاستشارات', value: consultant.totalAssigned, icon: MessageSquare, color: 'text-indigo-400' },
            { label: 'تمت الإجابة',        value: consultant.answered,      icon: CheckCircle2,  color: 'text-emerald-400' },
            { label: 'قيد المراجعة',       value: consultant.inReview,      icon: Clock,         color: 'text-amber-400' },
            { label: 'معلق',               value: consultant.pending,       icon: AlertCircle,   color: 'text-rose-400' },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 light:bg-slate-50 light:border-slate-100 text-center">
                <Icon size={20} className={cn('mx-auto mb-2', s.color)} />
                <p className="text-2xl font-black text-white light:text-slate-900">{s.value}</p>
                <p className="text-xs text-white/40 light:text-slate-500 mt-1">{s.label}</p>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Performance Metrics */}
      <GlassCard className="p-6 light:bg-white light:border-slate-200/60 rounded-[2rem]">
        <h3 className="text-lg font-black text-white light:text-slate-900 mb-5">مؤشرات الأداء</h3>
        <div className="space-y-5">
          {/* Completion Rate */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-white/60 light:text-slate-500">معدل الإنجاز</span>
              <span className="text-sm font-bold text-white light:text-slate-800">{completionRate}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 light:bg-slate-100">
              <motion.div
                className={cn('h-2 rounded-full', colors.bar)}
                initial={{ width: 0 }}
                animate={{ width: `${completionRate}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Avg Response */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 light:bg-slate-50 light:border-slate-100">
            <div className="flex items-center gap-3">
              <Clock size={18} className="text-amber-400" />
              <span className="text-sm text-white/60 light:text-slate-500">متوسط وقت الرد</span>
            </div>
            <span className="text-xl font-black text-white light:text-slate-900">{consultant.avgResponseHours} ساعة</span>
          </div>

          {/* This Month vs Last Month */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 light:bg-slate-50 light:border-slate-100">
            <div className="flex items-center gap-3">
              <BarChart3 size={18} className="text-indigo-400" />
              <span className="text-sm text-white/60 light:text-slate-500">هذا الشهر</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xl font-black text-white light:text-slate-900">{consultant.thisMonth}</span>
              <span className={cn('flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full', trendDiff >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400')}>
                {trendDiff >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {Math.abs(trendDiff)} عن الشهر الماضي
              </span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Recent Consultations */}
      <GlassCard className="p-6 light:bg-white light:border-slate-200/60 rounded-[2rem]">
        <h3 className="text-lg font-black text-white light:text-slate-900 mb-4">آخر الاستشارات</h3>
        <div className="space-y-3">
          {consultant.recentConsultations.map((c) => (
            <div key={c.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 light:bg-slate-50 light:border-slate-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white light:text-slate-800 truncate">{c.subject}</p>
                  <p className="text-xs text-white/40 light:text-slate-400 mt-0.5">{c.hospital}</p>
                </div>
                <StatusDot status={c.status} />
              </div>
              <div className="flex items-center gap-3 mt-2">
                <span className={cn('px-2 py-0.5 rounded text-[10px] font-bold', colors.bg, colors.text)}>{c.pathway}</span>
                <span className="text-[10px] text-white/30">{c.date}</span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </motion.div>
  );
}

export default function ConsultantAnalyticsPage() {
  const [selectedConsultant, setSelectedConsultant] = useState<ConsultantStat | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('totalAssigned');
  const [sortAsc, setSortAsc] = useState(false);

  const sorted = [...consultantStats].sort((a, b) => {
    const diff = a[sortKey] - b[sortKey];
    return sortAsc ? diff : -diff;
  });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(false); }
  };

  const SortButton = ({ label, k }: { label: string; k: SortKey }) => (
    <button
      onClick={() => handleSort(k)}
      className={cn(
        'flex items-center gap-1 text-xs font-black uppercase tracking-widest transition-colors',
        sortKey === k ? 'text-indigo-400 light:text-indigo-600' : 'text-white/30 light:text-slate-400 hover:text-white/60'
      )}
    >
      {label}
      <ArrowUpDown size={12} />
    </button>
  );

  return (
    <div className="space-y-8 p-4 md:p-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="border-b border-white/10 pb-6 light:border-slate-200/60">
        <h1 className="text-3xl md:text-4xl font-black text-white light:text-slate-900 tracking-tight mb-2">إحصائيات المستشارين</h1>
        <p className="text-white/50 light:text-slate-500 text-lg">مقارنة الأداء والاطلاع على لوحة تحكم كل مستشار</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'إجمالي المستشارين', value: consultantStats.length,                                                    icon: Users,       color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
          { label: 'إجمالي الاستشارات', value: consultantStats.reduce((s, c) => s + c.totalAssigned, 0),                  icon: MessageSquare, color: 'text-cyan-400',   bg: 'bg-cyan-500/10' },
          { label: 'متوسط وقت الرد',    value: `${Math.round(consultantStats.reduce((s, c) => s + c.avgResponseHours, 0) / consultantStats.length)} ساعة`, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { label: 'أعلى تقييم',        value: `${Math.max(...consultantStats.map(c => c.satisfactionScore)).toFixed(1)} ★`, icon: Award,      color: 'text-rose-400',   bg: 'bg-rose-500/10' },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <GlassCard key={s.label} className="p-5 light:bg-white light:border-slate-200/60 rounded-[1.5rem]">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', s.bg)}>
                <Icon size={20} className={s.color} />
              </div>
              <p className="text-2xl font-black text-white light:text-slate-900">{s.value}</p>
              <p className="text-xs text-white/40 light:text-slate-500 mt-1">{s.label}</p>
            </GlassCard>
          );
        })}
      </div>

      <div className={cn('grid gap-8', selectedConsultant ? 'lg:grid-cols-[1fr_420px]' : 'grid-cols-1')}>
        {/* Comparison Table */}
        <div className="space-y-6">
          <GlassCard className="p-0 light:bg-white light:border-slate-200/60 rounded-[2rem] overflow-hidden">
            <div className="p-6 border-b border-white/5 light:border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-black text-white light:text-slate-900">مقارنة المستشارين</h2>
              <p className="text-xs text-white/30 light:text-slate-400">اضغط على أي مستشار لعرض لوحة التحكم</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5 light:border-slate-100 bg-white/[0.02] light:bg-slate-50">
                    <th className="text-right py-4 px-6 text-xs font-black text-white/30 light:text-slate-400 uppercase tracking-widest">المستشار</th>
                    <th className="text-center py-4 px-4"><SortButton label="الإجمالي" k="totalAssigned" /></th>
                    <th className="text-center py-4 px-4"><SortButton label="مُجاب" k="answered" /></th>
                    <th className="text-center py-4 px-4"><SortButton label="وقت الرد" k="avgResponseHours" /></th>
                    <th className="text-center py-4 px-4"><SortButton label="هذا الشهر" k="thisMonth" /></th>
                    <th className="text-center py-4 px-4"><SortButton label="التقييم" k="satisfactionScore" /></th>
                    <th className="text-center py-4 px-4 text-xs font-black text-white/30 uppercase tracking-widest">الإنجاز</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.03] light:divide-slate-50">
                  {sorted.map((c, idx) => {
                    const colors = specialtyColors[c.specialtyColor] || specialtyColors.cyan;
                    const rate = Math.round((c.answered / c.totalAssigned) * 100);
                    const trendDiff = c.thisMonth - c.lastMonth;
                    const isSelected = selectedConsultant?.id === c.id;

                    return (
                      <motion.tr
                        key={c.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => setSelectedConsultant(isSelected ? null : c)}
                        className={cn(
                          'cursor-pointer transition-all duration-200',
                          isSelected
                            ? 'bg-indigo-500/10 light:bg-indigo-50/60'
                            : 'hover:bg-white/[0.02] light:hover:bg-slate-50/50'
                        )}
                      >
                        {/* Name */}
                        <td className="py-5 px-6">
                          <div className="flex items-center gap-3">
                            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-base font-black text-white', colors.bg, colors.border, 'border')}>
                              {c.avatar}
                            </div>
                            <div>
                              <p className="font-bold text-white light:text-slate-900 text-sm">{c.nameAr}</p>
                              <span className={cn('text-[10px] font-bold', colors.text)}>{c.specialtyLabel}</span>
                            </div>
                            {isSelected && <ChevronRight size={14} className="text-indigo-400 mr-auto" />}
                          </div>
                        </td>
                        {/* Total */}
                        <td className="py-5 px-4 text-center">
                          <span className="text-lg font-black text-white light:text-slate-900">{c.totalAssigned}</span>
                        </td>
                        {/* Answered */}
                        <td className="py-5 px-4 text-center">
                          <span className="text-sm font-bold text-emerald-400">{c.answered}</span>
                        </td>
                        {/* Avg Response */}
                        <td className="py-5 px-4 text-center">
                          <span className={cn(
                            'px-2 py-1 rounded-lg text-xs font-bold',
                            c.avgResponseHours <= 20 ? 'bg-emerald-500/10 text-emerald-400' :
                            c.avgResponseHours <= 30 ? 'bg-amber-500/10 text-amber-400' :
                            'bg-rose-500/10 text-rose-400'
                          )}>
                            {c.avgResponseHours}h
                          </span>
                        </td>
                        {/* This Month */}
                        <td className="py-5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <span className="text-sm font-bold text-white light:text-slate-800">{c.thisMonth}</span>
                            <span className={cn('text-[10px] font-bold', trendDiff >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
                              {trendDiff >= 0 ? '▲' : '▼'}{Math.abs(trendDiff)}
                            </span>
                          </div>
                        </td>
                        {/* Rating */}
                        <td className="py-5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Star size={12} className="text-amber-400 fill-amber-400" />
                            <span className="text-sm font-bold text-white light:text-slate-800">{c.satisfactionScore.toFixed(1)}</span>
                          </div>
                        </td>
                        {/* Completion Bar */}
                        <td className="py-5 px-4">
                          <div className="flex items-center gap-2 min-w-[80px]">
                            <div className="flex-1 h-1.5 rounded-full bg-white/10 light:bg-slate-200">
                              <div className={cn('h-1.5 rounded-full', colors.bar)} style={{ width: `${rate}%` }} />
                            </div>
                            <span className="text-xs font-bold text-white/50 light:text-slate-500 w-8">{rate}%</span>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </GlassCard>

          {/* Visual Bar Comparison */}
          <GlassCard className="p-6 light:bg-white light:border-slate-200/60 rounded-[2rem]">
            <h3 className="text-lg font-black text-white light:text-slate-900 mb-6">مقارنة بصرية — إجمالي الاستشارات</h3>
            <div className="space-y-4">
              {[...consultantStats].sort((a, b) => b.totalAssigned - a.totalAssigned).map((c) => {
                const colors = specialtyColors[c.specialtyColor] || specialtyColors.cyan;
                const max = Math.max(...consultantStats.map(x => x.totalAssigned));
                const pct = (c.totalAssigned / max) * 100;
                return (
                  <div key={c.id} className="flex items-center gap-4">
                    <span className="text-sm font-bold text-white/70 light:text-slate-700 w-32 text-right shrink-0 truncate">{c.nameAr}</span>
                    <div className="flex-1 h-7 rounded-xl bg-white/5 light:bg-slate-100 overflow-hidden">
                      <motion.div
                        className={cn('h-full rounded-xl flex items-center px-3', colors.bar)}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
                      >
                        <span className="text-white text-xs font-black">{c.totalAssigned}</span>
                      </motion.div>
                    </div>
                    <span className={cn('text-xs font-bold w-14 text-left', colors.text)}>{c.specialtyLabel}</span>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>

        {/* Detail Panel */}
        <AnimatePresence>
          {selectedConsultant && (
            <ConsultantDetailPanel
              consultant={selectedConsultant}
              onClose={() => setSelectedConsultant(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
