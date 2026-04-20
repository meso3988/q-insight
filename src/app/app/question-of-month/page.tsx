'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Star, 
  MessageCircle, 
  Eye, 
  ThumbsUp, 
  Share2, 
  Calendar,
  Award,
  Sparkles,
  ChevronLeft,
  BookOpen,
  FileText,
  ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton } from '@/components/ui';

const featuredQuestion = {
  id: 'qom-1',
  month: 'يناير 2026',
  question: 'ما هي أفضل الممارسات لتوثيق الموافقة المستنيرة وفق معايير CBAHI؟',
  answer: `الموافقة المستنيرة هي عملية حوار بين مقدم الرعاية الصحية والمريض تهدف إلى ضمان فهم المريض الكامل للإجراء الطبي المقترح قبل الموافقة عليه.

## المتطلبات الأساسية:

1. **شرح الإجراء**: يجب توضيح طبيعة الإجراء بلغة مفهومة للمريض
2. **المخاطر والفوائد**: ذكر المخاطر المحتملة والفوائد المتوقعة
3. **البدائل**: عرض الخيارات العلاجية البديلة المتاحة
4. **حق الرفض**: إعلام المريض بحقه في رفض الإجراء
5. **الأسئلة**: إتاحة الفرصة للمريض لطرح الأسئلة

## متطلبات التوثيق:

- استخدام نموذج موحد معتمد من المنشأة
- توقيع المريض أو الولي الشرعي
- توقيع الشاهد
- توقيع الطبيب المعالج
- تاريخ ووقت الحصول على الموافقة
- حفظ النموذج في الملف الطبي

## الحالات الخاصة:

- **الأطفال**: موافقة الولي مع مراعاة رأي الطفل حسب عمره
- **الطوارئ**: توثيق سبب عدم الحصول على الموافقة
- **عدم الأهلية**: الحصول على موافقة الولي الشرعي`,
  views: 2450,
  likes: 189,
  comments: 34,
  relatedStandards: ['PCC.4', 'PCC.5', 'PCC.6'],
  tags: ['موافقة مستنيرة', 'حقوق المريض', 'توثيق', 'CBAHI'],
  expert: {
    name: 'أ. أفراح السلمي',
    title: 'استشارية جودة الرعاية الصحية',
    avatar: 'أ',
  },
};

const previousQuestions = [
  {
    id: 'qom-2',
    month: 'ديسمبر 2025',
    question: 'كيف يتم حساب معدل الإصابة بعدوى الموقع الجراحي (SSI)؟',
    views: 1890,
    likes: 145,
  },
  {
    id: 'qom-3',
    month: 'نوفمبر 2025',
    question: 'ما هي متطلبات برنامج إدارة المضادات الحيوية (Antimicrobial Stewardship)؟',
    views: 1650,
    likes: 132,
  },
  {
    id: 'qom-4',
    month: 'أكتوبر 2025',
    question: 'كيف يتم تطبيق بروتوكول التعرف على المريض (Patient Identification)؟',
    views: 2100,
    likes: 167,
  },
];

export default function QuestionOfMonthPage() {
  const [liked, setLiked] = useState(false);

  return (
    <div className="space-y-10 p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 light:border-slate-200/60">
        <div>
          <h1 className="text-4xl font-extrabold text-white mb-3 light:text-slate-900 tracking-tight">سؤال الشهر</h1>
          <p className="text-white/50 text-xl light:text-slate-500 font-medium max-w-2xl">أبرز الأسئلة المتكررة مع إجابات تفصيلية من نخبة الخبراء والمستشارين</p>
        </div>
        <div className="flex gap-3">
          <GlowButton variant="secondary" size="md" icon={<Share2 size={18} />} className="light:shadow-sm">مشاركة القائمة</GlowButton>
        </div>
      </div>

      {/* Featured Question Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <GlassCard className="relative overflow-hidden border border-white/10 p-10 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[2.5rem]">
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-full h-1.5 bg-gradient-to-l from-indigo-500 via-violet-500 to-indigo-500" />
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl light:bg-indigo-500/5" />
          
          <div className="absolute top-8 left-8">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Star size={44} className="text-amber-400 fill-amber-400/20 light:fill-amber-400/10" />
            </motion.div>
          </div>
          
          {/* Month Badge */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-[2rem] bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-xl shadow-indigo-500/20 border border-white/10">
                <Award size={36} className="text-white" strokeWidth={1.5} />
              </div>
              <div>
                <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-bold uppercase tracking-[0.2em] mb-2 block light:bg-indigo-50 light:text-indigo-600 w-fit">الموضوع الرئيسي</span>
                <div className="flex items-center gap-3 text-white light:text-slate-900">
                  <Calendar size={20} className="text-white/40 light:text-slate-400" />
                  <span className="text-2xl font-black tracking-tight">{featuredQuestion.month}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-8 py-3 px-6 rounded-2xl bg-white/5 border border-white/10 light:bg-slate-50 light:border-slate-100">
              <div className="flex flex-col items-center gap-1">
                <span className="text-xs font-bold text-white/30 light:text-slate-400 uppercase tracking-widest">مشاهدة</span>
                <span className="flex items-center gap-2 text-white light:text-slate-700 font-bold">
                  <Eye size={16} className="text-indigo-400" />
                  {featuredQuestion.views.toLocaleString()}
                </span>
              </div>
              <div className="w-px h-8 bg-white/10 light:bg-slate-200" />
              <div className="flex flex-col items-center gap-1">
                <span className="text-xs font-bold text-white/30 light:text-slate-400 uppercase tracking-widest">إعجاب</span>
                <span className="flex items-center gap-2 text-white light:text-slate-700 font-bold">
                  <ThumbsUp size={16} className="text-indigo-400" />
                  {featuredQuestion.likes}
                </span>
              </div>
              <div className="w-px h-8 bg-white/10 light:bg-slate-200" />
              <div className="flex flex-col items-center gap-1">
                <span className="text-xs font-bold text-white/30 light:text-slate-400 uppercase tracking-widest">تعليق</span>
                <span className="flex items-center gap-2 text-white light:text-slate-700 font-bold">
                  <MessageCircle size={16} className="text-indigo-400" />
                  {featuredQuestion.comments}
                </span>
              </div>
            </div>
          </div>

          {/* Question */}
          <h2 className="text-4xl font-black text-white mb-10 leading-[1.3] light:text-slate-900 tracking-tight max-w-4xl">
            {featuredQuestion.question}
          </h2>

          {/* Expert */}
          <div className="flex flex-col md:flex-row md:items-center gap-6 mb-12 p-8 rounded-[2.5rem] bg-indigo-500/[0.03] border border-indigo-500/10 light:bg-indigo-50/30 light:border-indigo-100/50 shadow-inner group transition-all duration-300 hover:bg-indigo-500/[0.05] light:hover:bg-indigo-50/50">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-indigo-500/20 ring-4 ring-white/5 light:ring-indigo-100/30 group-hover:scale-105 transition-transform">
              {featuredQuestion.expert.avatar}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <p className="text-2xl font-black text-white light:text-slate-900 tracking-tight">{featuredQuestion.expert.name}</p>
                <span className="px-3 py-1 rounded-lg bg-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest light:bg-indigo-100 light:text-indigo-700">Expert</span>
              </div>
              <p className="text-lg text-white/50 light:text-slate-500 font-medium">{featuredQuestion.expert.title}</p>
            </div>
            <GlowButton variant="ghost" className="light:bg-white light:shadow-sm light:border-slate-100">عرض الملف الشخصي</GlowButton>
          </div>

          {/* Answer Section */}
          <div className="relative mb-12">
            <div className="absolute -right-4 top-0 bottom-0 w-1.5 bg-indigo-500/20 rounded-full light:bg-indigo-100" />
            <div className="p-10 rounded-[2.5rem] bg-white/[0.02] border border-white/5 light:bg-slate-50/50 light:border-slate-100 shadow-inner-lg">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 rounded-2xl bg-indigo-500/10 light:bg-white light:shadow-sm border border-indigo-500/20 light:border-indigo-100">
                  <Sparkles size={24} className="text-indigo-400 light:text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white light:text-slate-900 tracking-tight">الإجابة النموذجية</h3>
                  <p className="text-sm text-white/30 light:text-slate-400 font-medium">تمت المراجعة والاعتماد من اللجنة الفنية</p>
                </div>
              </div>
              
              <div className="prose prose-lg prose-invert max-w-none">
                <div className="text-white/80 text-xl whitespace-pre-line leading-[1.8] light:text-slate-700 font-medium">
                  {featuredQuestion.answer}
                </div>
              </div>
            </div>
          </div>

          {/* Metadata Footer */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mt-8">
            <div className="flex flex-wrap gap-2.5">
              {featuredQuestion.tags.map((tag, i) => (
                <span
                  key={i}
                  className="px-4 py-2 rounded-xl bg-white/5 text-sm font-bold text-white/40 border border-white/5 light:bg-slate-50 light:text-slate-500 light:border-slate-100 transition-all hover:bg-white/10 hover:text-white light:hover:bg-indigo-50 light:hover:text-indigo-600 light:hover:border-indigo-100 cursor-default"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 light:bg-amber-50/50 light:border-amber-100/50">
              <span className="text-xs font-black text-amber-500 uppercase tracking-widest">المعايير:</span>
              <div className="flex gap-2">
                {featuredQuestion.relatedStandards.map((std, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-lg bg-amber-500/10 text-amber-500 text-xs font-black light:bg-white light:shadow-sm border border-amber-500/20 light:border-amber-100"
                  >
                    {std}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Main Actions */}
          <div className="flex flex-wrap items-center gap-4 mt-12 pt-10 border-t border-white/10 light:border-slate-100">
            <GlowButton
              variant={liked ? 'primary' : 'secondary'}
              size="lg"
              icon={<ThumbsUp size={22} className={liked ? 'fill-current' : ''} strokeWidth={2.5} />}
              onClick={() => setLiked(!liked)}
              className="px-12 py-4 text-xl font-black rounded-3xl"
            >
              {liked ? 'أعجبني' : 'إعجاب'} ({featuredQuestion.likes + (liked ? 1 : 0)})
            </GlowButton>
            <GlowButton variant="secondary" size="lg" icon={<Share2 size={20} strokeWidth={2.5} />} className="px-8 py-4 rounded-3xl light:shadow-sm">
              مشاركة
            </GlowButton>
            <GlowButton variant="ghost" size="lg" icon={<BookOpen size={20} strokeWidth={2.5} />} className="px-8 py-4 rounded-3xl light:text-slate-500 light:hover:text-indigo-600">
              حفظ المرجع
            </GlowButton>
          </div>
        </GlassCard>
      </motion.div>

      {/* Previous Questions Section */}
      <div className="space-y-10 pt-10">
        <div className="flex items-center justify-between border-b border-white/10 pb-6 light:border-slate-200/60">
          <h3 className="text-3xl font-black text-white light:text-slate-900 tracking-tight">الأرشيف الشهري</h3>
          <GlowButton variant="ghost" size="sm" icon={<ExternalLink size={16} />}>عرض الكل</GlowButton>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {previousQuestions.map((q, idx) => (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -8 }}
              className="group"
            >
              <GlassCard className="h-full flex flex-col p-8 border border-white/5 hover:border-indigo-500/30 transition-all cursor-pointer light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 light:bg-slate-50 flex items-center justify-center border border-white/10 light:border-slate-100 group-hover:bg-indigo-500/10 group-hover:border-indigo-500/20 transition-all">
                    <Calendar size={20} className="text-white/40 light:text-slate-400 group-hover:text-indigo-500" />
                  </div>
                  <span className="text-base font-black text-white/40 light:text-slate-400 uppercase tracking-widest group-hover:text-indigo-500 transition-colors">{q.month}</span>
                </div>
                
                <h4 className="text-2xl font-black text-white mb-8 line-clamp-3 leading-[1.5] light:text-slate-800 group-hover:text-indigo-400 light:group-hover:text-indigo-600 tracking-tight transition-colors">
                  {q.question}
                </h4>
                
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-6 text-sm text-white/30 light:text-slate-400 font-bold uppercase tracking-[0.15em]">
                    <span className="flex items-center gap-2">
                      <Eye size={16} className="text-indigo-400/50" />
                      {q.views.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-2">
                      <ThumbsUp size={16} className="text-indigo-400/50" />
                      {q.likes}
                    </span>
                  </div>
                  
                  <div className="w-10 h-10 rounded-full bg-white/5 light:bg-slate-50 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all light:group-hover:bg-indigo-600">
                    <ChevronLeft size={20} strokeWidth={2.5} />
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </div>

  );
}
