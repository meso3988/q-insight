'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { 
  ArrowLeft, 
  MessageSquare, 
  Brain, 
  BookOpen, 
  Shield, 
  GraduationCap,
  ChevronDown,
  Sparkles,
  Building2,
  Users,
  TrendingUp,
  Globe,
  Award,
  FileCheck,
  BarChart3,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlowButton, GlassCard } from '@/components/ui';

const pillars = [
  {
    icon: MessageSquare,
    titleAr: 'الاستشارات الذكية',
    titleEn: 'Smart Consultation',
    descriptionAr: 'استشارات جودة مدعومة بالذكاء الاصطناعي مع ردود فورية ومراجعة خبراء',
    color: 'cyan',
  },
  {
    icon: Brain,
    titleAr: 'ذكاء الجودة',
    titleEn: 'Quality Intelligence',
    descriptionAr: 'تحليلات تنبؤية وإنذارات مبكرة لمخاطر الجودة',
    color: 'violet',
  },
  {
    icon: BookOpen,
    titleAr: 'مصنع المعرفة',
    titleEn: 'Knowledge Factory',
    descriptionAr: 'محتوى تعليمي تلقائي من الاستشارات والحالات',
    color: 'emerald',
  },
  {
    icon: Shield,
    titleAr: 'سلامة المرضى',
    titleEn: 'Patient Safety',
    descriptionAr: 'إدارة متكاملة لأحداث السلامة والتحقيقات',
    color: 'rose',
  },
  {
    icon: GraduationCap,
    titleAr: 'بناء القدرات',
    titleEn: 'Capability Building',
    descriptionAr: 'تطوير مستمر لكوادر الجودة في المنشآت الصحية',
    color: 'amber',
  },
];

const steps = [
  { number: '01', titleAr: 'اختر المسار', descriptionAr: 'اعتماد، وثائق، لجان، أو سلامة المرضى' },
  { number: '02', titleAr: 'قدم استشارتك', descriptionAr: 'وصف واضح مع المرفقات اللازمة' },
  { number: '03', titleAr: 'معالجة ذكية', descriptionAr: 'تحليل فوري بالذكاء الاصطناعي' },
  { number: '04', titleAr: 'مراجعة الخبراء', descriptionAr: 'اعتماد الرد من فريق الجودة' },
  { number: '05', titleAr: 'رد رسمي', descriptionAr: 'إجابة معتمدة مع توصيات عملية' },
];

const audiences = [
  {
    icon: Building2,
    titleAr: 'المستشفيات',
    descriptionAr: 'فرق الجودة في المنشآت الصحية',
  },
  {
    icon: Users,
    titleAr: 'قادة التجمعات',
    descriptionAr: 'مديرو الجودة في التجمعات الصحية',
  },
  {
    icon: Award,
    titleAr: 'مسؤولو الاعتماد',
    descriptionAr: 'المختصون في معايير CBAHI و JCI',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-dark relative">
      <div className="noise-overlay" />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-light border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <span className="text-white font-bold text-xl">Q</span>
            </div>
            <span className="text-xl font-bold text-white tracking-wide">Q-Insight</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <Link href="#pillars" className="text-white/60 hover:text-white transition-colors text-sm font-medium">الركائز</Link>
            <Link href="#how-it-works" className="text-white/60 hover:text-white transition-colors text-sm font-medium">كيف يعمل</Link>
            <Link href="/about" className="text-white/60 hover:text-white transition-colors text-sm font-medium">عن المنصة</Link>
            <Link href="/capabilities" className="text-white/60 hover:text-white transition-colors text-sm font-medium">القدرات</Link>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="text-sm font-medium text-white/70 hover:text-white transition-colors">
              EN
            </button>
            <Link href="/register">
              <button className="text-sm font-medium text-white/70 hover:text-white transition-colors">
                تسجيل جديد
              </button>
            </Link>
            <Link href="/login">
              <GlowButton size="sm" variant="primary">
                دخول المنصة
              </GlowButton>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Background Image - Higher opacity and better layering */}
        <div 
          className="absolute inset-0 z-0"
          style={{ 
            backgroundImage: `url('https://res.cloudinary.com/dmwk4eyld/image/upload/v1769514508/Quality-Compliance-Consulting-Services-in-Saudi-Arabia_s5tqcj.jpg')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
          }}
        />
        {/* Elegant Gradient Overlay - darker at top/bottom, clearer in middle */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/30 to-slate-950 z-[1]" />
        
        {/* Subtle Background Effects */}
        <div className="absolute inset-0 bg-mesh opacity-20 z-[2]" />
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] animate-pulse-slow z-[2]" />
        <div className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] bg-violet-500/10 rounded-full blur-[120px] animate-pulse-slow z-[2]" style={{ animationDelay: '2s' }} />
        
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-cyan-500/30 mb-8 animate-float">
              <Sparkles size={16} className="text-cyan-400" />
              <span className="text-sm font-medium text-cyan-100">منصة ذكاء الجودة للتجمع صحة جدة الثاني</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 leading-tight tracking-tight">
              <span className="text-gradient">Q-Insight</span>
              <br />
              <span className="text-white/90">مركز استشارات الجودة الذكي</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-white/60 max-w-3xl mx-auto mb-12 leading-relaxed font-light">
              غرفة قيادة ذكاء الجودة التي تربط فرق الجودة في المستشفيات 
              بخبراء التجمع الصحي عبر استشارات مدعومة بالذكاء الاصطناعي
            </p>
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Link href="/register">
                <GlowButton size="xl" variant="primary" className="px-12 py-4 text-lg">
                  تسجيل جديد
                </GlowButton>
              </Link>
              <Link href="/login">
                <GlowButton size="xl" variant="secondary" className="px-12 py-4 text-lg glass border-white/10 hover:bg-white/5">
                  تسجيل الدخول
                </GlowButton>
              </Link>
            </div>

            {/* Role Selection Cards - Quick Access */}
            <p className="text-white/40 text-sm mb-6 font-medium uppercase tracking-[0.2em]">اختصارات الوصول السريع</p>
            <div className="flex flex-wrap justify-center gap-4 max-w-xl mx-auto mb-12">
              {/* User Entry */}
              <Link href="/login">
                <motion.div
                  className="glass-card px-6 py-4 flex items-center gap-4 cursor-pointer hover:border-cyan-500/40 hover:bg-cyan-500/5 group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-shadow">
                    <User size={20} className="text-white" />
                  </div>
                  <div className="text-right">
                    <h3 className="text-base font-bold text-white group-hover:text-cyan-200 transition-colors">دخول كمستفيد</h3>
                    <p className="text-white/40 text-xs">استشارات ومعرفة</p>
                  </div>
                  <ArrowLeft size={16} className="text-white/20 group-hover:text-cyan-400 transition-colors mr-2" />
                </motion.div>
              </Link>
            </div>
            
            {/* Discover More Button */}
            <div className="flex justify-center">
              <Link href="#how-it-works">
                <GlowButton variant="secondary" size="lg" icon={<ChevronDown size={20} />} iconPosition="end" className="glass border-white/10 hover:bg-white/5">
                  اكتشف المزيد عن المنصة
                </GlowButton>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-32 relative">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              التحدي في <span className="text-gradient-violet">جودة الرعاية الصحية</span>
            </h2>
            <p className="text-xl text-white/50 max-w-2xl mx-auto font-light">
              فجوة بين المعرفة والتطبيق، بين السؤال والإجابة، بين الحدث والتحسين
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: 'استشارات متأخرة', desc: 'أيام للحصول على إجابة لسؤال بسيط' },
              { title: 'معرفة متفرقة', desc: 'خبرات غير موثقة تضيع مع الوقت' },
              { title: 'مخاطر غير مرئية', desc: 'أنماط تتكرر دون رصد مبكر' },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                className="glass-card p-8 group hover:bg-white/[0.03]"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="w-14 h-14 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-400 mb-6 group-hover:scale-110 transition-transform duration-300 border border-rose-500/20">
                  <span className="text-2xl font-bold">{idx + 1}</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                <p className="text-white/50 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section id="pillars" className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/[0.03] to-transparent pointer-events-none" />
        
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              الركائز <span className="text-gradient">الخمس</span>
            </h2>
            <p className="text-xl text-white/50 max-w-2xl mx-auto font-light">
              منظومة متكاملة لذكاء الجودة في الرعاية الصحية
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              const colorClasses = {
                cyan: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/20 text-cyan-400 group-hover:border-cyan-500/40',
                violet: 'from-violet-500/20 to-violet-500/5 border-violet-500/20 text-violet-400 group-hover:border-violet-500/40',
                emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20 text-emerald-400 group-hover:border-emerald-500/40',
                rose: 'from-rose-500/20 to-rose-500/5 border-rose-500/20 text-rose-400 group-hover:border-rose-500/40',
                amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/20 text-amber-400 group-hover:border-amber-500/40',
              };
              
              return (
                <motion.div
                  key={idx}
                  className={cn(
                    'p-8 rounded-3xl bg-gradient-to-br border backdrop-blur-sm group cursor-pointer',
                    'hover:-translate-y-2 transition-all duration-500 hover:shadow-2xl',
                    colorClasses[pillar.color as keyof typeof colorClasses]
                  )}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <div className={cn(
                    'w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110',
                    'bg-white/[0.08] shadow-inner'
                  )}>
                    <Icon size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">{pillar.titleAr}</h3>
                  <p className="text-sm text-white/40 mb-4 font-medium uppercase tracking-wider">{pillar.titleEn}</p>
                  <p className="text-white/70 leading-relaxed">{pillar.descriptionAr}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-32 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{ 
            backgroundImage: `url('https://res.cloudinary.com/dmwk4eyld/image/upload/v1769514508/Quality-Compliance-Consulting-Services-in-Saudi-Arabia_s5tqcj.jpg')`,
            backgroundAttachment: 'fixed'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-surface-dark via-surface-dark/90 to-surface-dark" />
        
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              كيف يعمل <span className="text-white">Q-Insight</span>
            </h2>
            <p className="text-xl text-white/50 max-w-2xl mx-auto font-light">
              رحلة سلسة من السؤال إلى الإجابة المعتمدة
            </p>
          </motion.div>
          
          <div className="relative">
            <div className="absolute top-10 right-10 left-10 h-0.5 bg-gradient-to-l from-cyan-500/20 via-violet-500/20 to-emerald-500/20 hidden lg:block" />
            
            <div className="grid lg:grid-cols-5 gap-8">
              {steps.map((step, idx) => (
                <motion.div
                  key={idx}
                  className="relative group"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <div className="glass-card p-6 text-center hover:bg-white/[0.04] transition-colors duration-300">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-cyan-500/20 group-hover:scale-110 transition-transform duration-300">
                      <span className="text-white font-bold text-2xl">{step.number}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-3">{step.titleAr}</h3>
                    <p className="text-sm text-white/50 leading-relaxed">{step.descriptionAr}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* For Whom */}
      <section className="py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-500/[0.03] to-transparent pointer-events-none" />
        
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              لمن هذه المنصة؟
            </h2>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {audiences.map((audience, idx) => {
              const Icon = audience.icon;
              return (
                <motion.div
                  key={idx}
                  className="text-center group"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <div className="w-24 h-24 rounded-[2rem] glass border border-white/10 flex items-center justify-center mx-auto mb-8 text-white/60 group-hover:text-cyan-400 group-hover:border-cyan-500/30 group-hover:scale-110 transition-all duration-500 shadow-glass">
                    <Icon size={48} />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">{audience.titleAr}</h3>
                  <p className="text-white/50">{audience.descriptionAr}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Strategic Impact */}
      <section className="py-32 relative">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            className="rounded-[3rem] p-12 md:p-20 bg-gradient-to-br from-cyan-900/20 via-slate-900/40 to-violet-900/20 border border-white/10 backdrop-blur-2xl relative overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="absolute inset-0 bg-mesh opacity-20" />
            
            <div className="text-center mb-16 relative z-10">
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
                الأثر الاستراتيجي
              </h2>
            </div>
            
            <div className="grid md:grid-cols-4 gap-12 relative z-10">
              {[
                { icon: TrendingUp, value: '70%', label: 'تقليل وقت الاستجابة' },
                { icon: FileCheck, value: '100%', label: 'توثيق المعرفة' },
                { icon: BarChart3, value: '3x', label: 'تحسين الرصد المبكر' },
                { icon: Globe, value: '24/7', label: 'دعم مستمر' },
              ].map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={idx}
                    className="text-center"
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <div className="w-16 h-16 rounded-2xl bg-white/[0.05] flex items-center justify-center mx-auto mb-6 text-cyan-400 border border-white/10">
                      <Icon size={32} />
                    </div>
                    <p className="text-5xl font-bold text-white mb-3 tracking-tight">{stat.value}</p>
                    <p className="text-white/50 font-medium">{stat.label}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-8 leading-tight">
              هل أنت مستعد لتحويل
              <br />
              <span className="text-gradient">إدارة الجودة؟</span>
            </h2>
            <p className="text-2xl text-white/50 mb-12 font-light">
              انضم إلى منظومة ذكاء الجودة الأولى في المملكة
            </p>
            <Link href="/app">
              <GlowButton size="xl" icon={<ArrowLeft size={24} />} iconPosition="end">
                ابدأ رحلتك الآن
              </GlowButton>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 border-t border-white/[0.08] glass-heavy">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <span className="text-white font-bold text-xl">Q</span>
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-white block">Q-Insight</span>
                <p className="text-sm text-white/40">مركز استشارات الجودة الذكي</p>
              </div>
            </div>
            
            <div className="flex items-center gap-8 text-sm font-medium text-white/60">
              <Link href="/about" className="hover:text-white transition-colors">عن المنصة</Link>
              <Link href="/capabilities" className="hover:text-white transition-colors">القدرات</Link>
              <Link href="/contact" className="hover:text-white transition-colors">تواصل معنا</Link>
            </div>
            
            <div className="flex items-center gap-6">
              <button className="text-sm font-medium text-white/60 hover:text-white transition-colors">
                العربية
              </button>
              <div className="w-px h-4 bg-white/10" />
              <button className="text-sm font-medium text-white/60 hover:text-white transition-colors">
                English
              </button>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-white/5 text-center">
            <p className="text-sm text-white/30">
              © 2026 Q-Insight. جميع الحقوق محفوظة.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
