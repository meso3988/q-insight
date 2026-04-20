'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { 
  LayoutDashboard,
  MessageSquare,
  Users,
  Building2,
  CheckCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Bot,
  FileText,
  ArrowLeft,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Target,
  Zap,
  ShieldCheck,
  Sparkles,
  Activity,
  CalendarDays,
  Flame,
  Award,
  BookOpen,
  ClipboardList,
  CircleDot,
  ChevronLeft
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton, ComplianceRing } from '@/components/ui';
import { 
  consultationCases, 
  aiQuestions, 
  hospitals, 
  phcCenters, 
  users,
  analyticsSnapshot,
  pathwayMetadata,
  templates
} from '@/data/mock-data';

const recentActivity = [
  { type: 'consultation', text: 'استشارة جديدة من مستشفى الملك فهد - معيار ESR.1', time: 'منذ 12 دقيقة', color: 'cyan' },
  { type: 'resolved', text: 'تم إغلاق استشارة سلامة المرضى #247 بنجاح', time: 'منذ 28 دقيقة', color: 'emerald' },
  { type: 'ai', text: 'إجابة AI جديدة بانتظار الاعتماد - الموافقة المستنيرة', time: 'منذ 45 دقيقة', color: 'violet' },
  { type: 'risk', text: 'تنبيه: ارتفاع حوادث السقوط في مستشفى الثغر', time: 'منذ ساعة', color: 'rose' },
  { type: 'user', text: 'تسجيل مستشار جديد: د. خالد العمري - إدارة المخاطر', time: 'منذ ساعتين', color: 'amber' },
  { type: 'resolved', text: 'تم إغلاق 3 استشارات لجان من مركز صحي الروضة', time: 'منذ 3 ساعات', color: 'emerald' },
];

const activityIcons: Record<string, any> = {
  consultation: MessageSquare,
  resolved: CheckCircle,
  ai: Bot,
  risk: AlertTriangle,
  user: Users,
};

const weeklyTrend = [18, 22, 15, 28, 24, 31, 27];
const weekDays = ['سبت', 'أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع'];

export default function AdminDashboardPage() {
  const analytics = analyticsSnapshot;
  const pendingConsultations = consultationCases.filter(c => c.status === 'submitted');
  const inReviewConsultations = consultationCases.filter(c => c.status === 'in_review');
  const resolvedConsultations = consultationCases.filter(c => c.status === 'closed');
  const pendingAIQuestions = aiQuestions.filter(q => q.status === 'pending');
  const totalFacilities = hospitals.length + phcCenters.length;

  const [currentDate, setCurrentDate] = useState('');
  useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString('ar-SA', { 
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
    }));
  }, []);

  const pathwayData = Object.entries(analytics.pathwayDistribution)
    .map(([key, count]) => ({
      id: key,
      name: pathwayMetadata[key as keyof typeof pathwayMetadata]?.nameAr || key,
      count: count as number,
    }))
    .sort((a, b) => b.count - a.count);
  const maxPathway = Math.max(...pathwayData.map(p => p.count));
  const pathwayColors = ['bg-indigo-500', 'bg-rose-500', 'bg-amber-500', 'bg-emerald-500', 'bg-cyan-500'];

  const maxWeekly = Math.max(...weeklyTrend);

  return (
    <div className="space-y-8 p-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 light:border-slate-200/60">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-sm text-white/30 light:text-slate-400 font-bold">{currentDate}</span>
          </div>
          <h1 className="text-4xl font-black text-white mb-3 light:text-slate-900 tracking-tight">مرحباً، مدير النظام</h1>
          <p className="text-white/50 text-lg light:text-slate-500 font-medium max-w-2xl">لوحة تحكم النظام الشاملة — إدارة العمليات والمراقبة المركزية</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 light:bg-emerald-50 light:border-emerald-100 shadow-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 light:bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.4)]" />
            <span className="text-sm font-black text-emerald-400 light:text-emerald-600 uppercase tracking-wider">النظام نشط</span>
          </div>
        </div>
      </div>

      {/* KPI Cards - 6 cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
        {[
          { title: 'إجمالي الاستشارات', value: analytics.totalConsultations.toString(), change: '+18%', isPositive: true, icon: MessageSquare, gradient: 'from-indigo-500 to-blue-600' },
          { title: 'معلقة', value: pendingConsultations.length.toString(), change: '-3', isPositive: true, icon: Clock, gradient: 'from-amber-500 to-orange-600' },
          { title: 'قيد المراجعة', value: inReviewConsultations.length.toString(), change: '+2', isPositive: false, icon: Eye, gradient: 'from-cyan-500 to-teal-600' },
          { title: 'معدل الإغلاق', value: '87%', change: '+5%', isPositive: true, icon: Target, gradient: 'from-emerald-500 to-green-600' },
          { title: 'AI معلقة', value: pendingAIQuestions.length.toString(), change: '-1', isPositive: true, icon: Bot, gradient: 'from-violet-500 to-purple-600' },
          { title: 'المنشآت', value: totalFacilities.toString(), change: '+2', isPositive: true, icon: Building2, gradient: 'from-rose-500 to-pink-600' },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
            >
              <GlassCard className="relative overflow-hidden p-5 group hover:border-white/20 transition-all duration-500 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br shadow-lg group-hover:scale-110 transition-transform duration-500', kpi.gradient)}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div className={cn(
                    'flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[10px] font-black',
                    kpi.isPositive 
                      ? 'bg-emerald-500/10 text-emerald-400 light:bg-emerald-50 light:text-emerald-600' 
                      : 'bg-rose-500/10 text-rose-400 light:bg-rose-50 light:text-rose-600'
                  )}>
                    {kpi.isPositive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                    {kpi.change}
                  </div>
                </div>
                <p className="text-3xl font-black text-white light:text-slate-900 tracking-tight">{kpi.value}</p>
                <p className="text-[10px] font-bold text-white/30 light:text-slate-400 uppercase tracking-widest mt-1">{kpi.title}</p>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* Main Content: 3 columns */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Pending Consultations */}
        <GlassCard className="lg:col-span-2 p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[2.5rem]">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-black text-white flex items-center gap-3 light:text-slate-900 tracking-tight">
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 light:bg-amber-50 light:border-amber-100">
                <Clock size={20} className="text-amber-400 light:text-amber-600" />
              </div>
              استشارات في انتظار المراجعة
            </h2>
            <Link href="/app/reviewer">
              <GlowButton variant="ghost" size="sm" className="font-black text-indigo-400 light:text-indigo-600 light:hover:bg-indigo-50" icon={<ChevronLeft size={16} />}>
                عرض الكل
              </GlowButton>
            </Link>
          </div>
          <div className="space-y-4">
            {pendingConsultations.slice(0, 4).map((consultation: any, idx) => (
              <Link key={consultation.id} href={`/app/consultations/${consultation.id}`}>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-500/30 hover:bg-white/[0.06] transition-all cursor-pointer group light:bg-slate-50/50 light:border-slate-100/60 light:hover:bg-white light:hover:border-amber-200"
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="min-w-0">
                      <h3 className="text-lg font-black text-white mb-1.5 group-hover:text-amber-300 transition-colors light:text-slate-800 light:group-hover:text-amber-600 tracking-tight line-clamp-1">{consultation.subject}</h3>
                      <p className="text-sm text-white/40 line-clamp-1 light:text-slate-500 font-medium">{consultation.description}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-[10px] font-black uppercase tracking-widest border border-amber-500/20 light:bg-amber-50 light:text-amber-600 shrink-0">
                      معلقة
                    </span>
                  </div>
                  <div className="flex items-center gap-5 text-[10px] font-bold text-white/20 light:text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5">
                      <Clock size={12} className="text-indigo-500/50" />
                      {new Date(consultation.createdAt).toLocaleDateString('ar-SA')}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-white/10" />
                    <span className="flex items-center gap-1.5">
                      <FileText size={12} className="text-indigo-500/50" />
                      {consultation.pathway}
                    </span>
                  </div>
                </motion.div>
              </Link>
            ))}
            {pendingConsultations.length === 0 && (
              <div className="text-center py-12 text-white/40">
                <CheckCircle size={48} className="mx-auto mb-4 text-emerald-400/50" />
                <p>لا توجد استشارات معلقة</p>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Right Column: Compliance + Weekly Trend */}
        <div className="space-y-8">
          {/* Compliance Ring */}
          <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
            <h3 className="text-lg font-black text-white mb-5 light:text-slate-900 tracking-tight flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 light:bg-emerald-50 light:border-emerald-100">
                <ShieldCheck size={18} className="text-emerald-400 light:text-emerald-600" />
              </div>
              معدل الامتثال
            </h3>
            <div className="flex items-center gap-6">
              <ComplianceRing score={87} size="md" />
              <div className="space-y-3 flex-1">
                {[
                  { label: 'مكتملة', value: Math.round(analytics.totalConsultations * 0.87), color: 'bg-emerald-500' },
                  { label: 'قيد المعالجة', value: analytics.pendingReviews, color: 'bg-amber-500' },
                  { label: 'متأخرة', value: 8, color: 'bg-rose-500' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={cn('w-2 h-2 rounded-full', item.color)} />
                      <span className="text-xs text-white/50 light:text-slate-500 font-medium">{item.label}</span>
                    </div>
                    <span className="text-sm font-black text-white light:text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>

          {/* Weekly Mini Trend */}
          <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
            <h3 className="text-lg font-black text-white mb-5 light:text-slate-900 tracking-tight flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 light:bg-indigo-50 light:border-indigo-100">
                <Activity size={18} className="text-indigo-400 light:text-indigo-600" />
              </div>
              نشاط الأسبوع
            </h3>
            <div className="flex items-end justify-between h-28 gap-2">
              {weeklyTrend.map((val, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                  <motion.div
                    className={cn(
                      'w-full rounded-lg transition-all duration-300',
                      idx === weeklyTrend.length - 1 
                        ? 'bg-gradient-to-t from-indigo-500 to-indigo-400 shadow-lg shadow-indigo-500/20' 
                        : 'bg-gradient-to-t from-indigo-600/40 to-indigo-500/20 group-hover:from-indigo-500/60 group-hover:to-indigo-400/40'
                    )}
                    initial={{ height: 0 }}
                    animate={{ height: `${(val / maxWeekly) * 100}%` }}
                    transition={{ duration: 0.6, delay: idx * 0.05 }}
                  />
                  <span className="text-[9px] font-bold text-white/25 light:text-slate-400">{weekDays[idx]}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5 light:border-slate-100">
              <span className="text-xs text-white/30 light:text-slate-400 font-bold">هذا الأسبوع</span>
              <div className="flex items-center gap-1.5 text-emerald-400 light:text-emerald-600">
                <TrendingUp size={14} />
                <span className="text-xs font-black">+12% عن الأسبوع الماضي</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Second Row: AI Questions + Activity Feed + Pathway Distribution */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Pending AI Questions */}
        <GlassCard className="lg:col-span-1 p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[2.5rem]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-black text-white flex items-center gap-3 light:text-slate-900 tracking-tight">
              <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20 light:bg-violet-50 light:border-violet-100">
                <Bot size={20} className="text-violet-400 light:text-violet-600" />
              </div>
              إجابات AI معلقة
            </h2>
            <Link href="/app/ai-approval">
              <span className="text-xs font-black text-indigo-400 light:text-indigo-600 hover:underline cursor-pointer">عرض</span>
            </Link>
          </div>
          <div className="space-y-4">
            {pendingAIQuestions.slice(0, 3).map((question, idx) => {
              const questionColors = [
                { border: 'hover:border-rose-500/30 light:hover:border-rose-200', text: 'group-hover:text-rose-300 light:group-hover:text-rose-600', icon: 'text-rose-400/50', label: 'text-rose-400/60 light:text-rose-500', tag: 'bg-rose-500/10 text-rose-400 border-rose-500/20 light:bg-rose-50 light:text-rose-600', tagLabel: 'سلامة المرضى' },
                { border: 'hover:border-cyan-500/30 light:hover:border-cyan-200', text: 'group-hover:text-cyan-300 light:group-hover:text-cyan-600', icon: 'text-cyan-400/50', label: 'text-cyan-400/60 light:text-cyan-500', tag: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 light:bg-cyan-50 light:text-cyan-600', tagLabel: 'الاعتماد' },
                { border: 'hover:border-amber-500/30 light:hover:border-amber-200', text: 'group-hover:text-amber-300 light:group-hover:text-amber-600', icon: 'text-amber-400/50', label: 'text-amber-400/60 light:text-amber-500', tag: 'bg-amber-500/10 text-amber-400 border-amber-500/20 light:bg-amber-50 light:text-amber-600', tagLabel: 'إدارة المخاطر' },
              ];
              const color = questionColors[idx % questionColors.length];
              return (
                <Link key={question.id} href="/app/ai-approval">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    className={cn("p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.06] transition-all cursor-pointer group light:bg-slate-50/50 light:border-slate-100/60 light:hover:bg-white", color.border)}
                  >
                    <p className={cn("text-sm font-bold text-white mb-3 line-clamp-2 transition-colors light:text-slate-800 leading-relaxed", color.text)}>{question.question}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={cn("px-2.5 py-0.5 rounded-full border text-[9px] font-black", color.tag)}>{color.tagLabel}</span>
                      </div>
                      <span className="text-[10px] text-white/20 light:text-slate-400 font-bold">
                        {new Date(question.askedAt).toLocaleDateString('ar-SA')}
                      </span>
                    </div>
                  </motion.div>
                </Link>
              );
            })}
            {pendingAIQuestions.length === 0 && (
              <div className="text-center py-8 text-white/40">
                <CheckCircle size={36} className="mx-auto mb-3 text-emerald-400/50" />
                <p className="text-sm">لا توجد إجابات معلقة</p>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Recent Activity Feed */}
        <GlassCard className="lg:col-span-1 p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black text-white light:text-slate-900 tracking-tight flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 light:bg-cyan-50 light:border-cyan-100">
                <Zap size={20} className="text-cyan-400 light:text-cyan-600" />
              </div>
              النشاط الأخير
            </h3>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.4)]" />
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity, idx) => {
              const Icon = activityIcons[activity.type] || CircleDot;
              return (
                <motion.div
                  key={idx}
                  className="flex items-start gap-3"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                >
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                    activity.color === 'cyan' ? 'bg-cyan-500/10 text-cyan-400' :
                    activity.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-400' :
                    activity.color === 'violet' ? 'bg-violet-500/10 text-violet-400' :
                    activity.color === 'amber' ? 'bg-amber-500/10 text-amber-400' :
                    'bg-rose-500/10 text-rose-400'
                  )}>
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white/60 light:text-slate-700 leading-relaxed line-clamp-2">{activity.text}</p>
                    <p className="text-[10px] text-white/20 light:text-slate-400 font-bold mt-1">{activity.time}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </GlassCard>

        {/* Pathway Distribution */}
        <GlassCard className="lg:col-span-1 p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black text-white light:text-slate-900 tracking-tight flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 light:bg-rose-50 light:border-rose-100">
                <LayoutDashboard size={20} className="text-rose-400 light:text-rose-600" />
              </div>
              توزيع المسارات
            </h3>
            <Link href="/app/analytics?role=admin">
              <span className="text-xs font-black text-indigo-400 light:text-indigo-600 hover:underline cursor-pointer">التفاصيل</span>
            </Link>
          </div>
          <div className="space-y-4">
            {pathwayData.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.08 }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-bold text-white/60 light:text-slate-600">{item.name}</span>
                  <span className="text-sm font-black text-white light:text-slate-900">{item.count}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden light:bg-slate-100">
                  <motion.div
                    className={cn('h-full rounded-full', pathwayColors[idx % pathwayColors.length])}
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.count / maxPathway) * 100}%` }}
                    transition={{ duration: 0.8, delay: idx * 0.1 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-white/5 light:border-slate-100 flex items-center justify-between">
            <span className="text-xs text-white/25 light:text-slate-400 font-bold">الإجمالي</span>
            <span className="text-lg font-black text-white light:text-slate-900">{pathwayData.reduce((s, p) => s + p.count, 0)}</span>
          </div>
        </GlassCard>
      </div>

      {/* Quick Actions + System Overview */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <GlassCard className="lg:col-span-2 p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[2.5rem]">
          <h2 className="text-xl font-black text-white mb-8 light:text-slate-900 tracking-tight">إجراءات سريعة</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'مراجعة الاستشارات', icon: MessageSquare, href: '/app/reviewer', color: 'indigo' },
              { label: 'إجابات AI', icon: Bot, href: '/app/ai-approval', color: 'violet' },
              { label: 'التحليلات', icon: TrendingUp, href: '/app/analytics', color: 'emerald' },
              { label: 'المعرفة', icon: BookOpen, href: '/app/knowledge-factory', color: 'amber' },
              { label: 'القوالب', icon: ClipboardList, href: '/app/templates', color: 'cyan' },
              { label: 'المستخدمين', icon: Users, href: '/app/admin/users', color: 'rose' },
            ].map((action, idx) => {
              const Icon = action.icon;
              const colorMap: Record<string, string> = {
                indigo: 'bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white light:bg-indigo-50 light:text-indigo-600',
                violet: 'bg-violet-500/10 text-violet-400 group-hover:bg-violet-500 group-hover:text-white light:bg-violet-50 light:text-violet-600',
                emerald: 'bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white light:bg-emerald-50 light:text-emerald-600',
                amber: 'bg-amber-500/10 text-amber-400 group-hover:bg-amber-500 group-hover:text-white light:bg-amber-50 light:text-amber-600',
                cyan: 'bg-cyan-500/10 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white light:bg-cyan-50 light:text-cyan-600',
                rose: 'bg-rose-500/10 text-rose-400 group-hover:bg-rose-500 group-hover:text-white light:bg-rose-50 light:text-rose-600',
              };
              return (
                <Link key={idx} href={action.href}>
                  <motion.div
                    className="p-5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] hover:border-white/10 text-center cursor-pointer transition-all group light:bg-slate-50/50 light:border-slate-100 light:hover:bg-white light:hover:border-indigo-200 light:hover:shadow-premium"
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className={cn(
                      'w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 transition-all duration-500 shadow-sm',
                      colorMap[action.color]
                    )}>
                      <Icon size={22} strokeWidth={1.5} />
                    </div>
                    <p className="text-xs font-black text-white/70 group-hover:text-white transition-colors light:text-slate-600 light:group-hover:text-indigo-600 tracking-tight">{action.label}</p>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </GlassCard>

        {/* System Health */}
        <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
          <h3 className="text-lg font-black text-white mb-6 light:text-slate-900 tracking-tight flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 light:bg-emerald-50 light:border-emerald-100">
              <Activity size={18} className="text-emerald-400 light:text-emerald-600" />
            </div>
            صحة النظام
          </h3>
          <div className="space-y-4">
            {[
              { label: 'المستخدمين النشطين', value: users.length, icon: Users, status: 'good' },
              { label: 'المستشفيات', value: hospitals.length, icon: Building2, status: 'good' },
              { label: 'مراكز الرعاية', value: phcCenters.length, icon: Building2, status: 'good' },
              { label: 'القوالب المتاحة', value: templates.length, icon: FileText, status: 'good' },
              { label: 'وقت الاستجابة', value: `${analytics.avgResponseTime}h`, icon: Zap, status: analytics.avgResponseTime > 4 ? 'warning' : 'good' },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 light:bg-slate-50/50 light:border-slate-100"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06 }}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={16} className="text-white/30 light:text-slate-400" />
                    <span className="text-sm font-medium text-white/50 light:text-slate-600">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-white light:text-slate-900">{item.value}</span>
                    <div className={cn(
                      'w-2 h-2 rounded-full',
                      item.status === 'good' ? 'bg-emerald-400' : 'bg-amber-400'
                    )} />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* Hospital Performance Mini-Ranking */}
      <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xl font-black text-white light:text-slate-900 tracking-tight flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 light:bg-amber-50 light:border-amber-100">
              <Award size={20} className="text-amber-400 light:text-amber-600" />
            </div>
            ترتيب أداء المنشآت
          </h3>
          <Link href="/app/analytics?role=admin">
            <GlowButton variant="ghost" size="sm" className="font-black text-indigo-400 light:text-indigo-600" icon={<ChevronLeft size={16} />}>
              التقرير الكامل
            </GlowButton>
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 pb-2">
          {[
            { name: 'مستشفى الملك فهد', score: 95, trend: 8, rank: 1 },
            { name: 'مستشفى الملك عبدالعزيز', score: 91, trend: 5, rank: 2 },
            { name: 'مستشفى الأمير سلطان', score: 88, trend: 3, rank: 3 },
            { name: 'مستشفى الملك فيصل', score: 85, trend: 2, rank: 4 },
            { name: 'مستشفى شرق جدة', score: 82, trend: -2, rank: 5 },
            { name: 'مستشفى الثغر', score: 78, trend: -4, rank: 6 },
          ].map((hospital, idx) => (
            <motion.div
              key={hospital.name}
              className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 group hover:bg-white/[0.05] hover:border-white/10 transition-all light:bg-slate-50/50 light:border-slate-100 light:hover:bg-white light:hover:border-indigo-100"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <div className={cn(
                'w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black shrink-0',
                hospital.rank === 1 ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20' :
                hospital.rank === 2 ? 'bg-slate-400/10 text-slate-400 border border-slate-400/20' :
                hospital.rank === 3 ? 'bg-orange-700/10 text-orange-500 border border-orange-700/20' :
                'bg-white/5 text-white/30 border border-white/5 light:bg-slate-50 light:text-slate-400 light:border-slate-100'
              )}>
                {hospital.rank}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white light:text-slate-800 truncate">{hospital.name}</p>
                <div className="flex items-center gap-3 mt-1">
                  <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden light:bg-slate-100">
                    <div 
                      className={cn('h-full rounded-full', hospital.score >= 90 ? 'bg-emerald-500' : hospital.score >= 80 ? 'bg-amber-500' : 'bg-rose-500')}
                      style={{ width: `${hospital.score}%` }}
                    />
                  </div>
                  <span className={cn('text-xs font-black', hospital.score >= 90 ? 'text-emerald-400' : hospital.score >= 80 ? 'text-amber-400' : 'text-rose-400')}>
                    {hospital.score}%
                  </span>
                </div>
              </div>
              <div className={cn(
                'flex items-center gap-0.5 text-[10px] font-black shrink-0',
                hospital.trend > 0 ? 'text-emerald-400' : 'text-rose-400'
              )}>
                {hospital.trend > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {hospital.trend > 0 ? '+' : ''}{hospital.trend}%
              </div>
            </motion.div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
