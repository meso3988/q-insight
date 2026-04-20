'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Eye, Tag, BookOpen } from 'lucide-react';
import { KnowledgeItem } from '@/types';

interface KnowledgeCardProps {
  item: KnowledgeItem;
  onClick?: () => void;
  className?: string;
}


export function KnowledgeCard({ item, onClick, className }: KnowledgeCardProps) {
  return (
    <motion.div
      className={cn(
        "group relative rounded-2xl overflow-hidden cursor-pointer",
        "transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1)",
        "bg-surface-card border border-glass-light/30",
        "light:bg-white light:border-slate-200/60 light:shadow-premium-lg light:hover:shadow-premium-xl",
        "hover:scale-[1.02] hover:-translate-y-1",
        className
      )}

      onClick={onClick}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-start gap-5 p-6">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 light:bg-indigo-50 flex items-center justify-center text-indigo-400 light:text-indigo-600 shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-500">
          <BookOpen size={28} strokeWidth={1.5} />
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-xl font-bold text-white light:text-slate-900 mb-2 line-clamp-2 leading-snug transition-colors group-hover:text-indigo-400 light:group-hover:text-indigo-600">
            {item.questionAr}
          </h3>
          
          <p className="text-sm text-white/60 light:text-slate-600 line-clamp-2 mb-5 font-medium leading-relaxed">
            {item.answerAr}
          </p>
          
          <div className="flex items-center justify-between mt-auto">
            <div className="flex items-center gap-2">
              {item.tags.slice(0, 2).map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 light:bg-slate-50 text-xs font-bold text-white/50 light:text-slate-500 border border-transparent light:border-slate-100 transition-all group-hover:border-indigo-500/20"
                >
                  <Tag size={12} className="text-indigo-400/50 light:text-indigo-400" />
                  {tag}
                </span>
              ))}
            </div>
            
            <div className="flex items-center gap-1.5 text-white/40 light:text-slate-400 text-sm font-bold">
              <Eye size={16} strokeWidth={2} />
              <span>{item.viewCount}</span>
            </div>
          </div>
        </div>
      </div>

    </motion.div>
  );
}
