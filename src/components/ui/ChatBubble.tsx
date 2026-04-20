'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { MessageSender } from '@/types';
import { Bot, User, UserCheck, Paperclip } from 'lucide-react';

interface ChatBubbleProps {
  sender: MessageSender;
  senderName: string;
  content: string;
  timestamp: string;
  isOfficial?: boolean;
  attachments?: { name: string; type: string }[];
}

const senderStyles = {
  user: {
    align: 'items-end',
    bg: 'bg-white/10 light:bg-indigo-600 light:text-white',
    border: 'border-white/10 light:border-transparent',
    icon: User,
    iconBg: 'bg-blue-500/20 text-blue-400 light:bg-white/20 light:text-white',
  },
  reviewer: {
    align: 'items-start',
    bg: 'bg-emerald-500/10 light:bg-slate-50 light:text-slate-900',
    border: 'border-emerald-500/20 light:border-slate-200',
    icon: UserCheck,
    iconBg: 'bg-emerald-500/20 text-emerald-400 light:bg-emerald-100 light:text-emerald-600',
  },
  ai: {
    align: 'items-start',
    bg: 'bg-violet-500/10 light:bg-indigo-50 light:text-indigo-900',
    border: 'border-violet-500/20 light:border-indigo-100',
    icon: Bot,
    iconBg: 'bg-violet-500/20 text-violet-400 light:bg-indigo-100 light:text-indigo-600',
  },
};


export function ChatBubble({
  sender,
  senderName,
  content,
  timestamp,
  isOfficial = false,
  attachments = [],
}: ChatBubbleProps) {
  const styles = senderStyles[sender];
  const IconComponent = styles.icon;

  return (
    <motion.div
      className={cn('flex flex-col gap-2 max-w-[85%]', styles.align)}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2">
        <div className={cn('w-8 h-8 rounded-full flex items-center justify-center transition-colors', styles.iconBg)}>
          <IconComponent size={16} />
        </div>
        <span className="text-sm font-semibold text-white/80 light:text-slate-700">{senderName}</span>
        {isOfficial && (
          <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-400 light:bg-emerald-100 light:text-emerald-700 border light:border-emerald-200">
            رد رسمي
          </span>
        )}
        <span className="text-xs text-white/40 light:text-slate-400">{timestamp}</span>
      </div>

      <div
        className={cn(
          'rounded-2xl p-4 backdrop-blur-sm border shadow-sm transition-all duration-300',
          styles.bg,
          styles.border,
          isOfficial && 'border-emerald-500/40 shadow-[0_0_15px_rgba(52,211,153,0.2)] light:shadow-none',
          sender === 'user' ? 'rounded-tl-none' : 'rounded-tr-none',
          'light:shadow-premium'
        )}
      >

        <p className={cn(
          'whitespace-pre-wrap leading-relaxed',
          sender === 'user' ? 'text-white' : 'text-white/90 light:text-slate-800'
        )}>{content}</p>
        
        {attachments.length > 0 && (
          <div className={cn(
            'mt-3 pt-3 flex flex-wrap gap-2 border-t',
            sender === 'user' ? 'border-white/20' : 'border-white/10 light:border-slate-200'
          )}>
            {attachments.map((file, idx) => (
              <div
                key={idx}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors',
                  sender === 'user' 
                    ? 'bg-white/10 text-white hover:bg-white/20' 
                    : 'bg-white/5 text-white/70 light:bg-slate-100 light:text-slate-600 light:hover:bg-slate-200'
                )}
              >
                <Paperclip size={14} />
                {file.name}
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
