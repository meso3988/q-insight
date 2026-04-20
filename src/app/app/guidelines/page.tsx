'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  BookOpen,
  Bookmark,
  BookMarked,
  Eye,
  GitBranch,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  AlertCircle,
  Stethoscope,
  Scissors,
  Baby,
  Heart,
  Activity,
  Shield,
  Pill,
  Siren,
  Filter,
  Star,
  MessageCircle,
  Send,
  Bot,
  User,
  X,
  Minimize2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton } from '@/components/ui';
import { 
  clinicalGuidelines, 
  specialtyCategories, 
  evidenceLevels,
  ClinicalGuideline 
} from '@/data/mock-data';

const specialtyIcons: Record<string, React.ElementType> = {
  emergency: Siren,
  surgery: Scissors,
  internal: Stethoscope,
  pediatrics: Baby,
  obstetrics: Heart,
  icu: Activity,
  infection_control: Shield,
  pharmacy: Pill,
};

const colorClasses: Record<string, { bg: string; text: string; border: string }> = {
  rose: { bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/30' },
  violet: { bg: 'bg-violet-500/20', text: 'text-violet-400', border: 'border-violet-500/30' },
  cyan: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  amber: { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30' },
  pink: { bg: 'bg-pink-500/20', text: 'text-pink-400', border: 'border-pink-500/30' },
  red: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' },
  emerald: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  blue: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' },
};

export default function GuidelinesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);
  const [selectedEvidence, setSelectedEvidence] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(['cg1', 'cg7']);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: 'مرحباً! أنا خبير الإرشادات السريرية الافتراضي. يمكنني مساعدتك في فهم البروتوكولات والإرشادات الطبية المعتمدة. كيف يمكنني مساعدتك اليوم؟' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);

  const aiResponses: Record<string, string> = {
    'SBAR': 'بروتوكول SBAR هو أداة تواصل معيارية بين مقدمي الرعاية الصحية:\n\n🔹 S - Situation (الموقف): وصف مختصر للحالة الحالية\n🔹 B - Background (الخلفية): التاريخ المرضي والمعلومات السريرية\n🔹 A - Assessment (التقييم): تقييمك المهني للحالة\n🔹 R - Recommendation (التوصية): الإجراء المطلوب\n\nيُستخدم عند:\n- تسليم المناوبات\n- نقل المرضى بين الأقسام\n- التواصل الهاتفي مع الطبيب\n- الحالات الطارئة\n\nالمصدر: WHO + CBAHI ESR.2',
    'CBAHI': 'معايير CBAHI للتوثيق السريري تشمل:\n\n1. التوثيق خلال 24 ساعة من الدخول\n2. استخدام الاختصارات المعتمدة فقط\n3. توقيع وتاريخ كل إدخال\n4. عدم استخدام المحو أو التصحيح بالطمس\n5. توثيق الموافقة المستنيرة قبل الإجراءات\n6. تحديث خطة الرعاية كل 24 ساعة\n7. توثيق التثقيف الصحي للمريض\n8. ملاحظات التمريض كل 8 ساعات كحد أدنى\n\nالمرجع: CBAHI Hospital Standards - Chapter 3',
    'خطورة': 'إدارة الأدوية عالية الخطورة (High-Alert Medications):\n\n⚠️ القائمة تشمل:\n- الهيبارين والوارفارين\n- الأنسولين بجميع أنواعه\n- المحاليل المركزة (KCl, NaCl >0.9%)\n- أدوية التخدير والمسكنات الأفيونية\n- أدوية العلاج الكيميائي\n\n📋 الإجراءات المطلوبة:\n1. تخزين منفصل مع ملصقات تحذيرية\n2. التحقق المزدوج (Double Check) قبل الإعطاء\n3. استخدام مضخات التسريب الذكية\n4. مراقبة العلامات الحيوية بعد الإعطاء\n5. توثيق كامل في السجل الدوائي\n\nالمصدر: ISMP + CBAHI MMS Standards',
    'إنعاش': 'بروتوكول الإنعاش القلبي الرئوي (CPR/BLS):\n\n🫀 للبالغين:\n1. تأكد من سلامة المكان\n2. تحقق من الاستجابة والتنفس\n3. اتصل بفريق الطوارئ (Code Blue)\n4. ابدأ الضغطات الصدرية: 30 ضغطة بعمق 5-6 سم\n5. افتح مجرى الهواء وأعطِ نفسين\n6. استخدم جهاز AED فور توفره\n7. استمر بنسبة 30:2 حتى وصول الفريق\n\n⏱️ معدل الضغطات: 100-120/دقيقة\n📍 مكان الضغط: منتصف عظمة القص\n\nالمرجع: AHA Guidelines 2020 + Saudi Heart Association',
    'سقوط': 'بروتوكول الوقاية من السقوط يتضمن:\n1. تقييم خطر السقوط عند الدخول باستخدام مقياس Morse\n2. إعادة التقييم كل 12 ساعة وعند تغير الحالة\n3. وضع علامات تحذيرية (سوار أصفر + لافتة)\n4. تأمين البيئة: إضاءة كافية، أرضيات جافة، حواجز سرير\n5. تثقيف المريض والأسرة\n\nمستوى الأدلة: A - توصية قوية',
    'عدوى': 'إرشادات مكافحة العدوى تشمل:\n1. نظافة الأيدي: 5 لحظات حسب WHO\n2. الاحتياطات القياسية لجميع المرضى\n3. احتياطات إضافية حسب نوع العدوى (تلامسية/رذاذية/هوائية)\n4. تعقيم الأدوات حسب تصنيف Spaulding\n5. مراقبة معدلات العدوى المكتسبة شهرياً\n\nالمصدر: CDC + CBAHI',
    'دواء': 'بروتوكول سلامة الدواء يتضمن:\n1. التحقق من الـ 5 Rights: المريض، الدواء، الجرعة، الطريق، الوقت\n2. الأدوية عالية الخطورة: تخزين منفصل + ملصقات تحذيرية\n3. أدوية LASA: فصل التخزين + تمييز بصري\n4. المصالحة الدوائية عند الدخول والخروج\n5. الإبلاغ عن الأخطاء الدوائية فوراً\n\nمستوى الأدلة: A',
    'نقل': 'بروتوكول نقل المريض الآمن:\n1. تقييم حالة المريض قبل النقل\n2. تأمين الأجهزة والمعدات اللازمة\n3. التواصل مع الجهة المستقبلة (SBAR)\n4. مرافقة طبية مناسبة حسب حالة المريض\n5. توثيق كامل لعملية النقل\n\nالمصدر: CBAHI ESR Standards',
    'طوارئ': 'بروتوكول الفرز في الطوارئ (CTAS):\n1. المستوى 1 (أحمر): إنعاش فوري - 0 دقيقة\n2. المستوى 2 (برتقالي): طارئ - 15 دقيقة\n3. المستوى 3 (أصفر): مستعجل - 30 دقيقة\n4. المستوى 4 (أخضر): أقل استعجالاً - 60 دقيقة\n5. المستوى 5 (أبيض): غير مستعجل - 120 دقيقة\n\nيجب إعادة الفرز عند تغير الحالة',
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsAiTyping(true);

    setTimeout(() => {
      const matchedKey = Object.keys(aiResponses).find(key => userMsg.includes(key));
      const response = matchedKey 
        ? aiResponses[matchedKey]
        : `شكراً لسؤالك حول "${userMsg}". بناءً على الإرشادات السريرية المعتمدة، أنصحك بمراجعة البروتوكولات ذات الصلة في المكتبة أعلاه. يمكنك استخدام البحث للعثور على الإرشاد المناسب.\n\nهل تريد أن أساعدك في موضوع محدد مثل:\n- بروتوكولات السقوط\n- مكافحة العدوى\n- سلامة الدواء\n- نقل المريض\n- فرز الطوارئ`;
      setChatMessages(prev => [...prev, { role: 'ai', text: response }]);
      setIsAiTyping(false);
    }, 1500);
  };

  const filteredGuidelines = clinicalGuidelines.filter(g => {
    const matchesSearch = 
      g.titleAr.includes(searchQuery) || 
      g.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.summary.includes(searchQuery) ||
      g.keyPoints.some(p => p.includes(searchQuery)) ||
      g.tags.some(t => t.includes(searchQuery));
    const matchesSpecialty = !selectedSpecialty || g.specialty === selectedSpecialty;
    const matchesEvidence = !selectedEvidence || g.evidenceLevel === selectedEvidence;
    const matchesBookmark = !showBookmarksOnly || bookmarkedIds.includes(g.id);
    return matchesSearch && matchesSpecialty && matchesEvidence && matchesBookmark;
  });

  const toggleBookmark = (id: string) => {
    setBookmarkedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const getSpecialtyColor = (specialty: string) => {
    const cat = specialtyCategories[specialty as keyof typeof specialtyCategories];
    return colorClasses[cat?.color || 'cyan'];
  };

  const getEvidenceColor = (level: 'A' | 'B' | 'C') => {
    return colorClasses[evidenceLevels[level].color];
  };

  return (
    <div className="space-y-8 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 light:text-slate-900 tracking-tight">الإرشادات السريرية</h1>
          <p className="text-white/50 text-lg light:text-slate-500 font-medium">بروتوكولات وإرشادات الممارسات الطبية المعتمدة</p>
        </div>
        <div className="flex items-center gap-3">
          <GlowButton
            variant={showBookmarksOnly ? 'primary' : 'secondary'}
            size="md"
            icon={<BookMarked size={18} />}
            onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
            className="font-bold shadow-indigo-500/10"
          >
            المحفوظات ({bookmarkedIds.length})
          </GlowButton>
        </div>
      </div>


      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard className="text-center p-6 light:bg-white light:border-slate-200/60 light:shadow-premium">
          <div className="text-4xl font-bold text-white mb-2 light:text-slate-900 tracking-tight">{clinicalGuidelines.length}</div>
          <p className="text-sm font-bold text-white/50 light:text-slate-500 uppercase tracking-wider">إرشاد سريري</p>
        </GlassCard>
        <GlassCard className="text-center p-6 light:bg-white light:border-slate-200/60 light:shadow-premium">
          <div className="text-4xl font-bold text-emerald-500 mb-2">
            {clinicalGuidelines.filter(g => g.evidenceLevel === 'A').length}
          </div>
          <p className="text-sm font-bold text-white/50 light:text-slate-500 uppercase tracking-wider">مستوى A</p>
        </GlassCard>
        <GlassCard className="text-center p-6 light:bg-white light:border-slate-200/60 light:shadow-premium">
          <div className="text-4xl font-bold text-indigo-500 mb-2 light:text-indigo-600">
            {clinicalGuidelines.filter(g => g.hasFlowchart).length}
          </div>
          <p className="text-sm font-bold text-white/50 light:text-slate-500 uppercase tracking-wider">خوارزمية تفاعلية</p>
        </GlassCard>
        <GlassCard className="text-center p-6 light:bg-white light:border-slate-200/60 light:shadow-premium">
          <div className="text-4xl font-bold text-violet-500 mb-2">
            {clinicalGuidelines.filter(g => g.isNew).length}
          </div>
          <p className="text-sm font-bold text-white/50 light:text-slate-500 uppercase tracking-wider">جديد</p>
        </GlassCard>
      </div>


      {/* Specialty Filter */}
      <div className="flex flex-wrap gap-3 py-2">
        <motion.button
          onClick={() => setSelectedSpecialty(null)}
          className={cn(
            'px-6 py-2.5 rounded-[1.25rem] text-sm font-bold transition-all shadow-sm',
            !selectedSpecialty 
              ? 'bg-indigo-500 text-white light:bg-indigo-500 light:text-white' 
              : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 light:bg-white light:text-slate-600 light:border-slate-200'
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          الكل
        </motion.button>
        {Object.entries(specialtyCategories).map(([key, cat]) => {
          const Icon = specialtyIcons[key];
          const isSelected = selectedSpecialty === key;
          return (
            <motion.button
              key={key}
              onClick={() => setSelectedSpecialty(isSelected ? null : key)}
              className={cn(
                'px-6 py-2.5 rounded-[1.25rem] text-sm font-bold transition-all flex items-center gap-2.5 shadow-sm border-2',
                isSelected 
                  ? 'bg-indigo-500 text-white border-transparent light:bg-indigo-500 light:text-white' 
                  : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10 light:bg-white light:text-slate-600 light:border-slate-200'
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Icon size={18} strokeWidth={isSelected ? 2.5 : 2} />
              {cat.nameAr}
            </motion.button>
          );
        })}
      </div>


      {/* Evidence Level Filter */}
      <div className="flex items-center gap-4">
        <span className="text-sm text-white/50">مستوى الأدلة:</span>
        <div className="flex gap-2">
          {Object.entries(evidenceLevels).map(([level, info]) => {
            const colors = colorClasses[info.color];
            const isSelected = selectedEvidence === level;
            return (
              <motion.button
                key={level}
                onClick={() => setSelectedEvidence(isSelected ? null : level)}
                className={cn(
                  'px-3 py-1 rounded-lg text-sm font-medium transition-all',
                  isSelected 
                    ? `${colors.bg} ${colors.text}` 
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title={info.description}
              >
                {info.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Search */}
      <GlassCard className="p-6 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
        <div className="relative">
          <Search size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 light:text-slate-400" />
          <input
            type="text"
            placeholder="ابحث في الإرشادات... (العنوان، المحتوى، الكلمات المفتاحية)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              'w-full pr-12 pl-4 py-4 rounded-2xl text-lg font-medium',
              'bg-white/[0.03] border border-white/10 text-white transition-all duration-300',
              'light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder:text-slate-400',
              'focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 shadow-inner'
            )}
          />
        </div>
      </GlassCard>


      {/* Guidelines List */}
      <div className="space-y-4">
        <AnimatePresence>
          {filteredGuidelines.map((guideline, idx) => {
            const Icon = specialtyIcons[guideline.specialty];
            const specColors = getSpecialtyColor(guideline.specialty);
            const evidenceColors = getEvidenceColor(guideline.evidenceLevel);
            const isExpanded = expandedId === guideline.id;
            const isBookmarked = bookmarkedIds.includes(guideline.id);
            const specialty = specialtyCategories[guideline.specialty as keyof typeof specialtyCategories];

            return (
              <motion.div
                key={guideline.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: idx * 0.05 }}
              >
                <GlassCard 
                  className={cn(
                    'transition-all duration-500 border border-transparent',
                    isExpanded && 'ring-2 ring-indigo-500/20 light:ring-indigo-100 shadow-premium-xl',
                    'light:bg-white light:border-slate-200/60 light:shadow-premium light:hover:shadow-premium-lg'
                  )}
                >
                  {/* Header */}
                  <div className="flex items-start gap-6">
                    <div className={cn(
                      'w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm transition-transform group-hover:scale-110 duration-500',
                      specColors.bg,
                      'light:bg-indigo-50 light:border light:border-indigo-100'
                    )}>
                      <Icon size={28} className={cn(specColors.text, 'light:text-indigo-600')} strokeWidth={1.5} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            {guideline.isNew && (
                              <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-[10px] font-bold uppercase tracking-wider shadow-lg shadow-indigo-500/20">
                                جديد
                              </span>
                            )}
                            <span className={cn(
                              'px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border',
                              specColors.bg, specColors.text,
                              'light:bg-indigo-50 light:text-indigo-600 light:border-indigo-100'
                            )}>
                              {specialty.nameAr}
                            </span>
                            <span className={cn(
                              'px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border',
                              evidenceColors.bg, evidenceColors.text,
                              'light:bg-slate-100 light:text-slate-600 light:border-slate-200'
                            )}>
                              {evidenceLevels[guideline.evidenceLevel].label}
                            </span>
                          </div>
                          <h3 className="text-xl font-bold text-white light:text-slate-900 tracking-tight">{guideline.titleAr}</h3>
                          <p className="text-sm text-white/40 light:text-slate-500 font-medium">{guideline.titleEn}</p>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <motion.button
                            onClick={() => toggleBookmark(guideline.id)}
                            className={cn(
                              'p-3 rounded-xl transition-all border',
                              isBookmarked 
                                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' 
                                : 'bg-white/5 text-white/40 border-white/10 hover:bg-white/10 light:bg-slate-50 light:text-slate-400 light:border-slate-200 light:hover:bg-white light:hover:text-amber-500 light:hover:border-amber-200'
                            )}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            {isBookmarked ? <BookMarked size={20} fill="currentColor" /> : <Bookmark size={20} />}
                          </motion.button>
                        </div>
                      </div>

                      {/* Summary */}
                      <p className="text-white/70 text-base mb-4 leading-relaxed line-clamp-2 light:text-slate-600 font-medium">{guideline.summary}</p>

                      {/* Meta */}
                      <div className="flex flex-wrap items-center gap-6 text-xs text-white/40 light:text-slate-500 font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1.5">
                          <Eye size={14} className="light:text-slate-400" />
                          {guideline.views.toLocaleString()} مشاهدة
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Bookmark size={14} className="light:text-slate-400" />
                          {guideline.bookmarks} حفظ
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock size={14} className="light:text-slate-400" />
                          {new Date(guideline.lastUpdated).toLocaleDateString('ar-SA')}
                        </span>
                        <span className="bg-white/5 light:bg-slate-100 px-2 py-0.5 rounded">الإصدار {guideline.version}</span>
                        {guideline.hasFlowchart && (
                          <span className="flex items-center gap-1.5 text-indigo-400 light:text-indigo-600 font-bold">
                            <GitBranch size={14} />
                            خوارزمية تفاعلية
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expand Button */}
                  <motion.button
                    onClick={() => setExpandedId(isExpanded ? null : guideline.id)}
                    className="w-full mt-6 pt-6 border-t border-white/10 light:border-slate-100 flex items-center justify-center gap-2.5 text-sm font-bold text-white/50 hover:text-white transition-all light:text-slate-400 light:hover:text-indigo-600"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp size={18} />
                        إخفاء التفاصيل
                      </>
                    ) : (
                      <>
                        <ChevronDown size={18} />
                        عرض التفاصيل والنقاط الرئيسية
                      </>
                    )}
                  </motion.button>

                  {/* Expanded Content */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.4, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <div className="pt-6 space-y-6">
                          {/* Key Points */}
                          <div className="p-6 rounded-[1.5rem] bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-500/20 light:from-indigo-50/50 light:to-white light:border-indigo-100 shadow-inner">
                            <h4 className="text-base font-bold text-indigo-400 light:text-indigo-600 mb-4 flex items-center gap-2.5">
                              <Sparkles size={20} />
                              النقاط الرئيسية
                            </h4>
                            <ul className="grid md:grid-cols-2 gap-4">
                              {guideline.keyPoints.map((point, i) => (
                                <motion.li
                                  key={i}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: i * 0.1 }}
                                  className="flex items-start gap-3 text-white/80 light:text-slate-700 font-medium"
                                >
                                  <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5 light:bg-indigo-100 light:text-indigo-600">
                                    {i + 1}
                                  </span>
                                  <span className="leading-relaxed">{point}</span>
                                </motion.li>
                              ))}
                            </ul>
                          </div>

                          {/* Source & Actions */}
                          <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-4 px-2">
                            <div className="text-sm font-bold text-white/50 light:text-slate-500 flex items-center gap-2">
                              <span className="text-white/30 light:text-slate-400">المصدر: </span>
                              <span className="underline decoration-indigo-500/30 underline-offset-4">{guideline.source}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              {guideline.hasFlowchart && (
                                <GlowButton size="sm" variant="secondary" icon={<GitBranch size={16} />} className="font-bold">
                                  عرض الخوارزمية
                                </GlowButton>
                              )}
                              <GlowButton size="sm" variant="primary" icon={<ExternalLink size={16} />} className="font-bold">
                                فتح الإرشاد الكامل
                              </GlowButton>
                            </div>
                          </div>

                          {/* Tags */}
                          <div className="flex flex-wrap gap-2.5">
                            {guideline.tags.map((tag, i) => (
                              <span
                                key={i}
                                className="px-3 py-1 rounded-lg bg-white/5 text-xs font-bold text-white/50 light:bg-slate-100 light:text-slate-500 hover:light:bg-indigo-50 hover:light:text-indigo-600 transition-colors cursor-default"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </GlassCard>
              </motion.div>
            );

          })}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {filteredGuidelines.length === 0 && (
        <GlassCard className="text-center py-12">
          <BookOpen size={48} className="mx-auto mb-4 text-white/20" />
          <h3 className="text-xl font-semibold text-white mb-2">لا توجد نتائج</h3>
          <p className="text-white/50">جرب تغيير معايير البحث أو الفلترة</p>
        </GlassCard>
      )}

      {/* Floating Chat Button */}
      {!isChatOpen && (
        <motion.button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-6 left-6 md:bottom-8 md:left-8 z-50 w-14 h-14 md:w-16 md:h-16 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all group"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <Bot size={28} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-slate-900 animate-pulse light:border-white" />
        </motion.button>
      )}

      {/* Chat Panel */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed z-50 flex flex-col overflow-hidden border border-white/10 bg-slate-900/95 backdrop-blur-2xl shadow-2xl shadow-black/40 light:bg-white light:border-slate-200 light:shadow-premium-xl bottom-0 left-0 right-0 h-[85vh] rounded-t-3xl md:bottom-8 md:left-8 md:right-auto md:w-[420px] md:h-[600px] md:rounded-3xl"
          >
            {/* Chat Header */}
            <div className="flex items-center gap-4 p-5 border-b border-white/10 bg-gradient-to-r from-indigo-500/10 to-violet-500/10 light:from-indigo-50 light:to-violet-50 light:border-slate-100">
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <Bot size={24} className="text-white" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-900 light:border-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-black text-white light:text-slate-900 tracking-tight">خبير الإرشادات السريرية</h3>
                <p className="text-xs text-emerald-400 font-bold light:text-emerald-600">متصل الآن</p>
              </div>
              <motion.button
                onClick={() => setIsChatOpen(false)}
                className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all light:bg-slate-100 light:text-slate-400 light:hover:bg-slate-200 light:hover:text-slate-600"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X size={18} />
              </motion.button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
              {chatMessages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx === chatMessages.length - 1 ? 0.1 : 0 }}
                  className={cn('flex gap-3', msg.role === 'user' ? 'flex-row-reverse' : '')}
                >
                  <div className={cn(
                    'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm',
                    msg.role === 'ai'
                      ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white'
                      : 'bg-white/10 text-white/60 light:bg-slate-100 light:text-slate-500'
                  )}>
                    {msg.role === 'ai' ? <Bot size={16} /> : <User size={16} />}
                  </div>
                  <div className={cn(
                    'max-w-[80%] px-4 py-3 rounded-2xl text-sm font-medium leading-relaxed whitespace-pre-wrap',
                    msg.role === 'ai'
                      ? 'bg-white/[0.05] text-white/80 border border-white/[0.08] rounded-tr-lg light:bg-slate-50 light:text-slate-700 light:border-slate-100'
                      : 'bg-indigo-600 text-white rounded-tl-lg shadow-md shadow-indigo-500/10'
                  )}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {isAiTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-3"
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center flex-shrink-0">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="px-4 py-3 rounded-2xl rounded-tr-lg bg-white/[0.05] border border-white/[0.08] light:bg-slate-50 light:border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Quick Suggestions */}
            {chatMessages.length <= 1 && (
              <div className="px-5 pb-3">
                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2 light:text-slate-400">اسأل عن:</p>
                <div className="flex flex-wrap gap-2">
                  {['ما هو بروتوكول SBAR؟', 'معايير CBAHI للتوثيق', 'إدارة الأدوية عالية الخطورة', 'بروتوكول الإنعاش القلبي الرئوي'].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setChatInput(suggestion);
                        setTimeout(() => {
                          setChatMessages(prev => [...prev, { role: 'user', text: suggestion }]);
                          setChatInput('');
                          setIsAiTyping(true);
                          const matchedKey = Object.keys(aiResponses).find(key => suggestion.includes(key));
                          setTimeout(() => {
                            setChatMessages(prev => [...prev, { role: 'ai', text: matchedKey ? aiResponses[matchedKey] : 'سأبحث لك عن هذا الموضوع.' }]);
                            setIsAiTyping(false);
                          }, 1500);
                        }, 100);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-400 text-xs font-bold border border-indigo-500/20 hover:bg-indigo-500/20 transition-all light:bg-indigo-50 light:text-indigo-600 light:border-indigo-100 light:hover:bg-indigo-100"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Input */}
            <div className="p-4 border-t border-white/10 bg-white/[0.02] light:bg-slate-50/50 light:border-slate-100">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  placeholder="اسأل خبير الإرشادات السريرية..."
                  className={cn(
                    'flex-1 px-4 py-3 rounded-2xl text-sm font-medium',
                    'bg-white/[0.05] border border-white/10 text-white transition-all',
                    'light:bg-white light:border-slate-200 light:text-slate-900 light:placeholder:text-slate-400',
                    'focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40'
                  )}
                />
                <motion.button
                  onClick={handleSendChat}
                  disabled={!chatInput.trim()}
                  className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 disabled:opacity-40 disabled:shadow-none transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Send size={18} />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
