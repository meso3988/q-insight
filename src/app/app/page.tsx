'use client';

import { Suspense } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { 
  MessageSquarePlus, 
  MessagesSquare, 
  FileSearch, 
  BookOpen,
  Clock,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { GlassCard, GlowButton, FloatingStatCard, StatusBadge, RiskIndicator } from '@/components/ui';
import { consultationCases } from '@/data/mock-data';
import { useAuth } from '@/contexts/AuthContext';

function DashboardContent() {
  const { profile } = useAuth();
  const recentCases = consultationCases.slice(0, 3);
  const userName = profile?.full_name || 'بالمنصة';

  const totalConsultations = consultationCases.length;
  const pendingCount = consultationCases.filter(c => c.status === 'submitted' || c.status === 'in_review').length;
  const answeredCount = consultationCases.filter(c => c.status === 'approved' || c.status === 'closed').length;

  return (
    <div className="space-y-10 p-2">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
        <div>
          <h1 className="text-2xl md:text-4xl font-black text-white mb-2 md:mb-3 light:text-slate-900 tracking-tight">مرحباً، {userName} 👋</h1>
          <p className="text-white/50 text-base md:text-xl light:text-slate-500 font-medium max-w-2xl">إليك ملخص استشاراتك وآخر المستجدات</p>
        </div>
        <div className="flex gap-3">
          <Link href="/app/consultation/new">
            <GlowButton icon={<MessageSquarePlus size={20} strokeWidth={2.5} />} variant="primary" size="lg" className="rounded-2xl px-6 py-4 md:px-10 md:py-6 text-sm md:text-lg">
              استشارة جديدة
            </GlowButton>
          </Link>
        </div>
      </div>


      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
        <FloatingStatCard
          title="إجمالي استشاراتي"
          value={totalConsultations}
          subtitle="منذ انضمامك للمنصة"
          icon={Send}
          color="indigo"
          className="light:shadow-premium-lg"
        />
        <FloatingStatCard
          title="قيد المراجعة"
          value={pendingCount}
          subtitle="تنتظر رد المستشار"
          icon={Clock}
          color="indigo"
          className="light:shadow-premium-lg"
        />
        <FloatingStatCard
          title="تمت الإجابة"
          value={answeredCount}
          subtitle="استشارات مكتملة"
          icon={CheckCircle2}
          trend={{ value: 12, isPositive: true }}
          color="indigo"
          className="light:shadow-premium-lg"
        />
        <FloatingStatCard
          title="متوسط وقت الرد"
          value="48 ساعة"
          subtitle="آخر 30 يوم"
          icon={TrendingUp}
          trend={{ value: 8, isPositive: true }}
          color="indigo"
          className="light:shadow-premium-lg"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Consultations */}
        <div className="lg:col-span-2">
          <GlassCard className="h-full p-5 md:p-10 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[1.5rem] md:rounded-[2.5rem]">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-2xl font-black text-white light:text-slate-900 tracking-tight">استشاراتي الأخيرة</h2>
                <p className="text-sm text-white/30 light:text-slate-400 font-medium mt-1">تتبع آخر 5 حالات قمت بتقديمها</p>
              </div>
              <Link href="/app/consultations">
                <GlowButton variant="ghost" size="sm" className="font-black text-indigo-400 light:text-indigo-600 light:hover:bg-indigo-50">
                  عرض السجل الكامل
                </GlowButton>
              </Link>
            </div>
            
            <div className="space-y-6">
              {recentCases.map((caseItem, idx) => (
                <motion.div
                  key={caseItem.id}
                  className="p-5 md:p-8 rounded-[1.5rem] md:rounded-[2rem] bg-white/[0.03] border border-white/[0.08] hover:border-indigo-500/30 hover:bg-white/[0.06] transition-all cursor-pointer group light:bg-slate-50/50 light:border-slate-100/60 light:hover:bg-white light:hover:border-indigo-200 light:hover:shadow-premium shadow-inner"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 md:gap-6">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 md:gap-4 mb-3 md:mb-4 flex-wrap">
                        <span className="text-[10px] text-indigo-400 font-black tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full uppercase light:bg-indigo-50 light:text-indigo-600">CASE {caseItem.caseNumber}</span>
                        <StatusBadge status={caseItem.status} size="sm" />
                      </div>
                      <h3 className="text-white font-black text-lg md:text-2xl mb-2 md:mb-3 line-clamp-1 group-hover:text-indigo-300 light:text-slate-800 light:group-hover:text-indigo-600 transition-colors tracking-tight">{caseItem.subject}</h3>
                      <p className="text-sm md:text-lg text-white/50 line-clamp-2 leading-relaxed light:text-slate-600 font-medium">{caseItem.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-4 shrink-0">
                      {caseItem.riskLevel && (
                        <RiskIndicator level={caseItem.riskLevel} showLabel={true} size="md" className="shadow-lg" />
                      )}
                      <div className="flex items-center gap-2 text-xs font-black text-white/20 light:text-slate-400 uppercase tracking-widest">
                        <Clock size={14} className="text-indigo-500/50" />
                        <span>منذ يومين</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </div>


        {/* Quick Actions & Suggestions */}
        <div className="space-y-8">
          {/* Quick Actions */}
          <GlassCard className="p-5 md:p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[1.5rem] md:rounded-[2.5rem]">
            <h2 className="text-xl md:text-2xl font-black text-white light:text-slate-900 mb-5 md:mb-8 tracking-tight">إجراءات سريعة</h2>
            <div className="space-y-4">
              {[
                { icon: MessageSquarePlus, label: 'بدء استشارة جديدة', href: '/app/consultation/new', color: 'indigo' },
                { icon: FileSearch, label: 'تدقيق وثيقة صحية', href: '/app/auditor', color: 'indigo' },
                { icon: BookOpen, label: 'تصفح مكتبة المعرفة', href: '/app/knowledge', color: 'indigo' },
              ].map((action, idx) => {
                const Icon = action.icon;
                return (
                  <Link key={idx} href={action.href}>
                    <motion.div
                      className="flex items-center gap-5 p-5 rounded-[1.5rem] bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] hover:border-indigo-500/20 transition-all group cursor-pointer light:bg-slate-50/50 light:border-slate-100 light:hover:bg-indigo-50/50 light:hover:border-indigo-200 light:hover:shadow-sm"
                      whileHover={{ x: -8 }}
                    >
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500 light:bg-white light:text-indigo-600 light:shadow-sm light:border light:border-indigo-100 group-hover:text-white group-hover:scale-110">
                        <Icon size={24} strokeWidth={2.5} />
                      </div>
                      <span className="text-lg font-black text-white light:text-slate-700 light:group-hover:text-indigo-600 transition-colors">{action.label}</span>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </GlassCard>

          {/* AI Suggestions */}
          <GlassCard variant="glow-violet" className="p-5 md:p-8 border-violet-500/20 light:bg-white light:border-indigo-100/50 light:shadow-premium-xl rounded-[1.5rem] md:rounded-[2.5rem] relative overflow-hidden">
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl light:bg-indigo-500/5" />
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 rounded-2xl bg-indigo-500/10 light:bg-indigo-50 border border-indigo-500/20 light:border-indigo-100">
                <Sparkles size={24} className="text-indigo-400 light:text-indigo-600" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white light:text-slate-900 tracking-tight">اقتراحات ذكية</h2>
                <p className="text-xs text-indigo-400/50 light:text-indigo-600/50 font-black uppercase tracking-widest">Powered by AI</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="p-6 rounded-[2rem] bg-indigo-500/[0.03] border border-indigo-500/10 hover:bg-indigo-500/[0.06] transition-all cursor-pointer group light:bg-indigo-50/30 light:border-indigo-100/50 light:hover:bg-indigo-50/60 shadow-inner">
                <p className="text-base text-white/70 mb-4 group-hover:text-white transition-colors light:text-slate-600 light:group-hover:text-slate-900 font-medium">
                  بناءً على استشاراتك الأخيرة، قد تهمك هذه الوثيقة:
                </p>
                <Link href="/app/knowledge" className="flex items-center justify-between group/link">
                  <span className="text-base font-black text-indigo-400 group-hover:text-indigo-300 light:text-indigo-600 transition-colors">
                    دليل تقييم المخاطر المؤسسية 
                  </span>
                  <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center group-hover/link:bg-indigo-500 group-hover/link:text-white transition-all">
                    <TrendingUp size={16} />
                  </div>
                </Link>
              </div>

              <div className="p-6 rounded-[2rem] bg-indigo-500/[0.03] border border-indigo-500/10 hover:bg-indigo-500/[0.06] transition-all cursor-pointer group light:bg-indigo-50/30 light:border-indigo-100/50 light:hover:bg-indigo-50/60 shadow-inner">
                <div className="flex items-center gap-3 mb-4">
                  <Clock size={16} className="text-amber-500" />
                  <p className="text-base text-white/70 group-hover:text-white transition-colors light:text-slate-600 light:group-hover:text-slate-900 font-medium">
                    تذكير بمتابعة استشارة معلقة
                  </p>
                </div>
                <Link href="/app/consultations" className="flex items-center justify-between group/link">
                  <span className="text-base font-black text-indigo-400 group-hover:text-indigo-300 light:text-indigo-600 transition-colors">
                    متابعة حالة #7742 
                  </span>
                  <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center group-hover/link:bg-indigo-500 group-hover/link:text-white transition-all">
                    <TrendingUp size={16} />
                  </div>
                </Link>
              </div>
            </div>
          </GlassCard>
        </div>

      </div>
    </div>
  );
}

function DashboardLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 w-48 bg-white/10 rounded-lg mb-2" />
          <div className="h-5 w-32 bg-white/5 rounded-lg" />
        </div>
        <div className="h-10 w-36 bg-cyan-500/20 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-white/5 rounded-3xl border border-white/10" />
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 h-96 bg-white/5 rounded-3xl border border-white/10" />
        <div className="space-y-6">
          <div className="h-48 bg-white/5 rounded-3xl border border-white/10" />
          <div className="h-48 bg-white/5 rounded-3xl border border-white/10" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
