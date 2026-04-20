'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  BookOpen, 
  Eye, 
  Tag, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  TrendingUp, 
  Award, 
  MessageSquare,
  Library,
  Lightbulb,
  Shield,
  AlertTriangle,
  FileCheck,
  Users,
  Star
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton, EmptyState } from '@/components/ui';
import { knowledgeItems, pathwayMetadata } from '@/data/mock-data';

const pathwayColors: Record<string, { bg: string; text: string; border: string; icon: React.ElementType }> = {
  patient_safety: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/20', icon: Shield },
  risk_management: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', icon: AlertTriangle },
  accreditation: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20', icon: Award },
  committees: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', icon: Users },
  charters: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/20', icon: FileCheck },
};

export default function KnowledgeLibraryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPathway, setSelectedPathway] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'views' | 'date'>('views');
  const [dbItems, setDbItems] = useState<typeof knowledgeItems>([]);

  useEffect(() => {
    fetch('/api/knowledge')
      .then(r => r.json())
      .then(d => {
        if (d.items) {
          setDbItems(d.items.map((i: {
            id: string; question_ar: string; answer_ar: string; pathway: string;
            tags: string[]; view_count: number; created_at: string;
            is_anonymous: boolean; related_standards: string[];
          }) => ({
            id: i.id,
            questionAr: i.question_ar,
            answerAr: i.answer_ar,
            pathway: i.pathway,
            tags: i.tags || [],
            viewCount: i.view_count || 0,
            createdAt: i.created_at,
            isAnonymous: i.is_anonymous,
            relatedStandards: i.related_standards || [],
          })));
        }
      })
      .catch(() => {});
  }, []);

  const allItems = useMemo(() => [...dbItems, ...knowledgeItems], [dbItems]);

  const filteredItems = useMemo(() => {
    const items = allItems.filter(item => {
      const matchesSearch = !searchQuery || 
        item.questionAr.includes(searchQuery) || 
        item.answerAr.includes(searchQuery) ||
        item.tags.some(t => t.includes(searchQuery));
      const matchesPathway = !selectedPathway || item.pathway === selectedPathway;
      return matchesSearch && matchesPathway;
    });
    return items.sort((a, b) => 
      sortBy === 'views' ? b.viewCount - a.viewCount : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [searchQuery, selectedPathway, sortBy, allItems]);

  const totalViews = allItems.reduce((sum, item) => sum + item.viewCount, 0);
  const pathwayCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    allItems.forEach(item => {
      counts[item.pathway] = (counts[item.pathway] || 0) + 1;
    });
    return counts;
  }, [allItems]);

  return (
    <div className="space-y-8 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-white mb-2 light:text-slate-900 tracking-tight flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 light:bg-indigo-50 light:border-indigo-100">
              <Library size={28} className="text-indigo-400 light:text-indigo-600" />
            </div>
            مكتبة المعرفة
          </h1>
          <p className="text-white/50 text-lg light:text-slate-500 font-medium">أسئلة وأجوبة شائعة في مجال جودة الرعاية الصحية</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="text-center p-5 light:bg-white light:border-slate-200/60 light:shadow-premium">
          <div className="text-3xl font-black text-white mb-1 light:text-slate-900 tracking-tight">{allItems.length}</div>
          <p className="text-xs font-bold text-white/60 light:text-slate-500 uppercase tracking-wider">سؤال وجواب</p>
        </GlassCard>
        <GlassCard className="text-center p-5 light:bg-white light:border-slate-200/60 light:shadow-premium">
          <div className="text-3xl font-black text-indigo-400 mb-1 light:text-indigo-600 tracking-tight">{totalViews.toLocaleString()}</div>
          <p className="text-xs font-bold text-white/60 light:text-slate-500 uppercase tracking-wider">إجمالي المشاهدات</p>
        </GlassCard>
        <GlassCard className="text-center p-5 light:bg-white light:border-slate-200/60 light:shadow-premium">
          <div className="text-3xl font-black text-emerald-400 mb-1 light:text-emerald-600 tracking-tight">{Object.keys(pathwayCounts).length}</div>
          <p className="text-xs font-bold text-white/60 light:text-slate-500 uppercase tracking-wider">مسارات مغطاة</p>
        </GlassCard>
        <GlassCard className="text-center p-5 light:bg-white light:border-slate-200/60 light:shadow-premium">
          <div className="text-3xl font-black text-amber-400 mb-1 light:text-amber-600 tracking-tight">{knowledgeItems.reduce((sum, i) => sum + (i.relatedStandards?.length || 0), 0)}</div>
          <p className="text-xs font-bold text-white/60 light:text-slate-500 uppercase tracking-wider">معيار مرتبط</p>
        </GlassCard>
      </div>

      {/* Search & Filters */}
      <GlassCard className="p-6 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
        <div className="flex flex-col gap-5">
          <div className="relative flex-1 group">
            <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-indigo-400 light:text-slate-400 light:group-focus-within:text-indigo-600 transition-colors" size={22} />
            <input
              type="text"
              placeholder="ابحث بالسؤال، الإجابة، أو الكلمات المفتاحية..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                'w-full h-14 pr-14 pl-6 rounded-2xl text-lg font-medium',
                'bg-white/[0.03] border border-white/10 text-white transition-all duration-300',
                'light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder:text-slate-400',
                'focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 shadow-inner'
              )}
            />
          </div>
          
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 text-white/30 light:text-slate-400">
                <Filter size={16} />
                <span className="text-xs font-black uppercase tracking-widest">المسار</span>
              </div>
              <button
                onClick={() => setSelectedPathway(null)}
                className={cn(
                  'px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap',
                  !selectedPathway 
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 light:bg-slate-100 light:text-slate-600 light:border-transparent light:hover:bg-slate-200'
                )}
              >
                الكل ({allItems.length})
              </button>
              {Object.values(pathwayMetadata).map((pathway) => {
                const colors = pathwayColors[pathway.id] || pathwayColors.accreditation;
                const count = pathwayCounts[pathway.id] || 0;
                return (
                  <button
                    key={pathway.id}
                    onClick={() => setSelectedPathway(selectedPathway === pathway.id ? null : pathway.id)}
                    className={cn(
                      'px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2',
                      selectedPathway === pathway.id
                        ? `${colors.bg} ${colors.text} ${colors.border} border shadow-md`
                        : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 light:bg-slate-100 light:text-slate-600 light:border-transparent light:hover:bg-slate-200'
                    )}
                  >
                    {pathway.nameAr}
                    <span className="text-[10px] opacity-60">({count})</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white/30 light:text-slate-400">ترتيب:</span>
              <button
                onClick={() => setSortBy('views')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5',
                  sortBy === 'views' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-white/40 hover:text-white/60 light:text-slate-400'
                )}
              >
                <Eye size={13} /> الأكثر مشاهدة
              </button>
              <button
                onClick={() => setSortBy('date')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5',
                  sortBy === 'date' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-white/40 hover:text-white/60 light:text-slate-400'
                )}
              >
                <TrendingUp size={13} /> الأحدث
              </button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-white/40 light:text-slate-400">
          عرض <span className="text-white light:text-slate-700">{filteredItems.length}</span> من {allItems.length} نتيجة
        </p>
      </div>

      {/* Knowledge Items */}
      <AnimatePresence mode="wait">
        {filteredItems.length > 0 ? (
          <motion.div layout className="space-y-4">
            {filteredItems.map((item, idx) => {
              const isExpanded = expandedId === item.id;
              const colors = pathwayColors[item.pathway] || pathwayColors.accreditation;
              const PathwayIcon = colors.icon;
              const pathwayName = pathwayMetadata[item.pathway as keyof typeof pathwayMetadata]?.nameAr || '';

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: idx * 0.04 }}
                >
                  <GlassCard className={cn(
                    'transition-all duration-500 overflow-hidden light:bg-white light:border-slate-200/60 light:shadow-premium light:hover:shadow-premium-lg',
                    isExpanded && 'ring-1 ring-indigo-500/20 light:ring-indigo-100'
                  )}>
                    {/* Question Header */}
                    <div 
                      className="flex items-start gap-5 cursor-pointer group"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    >
                      <div className={cn(
                        'w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-500 shadow-sm',
                        colors.bg, colors.border, 'border',
                        'group-hover:scale-110',
                        'light:shadow-none'
                      )}>
                        <PathwayIcon size={22} className={cn(colors.text)} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className={cn(
                            'px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border',
                            colors.bg, colors.text, colors.border,
                            'light:border-opacity-50'
                          )}>
                            {pathwayName}
                          </span>
                          {(item.relatedStandards || []).map((std, i) => (
                            <span key={i} className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-bold text-white/30 light:bg-slate-100 light:text-slate-400">
                              {std}
                            </span>
                          ))}
                        </div>
                        <h3 className="text-lg font-black text-white light:text-slate-900 leading-snug group-hover:text-indigo-400 light:group-hover:text-indigo-600 transition-colors tracking-tight">
                          {item.questionAr}
                        </h3>
                        
                        {!isExpanded && (
                          <p className="text-sm text-white/40 light:text-slate-500 line-clamp-1 mt-1.5 font-medium">{item.answerAr}</p>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <div className="flex items-center gap-1.5 text-white/30 light:text-slate-400 text-xs font-bold">
                          <Eye size={14} />
                          <span>{item.viewCount}</span>
                        </div>
                        <div className={cn(
                          'w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300',
                          isExpanded 
                            ? 'bg-indigo-500 text-white rotate-180' 
                            : 'bg-white/5 text-white/20 group-hover:bg-white/10 group-hover:text-white/40 light:bg-slate-100 light:text-slate-400'
                        )}>
                          <ChevronDown size={16} />
                        </div>
                      </div>
                    </div>

                    {/* Expanded Answer */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: 'easeInOut' }}
                          className="overflow-hidden"
                        >
                          <div className="mt-5 pt-5 border-t border-white/5 light:border-slate-100">
                            {/* Answer */}
                            <div className="p-5 rounded-2xl bg-indigo-500/[0.03] border border-indigo-500/10 mb-5 light:bg-indigo-50/30 light:border-indigo-100/50 shadow-inner mr-16">
                              <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center flex-shrink-0 light:bg-indigo-100">
                                  <Lightbulb size={16} className="text-indigo-400 light:text-indigo-600" />
                                </div>
                                <p className="text-white/80 text-base leading-relaxed light:text-slate-700 font-medium">
                                  {item.answerAr}
                                </p>
                              </div>
                            </div>

                            {/* Tags & Meta */}
                            <div className="flex items-center justify-between flex-wrap gap-3">
                              <div className="flex items-center gap-2 flex-wrap">
                                {item.tags.map((tag, i) => (
                                  <span
                                    key={i}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 text-xs font-bold text-white/50 light:bg-slate-50 light:text-slate-500 border border-white/5 light:border-slate-100 hover:border-indigo-500/20 hover:text-indigo-400 light:hover:text-indigo-600 light:hover:bg-indigo-50 transition-all cursor-default"
                                  >
                                    <Tag size={11} className="text-indigo-400/50" />
                                    {tag}
                                  </span>
                                ))}
                              </div>
                              <span className="text-[11px] text-white/20 light:text-slate-400 font-bold">
                                {new Date(item.createdAt).toLocaleDateString('ar-SA')}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassCard>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <EmptyState
            icon={BookOpen}
            title="لا توجد نتائج"
            description="جرب تغيير كلمات البحث أو الفلاتر"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
