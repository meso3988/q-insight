'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown,
  BarChart3, 
  Activity,
  Clock,
  CheckCircle,
  AlertTriangle,
  Building,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Target,
  ShieldCheck,
  CalendarDays,
  Download,
  Filter,
  Sparkles,
  Award,
  MessageSquare,
  Eye,
  Bot,
  FileText,
  Flame,
  CircleDot
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton, ComplianceRing } from '@/components/ui';
import { analyticsSnapshot, hospitals, phcCenters, pathwayMetadata, consultationCases, users } from '@/data/mock-data';

// Deterministic monthly data
const monthlyData = [
  { month: 'يناير', consultations: 42, resolved: 35, avgTime: 5.2 },
  { month: 'فبراير', consultations: 56, resolved: 48, avgTime: 4.8 },
  { month: 'مارس', consultations: 68, resolved: 59, avgTime: 4.5 },
  { month: 'أبريل', consultations: 51, resolved: 45, avgTime: 4.1 },
  { month: 'مايو', consultations: 74, resolved: 67, avgTime: 3.9 },
  { month: 'يونيو', consultations: 63, resolved: 55, avgTime: 4.0 },
  { month: 'يوليو', consultations: 89, resolved: 78, avgTime: 3.6 },
  { month: 'أغسطس', consultations: 72, resolved: 64, avgTime: 3.8 },
  { month: 'سبتمبر', consultations: 95, resolved: 86, avgTime: 3.5 },
  { month: 'أكتوبر', consultations: 81, resolved: 73, avgTime: 3.4 },
  { month: 'نوفمبر', consultations: 108, resolved: 97, avgTime: 3.2 },
  { month: 'ديسمبر', consultations: 120, resolved: 105, avgTime: 3.0 },
];

const hospitalPerformance = [
  { name: 'مستشفى الملك فهد', code: 'KFH', consultations: 38, closureRate: 95, avgResponse: 2.1, trend: 8, satisfaction: 96 },
  { name: 'مستشفى الملك عبدالعزيز', code: 'KAAH', consultations: 32, closureRate: 91, avgResponse: 2.8, trend: 5, satisfaction: 93 },
  { name: 'مستشفى الأمير سلطان', code: 'PSH', consultations: 28, closureRate: 88, avgResponse: 3.2, trend: 3, satisfaction: 90 },
  { name: 'مستشفى شرق جدة', code: 'EJH', consultations: 24, closureRate: 82, avgResponse: 3.8, trend: -2, satisfaction: 87 },
  { name: 'مستشفى الثغر', code: 'TGH', consultations: 21, closureRate: 78, avgResponse: 4.1, trend: -4, satisfaction: 84 },
  { name: 'مستشفى الملك فيصل', code: 'KFI', consultations: 19, closureRate: 85, avgResponse: 3.5, trend: 2, satisfaction: 88 },
];

const recentActivity = [
  { type: 'consultation', text: 'استشارة جديدة من مستشفى الملك فهد', time: 'منذ 15 دقيقة', color: 'cyan' },
  { type: 'resolved', text: 'تم إغلاق استشارة سلامة المرضى #247', time: 'منذ 32 دقيقة', color: 'emerald' },
  { type: 'ai', text: 'تم اعتماد إجابة AI للاستشارة #243', time: 'منذ ساعة', color: 'violet' },
  { type: 'risk', text: 'تنبيه: ارتفاع في حوادث السقوط - مستشفى الثغر', time: 'منذ ساعتين', color: 'rose' },
  { type: 'consultation', text: 'استشارة اعتماد من مركز صحي الروضة', time: 'منذ 3 ساعات', color: 'cyan' },
  { type: 'resolved', text: 'تم إغلاق 5 استشارات لجان دفعة واحدة', time: 'منذ 4 ساعات', color: 'emerald' },
];

const activityIcons: Record<string, any> = {
  consultation: MessageSquare,
  resolved: CheckCircle,
  ai: Bot,
  risk: AlertTriangle,
};

type TimeRange = '7d' | '30d' | '90d' | '12m';

export default function AnalyticsPage() {
  const analytics = analyticsSnapshot;
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  
  const pathwayColors: Record<string, { bg: string; bar: string; text: string }> = {
    accreditation: { bg: 'bg-cyan-500/10', bar: 'from-cyan-500 to-cyan-400', text: 'text-cyan-400' },
    charters: { bg: 'bg-indigo-500/10', bar: 'from-indigo-500 to-indigo-400', text: 'text-indigo-400' },
    committees: { bg: 'bg-emerald-500/10', bar: 'from-emerald-500 to-emerald-400', text: 'text-emerald-400' },
    patient_safety: { bg: 'bg-rose-500/10', bar: 'from-rose-500 to-rose-400', text: 'text-rose-400' },
    risk_management: { bg: 'bg-amber-500/10', bar: 'from-amber-500 to-amber-400', text: 'text-amber-400' },
  };

  const pathwayData = Object.entries(analytics.pathwayDistribution)
    .map(([key, count]) => ({
      id: key,
      pathway: pathwayMetadata[key as keyof typeof pathwayMetadata]?.nameAr || key,
      count: count as number,
      color: pathwayColors[key] || pathwayColors.accreditation,
    }))
    .sort((a, b) => b.count - a.count);

  const maxPathwayCount = Math.max(...pathwayData.map(p => p.count));
  const totalPathway = pathwayData.reduce((sum, p) => sum + p.count, 0);
  const maxMonthly = Math.max(...monthlyData.map(m => m.consultations));

  // Donut chart segments
  const donutSegments = useMemo(() => {
    let cumulativePercent = 0;
    return pathwayData.map((item) => {
      const percent = (item.count / totalPathway) * 100;
      const segment = {
        ...item,
        percent,
        offset: cumulativePercent,
      };
      cumulativePercent += percent;
      return segment;
    });
  }, [pathwayData, totalPathway]);

  const timeRangeLabels: Record<TimeRange, string> = {
    '7d': 'آخر 7 أيام',
    '30d': 'آخر 30 يوم',
    '90d': 'آخر 3 أشهر',
    '12m': 'آخر 12 شهر',
  };

  return (
    <div className="space-y-8 p-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 light:border-slate-200/60">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
              <BarChart3 size={24} className="text-white" />
            </div>
            <h1 className="text-4xl font-black text-white light:text-slate-900 tracking-tight">التحليلات والتقارير</h1>
          </div>
          <p className="text-white/50 text-lg light:text-slate-500 font-medium">نظرة شاملة على أداء منظومة الجودة في التجمع الصحي</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Time Range Selector */}
          <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-white/[0.03] border border-white/10 light:bg-slate-100/50 light:border-slate-200">
            {(Object.keys(timeRangeLabels) as TimeRange[]).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={cn(
                  'px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300',
                  timeRange === range
                    ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                    : 'text-white/40 hover:text-white/70 light:text-slate-400 light:hover:text-slate-600'
                )}
              >
                {timeRangeLabels[range]}
              </button>
            ))}
          </div>
          <GlowButton variant="ghost" size="sm" icon={<Download size={16} />} className="light:text-slate-500">
            تصدير
          </GlowButton>
        </div>
      </div>

      {/* Hero KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { 
            title: 'إجمالي الاستشارات', 
            value: analytics.totalConsultations.toString(), 
            change: '+18%', 
            isPositive: true,
            icon: MessageSquare, 
            color: 'indigo',
            subtitle: `${analytics.pendingReviews} معلقة`,
            gradient: 'from-indigo-500 to-blue-600',
          },
          { 
            title: 'معدل الإغلاق', 
            value: '87%', 
            change: '+5.2%', 
            isPositive: true,
            icon: Target, 
            color: 'emerald',
            subtitle: `${Math.round(analytics.totalConsultations * 0.87)} مكتملة`,
            gradient: 'from-emerald-500 to-teal-600',
          },
          { 
            title: 'متوسط وقت الاستجابة', 
            value: `${analytics.avgResponseTime}h`, 
            change: '-12%', 
            isPositive: true,
            icon: Zap, 
            color: 'violet',
            subtitle: 'تحسن مستمر',
            gradient: 'from-violet-500 to-purple-600',
          },
          { 
            title: 'رضا المستخدمين', 
            value: '94%', 
            change: '+3.1%', 
            isPositive: true,
            icon: Sparkles, 
            color: 'amber',
            subtitle: 'من 186 تقييم',
            gradient: 'from-amber-500 to-orange-600',
          },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
            >
              <GlassCard className="relative overflow-hidden p-6 group hover:border-white/20 transition-all duration-500 light:bg-white light:border-slate-200/60 light:shadow-premium-lg light:hover:shadow-premium-xl">
                <div className="flex items-start justify-between mb-4">
                  <div className={cn(
                    'w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br shadow-lg group-hover:scale-110 transition-transform duration-500',
                    kpi.gradient
                  )}>
                    <Icon size={22} className="text-white" />
                  </div>
                  <div className={cn(
                    'flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black',
                    kpi.isPositive 
                      ? 'bg-emerald-500/10 text-emerald-400 light:bg-emerald-50 light:text-emerald-600' 
                      : 'bg-rose-500/10 text-rose-400 light:bg-rose-50 light:text-rose-600'
                  )}>
                    {kpi.isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {kpi.change}
                  </div>
                </div>
                <p className="text-4xl font-black text-white mb-1 light:text-slate-900 tracking-tight">{kpi.value}</p>
                <p className="text-xs font-bold text-white light:text-slate-500 uppercase tracking-widest mb-1">{kpi.title}</p>
                <p className="text-[11px] text-white/60 light:text-slate-500 font-medium">{kpi.subtitle}</p>
                {/* Decorative glow */}
                <div className={cn('absolute -bottom-8 -left-8 w-32 h-32 rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-opacity', `bg-${kpi.color}-500`)} />
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* Main Analytics Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Monthly Trend Chart */}
        <GlassCard className="lg:col-span-2 p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-black text-white light:text-slate-900 tracking-tight">الاتجاه الشهري</h3>
              <p className="text-sm text-white/30 light:text-slate-400 font-medium mt-1">الاستشارات الواردة مقابل المُغلقة</p>
            </div>
            <div className="flex items-center gap-6 text-xs font-bold">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-indigo-500" />
                <span className="text-white/50 light:text-slate-500">واردة</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-white/50 light:text-slate-500">مُغلقة</span>
              </div>
            </div>
          </div>
          
          <div className="relative h-72">
            {/* Y-axis grid lines */}
            {[0, 25, 50, 75, 100].map((val) => (
              <div key={val} className="absolute left-0 right-0" style={{ bottom: `${val}%` }}>
                <div className="border-t border-white/[0.04] light:border-slate-100 w-full" />
                <span className="absolute -left-1 -translate-y-1/2 text-[10px] text-white/20 light:text-slate-300 font-bold">
                  {Math.round((val / 100) * maxMonthly)}
                </span>
              </div>
            ))}
            
            <div className="flex items-end justify-between h-full gap-2 pr-2 pl-8">
              {monthlyData.map((item, idx) => {
                const consultHeight = (item.consultations / maxMonthly) * 100;
                const resolvedHeight = (item.resolved / maxMonthly) * 100;
                const isHovered = hoveredBar === idx;
                return (
                  <div 
                    key={item.month} 
                    className="flex-1 flex flex-col items-center gap-3 group relative"
                    onMouseEnter={() => setHoveredBar(idx)}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    <div className="relative w-full h-full flex items-end justify-center gap-[2px]">
                      {/* Consultations bar */}
                      <motion.div
                        className={cn(
                          'w-[45%] rounded-t-lg transition-all duration-300',
                          isHovered ? 'bg-gradient-to-t from-indigo-500 to-indigo-400 shadow-lg shadow-indigo-500/20' : 'bg-gradient-to-t from-indigo-600/80 to-indigo-500/60'
                        )}
                        initial={{ height: 0 }}
                        animate={{ height: `${consultHeight}%` }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: idx * 0.04 }}
                      />
                      {/* Resolved bar */}
                      <motion.div
                        className={cn(
                          'w-[45%] rounded-t-lg transition-all duration-300',
                          isHovered ? 'bg-gradient-to-t from-emerald-500 to-emerald-400 shadow-lg shadow-emerald-500/20' : 'bg-gradient-to-t from-emerald-600/60 to-emerald-500/40'
                        )}
                        initial={{ height: 0 }}
                        animate={{ height: `${resolvedHeight}%` }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: idx * 0.04 + 0.1 }}
                      />
                    </div>
                    
                    {/* Tooltip */}
                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 5 }}
                          className="absolute -top-20 left-1/2 -translate-x-1/2 px-4 py-3 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/10 text-white text-xs font-bold z-20 whitespace-nowrap shadow-2xl light:bg-white light:border-slate-200 light:text-slate-900 light:shadow-premium"
                        >
                          <p className="text-white/40 light:text-slate-400 mb-1">{item.month}</p>
                          <p className="text-indigo-400">واردة: {item.consultations}</p>
                          <p className="text-emerald-400">مُغلقة: {item.resolved}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    <span className={cn(
                      'text-[10px] font-bold transition-colors whitespace-nowrap',
                      isHovered ? 'text-white light:text-indigo-600' : 'text-white/30 light:text-slate-400'
                    )}>
                      {item.month.slice(0, 3)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </GlassCard>

        {/* Pathway Distribution Donut */}
        <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
          <h3 className="text-xl font-black text-white mb-6 light:text-slate-900 tracking-tight">توزيع المسارات</h3>
          
          {/* SVG Donut Chart */}
          <div className="relative flex justify-center mb-6">
            <svg width="200" height="200" viewBox="0 0 200 200" className="transform -rotate-90">
              {donutSegments.map((seg, idx) => {
                const radius = 80;
                const circumference = 2 * Math.PI * radius;
                const strokeDash = (seg.percent / 100) * circumference;
                const strokeOffset = (seg.offset / 100) * circumference;
                const colors = ['#6366f1', '#06b6d4', '#10b981', '#f43f5e', '#f59e0b'];
                return (
                  <motion.circle
                    key={seg.id}
                    cx="100"
                    cy="100"
                    r={radius}
                    fill="none"
                    stroke={colors[idx % colors.length]}
                    strokeWidth="24"
                    strokeDasharray={`${strokeDash} ${circumference - strokeDash}`}
                    strokeDashoffset={-strokeOffset}
                    strokeLinecap="round"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.15, duration: 0.5 }}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-3xl font-black text-white light:text-slate-900">{totalPathway}</p>
              <p className="text-[10px] font-bold text-white/30 light:text-slate-400 uppercase tracking-widest">استشارة</p>
            </div>
          </div>
          
          {/* Legend */}
          <div className="space-y-3">
            {donutSegments.map((seg, idx) => {
              const colors = ['bg-indigo-500', 'bg-cyan-500', 'bg-emerald-500', 'bg-rose-500', 'bg-amber-500'];
              return (
                <div key={seg.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn('w-3 h-3 rounded-full', colors[idx % colors.length])} />
                    <span className="text-sm font-bold text-white/60 light:text-slate-600">{seg.pathway}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-white light:text-slate-900">{seg.count}</span>
                    <span className="text-[10px] text-white/30 light:text-slate-400 font-bold w-10 text-left">{seg.percent.toFixed(0)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* Compliance + Risk Row */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Compliance Ring */}
        <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
          <h3 className="text-xl font-black text-white mb-6 light:text-slate-900 tracking-tight">معدل الامتثال العام</h3>
          <div className="flex justify-center mb-6">
            <ComplianceRing score={87} size="lg" />
          </div>
          <div className="space-y-3">
            {[
              { label: 'مكتملة', value: Math.round(analytics.totalConsultations * 0.87), color: 'emerald' },
              { label: 'قيد المعالجة', value: analytics.pendingReviews, color: 'amber' },
              { label: 'متأخرة', value: 8, color: 'rose' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 light:bg-slate-50/50 light:border-slate-100">
                <div className="flex items-center gap-3">
                  <div className={cn('w-2.5 h-2.5 rounded-full', `bg-${item.color}-500`)} />
                  <span className="text-white/60 font-medium text-sm light:text-slate-500">{item.label}</span>
                </div>
                <span className="text-white font-black text-lg light:text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Risk Distribution */}
        <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
          <h3 className="text-xl font-black text-white mb-6 light:text-slate-900 tracking-tight">توزيع المخاطر</h3>
          <div className="space-y-5">
            {[
              { level: 'منخفض', count: 45, color: 'emerald', icon: ShieldCheck },
              { level: 'متوسط', count: 32, color: 'amber', icon: AlertTriangle },
              { level: 'عالي', count: 18, color: 'orange', icon: Flame },
              { level: 'حرج', count: 5, color: 'rose', icon: Zap },
            ].map((risk, idx) => {
              const Icon = risk.icon;
              const total = 100;
              return (
                <motion.div
                  key={risk.level}
                  className="group"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-8 h-8 rounded-xl flex items-center justify-center',
                        risk.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-400' :
                        risk.color === 'amber' ? 'bg-amber-500/10 text-amber-400' :
                        risk.color === 'orange' ? 'bg-orange-500/10 text-orange-400' :
                        'bg-rose-500/10 text-rose-400'
                      )}>
                        <Icon size={16} />
                      </div>
                      <span className="text-sm font-bold text-white/70 light:text-slate-600">{risk.level}</span>
                    </div>
                    <span className="text-white font-black light:text-slate-900">{risk.count}</span>
                  </div>
                  <div className="h-2.5 bg-white/5 rounded-full overflow-hidden light:bg-slate-100">
                    <motion.div
                      className={cn(
                        'h-full rounded-full',
                        risk.color === 'emerald' ? 'bg-emerald-500' :
                        risk.color === 'amber' ? 'bg-amber-500' :
                        risk.color === 'orange' ? 'bg-orange-500' :
                        'bg-rose-500'
                      )}
                      initial={{ width: 0 }}
                      animate={{ width: `${risk.count}%` }}
                      transition={{ duration: 0.8, ease: "easeOut", delay: idx * 0.1 }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
          
          {/* Risk Summary */}
          <div className="mt-6 p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10 light:bg-rose-50/50 light:border-rose-100">
            <div className="flex items-center gap-3">
              <AlertTriangle size={16} className="text-rose-400" />
              <span className="text-xs font-bold text-rose-400/80 light:text-rose-600">5 حالات حرجة تتطلب تدخل فوري</span>
            </div>
          </div>
        </GlassCard>

        {/* Recent Activity Feed */}
        <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-black text-white light:text-slate-900 tracking-tight">النشاط الأخير</h3>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.4)]" />
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity, idx) => {
              const Icon = activityIcons[activity.type] || CircleDot;
              return (
                <motion.div
                  key={idx}
                  className="flex items-start gap-3 group"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                >
                  <div className={cn(
                    'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5',
                    activity.color === 'cyan' ? 'bg-cyan-500/10 text-cyan-400' :
                    activity.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-400' :
                    activity.color === 'violet' ? 'bg-violet-500/10 text-violet-400' :
                    'bg-rose-500/10 text-rose-400'
                  )}>
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white/70 light:text-slate-700 leading-relaxed line-clamp-2">{activity.text}</p>
                    <p className="text-[10px] text-white/25 light:text-slate-400 font-bold mt-1">{activity.time}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* Hospital Performance Table */}
      <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-black text-white light:text-slate-900 tracking-tight">ترتيب أداء المنشآت</h3>
            <p className="text-sm text-white/30 light:text-slate-400 font-medium mt-1">مقارنة شاملة لأداء المستشفيات في منظومة الجودة</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-white/30 light:text-slate-400">
            <Building size={14} />
            <span>{hospitals.length + phcCenters.length} منشأة</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10 light:border-slate-100">
                <th className="text-right py-4 px-4 text-[10px] font-black text-white/40 light:text-slate-400 uppercase tracking-[0.15em]">#</th>
                <th className="text-right py-4 px-4 text-[10px] font-black text-white/40 light:text-slate-400 uppercase tracking-[0.15em]">المنشأة</th>
                <th className="text-center py-4 px-4 text-[10px] font-black text-white/40 light:text-slate-400 uppercase tracking-[0.15em]">الاستشارات</th>
                <th className="text-center py-4 px-4 text-[10px] font-black text-white/40 light:text-slate-400 uppercase tracking-[0.15em]">معدل الإغلاق</th>
                <th className="text-center py-4 px-4 text-[10px] font-black text-white/40 light:text-slate-400 uppercase tracking-[0.15em]">متوسط الاستجابة</th>
                <th className="text-center py-4 px-4 text-[10px] font-black text-white/40 light:text-slate-400 uppercase tracking-[0.15em]">الرضا</th>
                <th className="text-center py-4 px-4 text-[10px] font-black text-white/40 light:text-slate-400 uppercase tracking-[0.15em]">الاتجاه</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 light:divide-slate-50">
              {hospitalPerformance.map((hospital, idx) => (
                <motion.tr
                  key={hospital.code}
                  className="group hover:bg-white/[0.03] light:hover:bg-slate-50/50 transition-colors"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <td className="py-5 px-4">
                    <div className={cn(
                      'w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black',
                      idx === 0 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      idx === 1 ? 'bg-slate-400/10 text-slate-400 border border-slate-400/20' :
                      idx === 2 ? 'bg-orange-700/10 text-orange-600 border border-orange-700/20' :
                      'bg-white/5 text-white/30 border border-white/5 light:bg-slate-50 light:text-slate-400 light:border-slate-100'
                    )}>
                      {idx + 1}
                    </div>
                  </td>
                  <td className="py-5 px-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-white/[0.05] flex items-center justify-center border border-white/5 light:bg-indigo-50 light:border-indigo-100/50">
                        <Building size={18} className="text-white/50 light:text-indigo-600" />
                      </div>
                      <div>
                        <p className="text-white font-bold light:text-slate-800 text-sm">{hospital.name}</p>
                        <p className="text-[10px] text-white/30 light:text-slate-400 font-bold uppercase tracking-wider">{hospital.code}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-5 px-4 text-center">
                    <span className="text-white font-black text-lg light:text-slate-700">{hospital.consultations}</span>
                  </td>
                  <td className="py-5 px-4 text-center">
                    <div className="inline-flex items-center gap-2">
                      <div className="w-16 h-2 bg-white/5 rounded-full overflow-hidden light:bg-slate-100">
                        <div 
                          className={cn(
                            'h-full rounded-full',
                            hospital.closureRate >= 90 ? 'bg-emerald-500' :
                            hospital.closureRate >= 80 ? 'bg-amber-500' : 'bg-rose-500'
                          )}
                          style={{ width: `${hospital.closureRate}%` }}
                        />
                      </div>
                      <span className={cn(
                        'text-xs font-black',
                        hospital.closureRate >= 90 ? 'text-emerald-400 light:text-emerald-600' :
                        hospital.closureRate >= 80 ? 'text-amber-400 light:text-amber-600' : 'text-rose-400 light:text-rose-600'
                      )}>
                        {hospital.closureRate}%
                      </span>
                    </div>
                  </td>
                  <td className="py-5 px-4 text-center text-white/60 font-bold text-sm light:text-slate-600">{hospital.avgResponse}h</td>
                  <td className="py-5 px-4 text-center">
                    <span className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-black border',
                      hospital.satisfaction >= 90
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 light:bg-emerald-50 light:text-emerald-600 light:border-emerald-100'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20 light:bg-amber-50 light:text-amber-600 light:border-amber-100'
                    )}>
                      {hospital.satisfaction}%
                    </span>
                  </td>
                  <td className="py-5 px-4 text-center">
                    {hospital.trend > 0 ? (
                      <div className="flex items-center justify-center gap-1.5 text-emerald-400 light:text-emerald-600 font-black">
                        <TrendingUp size={16} />
                        <span className="text-xs">+{hospital.trend}%</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-1.5 text-rose-400 light:text-rose-600 font-black">
                        <TrendingDown size={16} />
                        <span className="text-xs">{hospital.trend}%</span>
                      </div>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Bottom Row: Top Issues + Quick Insights */}
      <div className="grid lg:grid-cols-2 gap-8 pb-8">
        {/* Top Issues */}
        <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
          <h3 className="text-xl font-black text-white mb-6 light:text-slate-900 tracking-tight">أبرز الفجوات المكتشفة</h3>
          <div className="space-y-3">
            {[
              { issue: 'عدم توثيق إجراءات العزل', count: 12, severity: 'high' },
              { issue: 'نقص في مؤشرات الأداء الرئيسية', count: 9, severity: 'high' },
              { issue: 'تأخر في تحديث السياسات والإجراءات', count: 7, severity: 'medium' },
              { issue: 'عدم اكتمال سجلات التدريب السنوي', count: 5, severity: 'medium' },
              { issue: 'ضعف في توثيق الحوادث والأحداث الجسيمة', count: 4, severity: 'low' },
              { issue: 'عدم تفعيل لجنة مكافحة العدوى', count: 3, severity: 'high' },
            ].map((item, idx) => (
              <motion.div
                key={item.issue}
                className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 light:bg-slate-50/50 light:border-slate-100 hover:bg-white/[0.05] light:hover:bg-white light:hover:border-indigo-100 transition-all group"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    'w-2 h-8 rounded-full',
                    item.severity === 'high' ? 'bg-rose-500' :
                    item.severity === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
                  )} />
                  <span className="text-white/70 text-sm font-bold light:text-slate-700">{item.issue}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-white font-black text-lg light:text-slate-900">{item.count}</span>
                  <span className="text-[10px] text-white/20 light:text-slate-400 font-bold">حالة</span>
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* AI Insights */}
        <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500" />
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20">
              <Sparkles size={20} className="text-indigo-400" />
            </div>
            <h3 className="text-xl font-black text-white light:text-slate-900 tracking-tight">توصيات مساعد Q-Insight</h3>
          </div>
          <div className="space-y-4">
            {[
              { insight: 'ارتفاع ملحوظ في استشارات سلامة المرضى بنسبة 23% مقارنة بالشهر السابق. يُنصح بمراجعة إجراءات الإبلاغ.', type: 'warning' },
              { insight: 'مستشفى الملك فهد يحقق أعلى معدل إغلاق (95%) مع أقل وقت استجابة. يمكن اعتماده كنموذج مرجعي.', type: 'success' },
              { insight: 'تم رصد نمط متكرر في استشارات الاعتماد حول معيار LD.3 - يُقترح إعداد دليل إرشادي مخصص.', type: 'info' },
              { insight: '3 مراكز رعاية أولية لم تقدم أي استشارة خلال 30 يوماً. قد يشير ذلك لضعف في التفاعل مع المنصة.', type: 'warning' },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                className={cn(
                  'p-4 rounded-2xl border',
                  item.type === 'warning' ? 'bg-amber-500/5 border-amber-500/10 light:bg-amber-50/50 light:border-amber-100' :
                  item.type === 'success' ? 'bg-emerald-500/5 border-emerald-500/10 light:bg-emerald-50/50 light:border-emerald-100' :
                  'bg-indigo-500/5 border-indigo-500/10 light:bg-indigo-50/50 light:border-indigo-100'
                )}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <p className="text-sm font-medium text-white/70 light:text-slate-700 leading-relaxed">{item.insight}</p>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
