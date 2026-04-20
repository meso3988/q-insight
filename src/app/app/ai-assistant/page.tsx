'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Clock, 
  CheckCircle, 
  MessageSquare,
  Loader2,
  Building,
  User
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { GlassCard, GlowButton } from '@/components/ui';
import { aiQuestions, hospitals, phcCenters } from '@/data/mock-data';

export default function AIAssistantPage() {
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [myQuestions, setMyQuestions] = useState(aiQuestions);

  const handleAskQuestion = async () => {
    if (!question.trim()) return;
    
    setIsAsking(true);
    
    // Simulate AI response delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const newQuestion = {
      id: `aiq${Date.now()}`,
      question: question,
      aiResponse: 'شكراً لسؤالك. تم استلام استفسارك وسيتم مراجعته من قبل فريق الجودة. ستصلك الإجابة المعتمدة قريباً.',
      status: 'pending' as const,
      askedBy: 'u1',
      askedAt: new Date().toISOString(),
      hospitalId: 'h1',
    };
    
    setMyQuestions([newQuestion, ...myQuestions]);
    setQuestion('');
    setIsAsking(false);
  };

  const approvedQuestions = myQuestions.filter(q => q.status === 'approved');
  const pendingQuestions = myQuestions.filter(q => q.status === 'pending');

  return (
    <div className="space-y-10 p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/10 pb-8 light:border-slate-200/60">
        <div>
          <h1 className="text-4xl font-black text-white mb-3 light:text-slate-900 tracking-tight">مساعد الجودة الذكي</h1>
          <p className="text-white/50 text-xl light:text-slate-500 font-medium">اسأل أي سؤال في مجال الجودة وستحصل على إجابة فورية معتمدة</p>
        </div>
        <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 light:bg-indigo-50 light:border-indigo-100 light:text-indigo-600 shadow-sm">
          <Sparkles size={20} className="text-indigo-400 light:text-indigo-600" strokeWidth={2.5} />
          <span className="text-sm font-black uppercase tracking-wider">AI Powered</span>
        </div>
      </div>

      {/* Ask Question Section */}
      <GlassCard className="relative overflow-hidden p-10 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[2.5rem]">
        <div className="absolute top-0 right-0 w-full h-1.5 bg-gradient-to-l from-indigo-500 via-violet-500 to-indigo-500" />
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl light:bg-indigo-500/5" />
        
        <div className="flex items-center gap-5 mb-10">
          <div className="w-16 h-16 rounded-[1.5rem] bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-xl shadow-indigo-500/20 border border-white/10">
            <Bot size={36} className="text-white" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white light:text-slate-900 tracking-tight">اطرح استفسارك</h2>
            <p className="text-lg text-white/40 light:text-slate-500 font-medium">سيتم إنشاء إجابة ذكية فورية ثم مراجعتها من قبل الخبراء</p>
          </div>
        </div>

        <div className="relative mb-8 group">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="اكتب سؤالك هنا... مثال: ما هي المعايير المطلوبة لسلامة المباني؟"
            rows={4}
            className={cn(
              'w-full px-8 py-6 rounded-[2.5rem] resize-none text-xl font-medium leading-relaxed transition-all duration-300',
              'bg-white/[0.03] border border-white/10 text-white shadow-inner',
              'light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder:text-slate-400',
              'focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/50 light:focus:bg-white'
            )}
          />
          <div className="absolute left-6 bottom-6">
            <div className={cn(
              "p-2 rounded-xl transition-all duration-300",
              question.length > 0 ? "bg-indigo-500/20 text-indigo-400" : "bg-white/5 text-white/20 light:bg-slate-100 light:text-slate-300"
            )}>
              <MessageSquare size={20} />
            </div>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/5 light:bg-slate-50 light:border-slate-100">
            <Clock size={18} className="text-indigo-400" />
            <span className="text-sm font-black text-white/30 light:text-slate-400 uppercase tracking-widest">متوسط وقت الاعتماد: 15 دقيقة</span>
          </div>
          
          <GlowButton
            onClick={handleAskQuestion}
            disabled={!question.trim() || isAsking}
            size="xl"
            variant="primary"
            icon={isAsking ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} strokeWidth={2.5} />}
            className="px-12 py-4 text-xl font-black rounded-3xl shadow-xl shadow-indigo-500/20 min-w-[240px]"
          >
            {isAsking ? 'جاري التحليل...' : 'إرسال الاستفسار'}
          </GlowButton>
        </div>
      </GlassCard>


      {/* Pending Questions */}
      {pendingQuestions.length > 0 && (
        <div className="space-y-8 pt-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4 light:border-slate-200/60">
            <h3 className="text-2xl font-black text-white flex items-center gap-4 light:text-slate-900 tracking-tight">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 light:bg-amber-50">
                <Clock size={22} className="text-amber-500" />
              </div>
              طلبات في انتظار المراجعة ({pendingQuestions.length})
            </h3>
          </div>
          <div className="grid gap-6">
            <AnimatePresence>
              {pendingQuestions.map((q, idx) => (
                <motion.div
                  key={q.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <GlassCard className="p-10 border border-white/5 hover:border-amber-500/30 transition-all duration-500 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem] group">
                    <div className="flex flex-col md:flex-row items-start gap-8">
                      <div className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center flex-shrink-0 border border-amber-500/20 light:bg-amber-50 light:border-amber-100 shadow-inner group-hover:scale-110 transition-transform duration-500">
                        <Clock size={32} className="text-amber-500" strokeWidth={1.5} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <span className="px-4 py-1.5 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-black uppercase tracking-[0.2em] border border-amber-500/20 light:bg-amber-50">
                              Under Review
                            </span>
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500/40" />
                            <span className="text-xs font-black text-white/20 light:text-slate-400 uppercase tracking-widest">
                              {new Date(q.askedAt).toLocaleDateString('ar-SA')}
                            </span>
                          </div>
                        </div>
                        <p className="text-2xl font-black text-white mb-8 light:text-slate-800 tracking-tight leading-[1.5]">{q.question}</p>
                        <div className="p-8 rounded-[2rem] bg-indigo-500/[0.03] border border-indigo-500/10 light:bg-slate-50/50 light:border-slate-100 shadow-inner-lg">
                          <div className="flex items-start gap-4">
                            <div className="p-2 rounded-lg bg-indigo-500/10 light:bg-white light:shadow-sm">
                              <Sparkles size={20} className="text-indigo-400 light:text-indigo-600" />
                            </div>
                            <p className="text-lg text-white/50 light:text-slate-600 font-medium leading-relaxed">
                              تم إنشاء مسودة إجابة بواسطة الذكاء الاصطناعي. فريق الخبراء يقوم حالياً بالتدقيق والمراجعة لضمان أعلى معايير الدقة العلمية والمهنية قبل النشر.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}


      {/* Approved Questions */}
      {approvedQuestions.length > 0 && (
        <div className="space-y-8 pt-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4 light:border-slate-200/60">
            <h3 className="text-2xl font-black text-white flex items-center gap-4 light:text-slate-900 tracking-tight">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 light:bg-indigo-50">
                <CheckCircle size={22} className="text-indigo-500" />
              </div>
              الإجابات المعتمدة ({approvedQuestions.length})
            </h3>
          </div>
          <div className="grid gap-8">
            {approvedQuestions.map((q, idx) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -8 }}
                className="group"
              >
                <GlassCard className="p-10 border border-white/5 hover:border-indigo-500/30 transition-all duration-500 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem]">
                  <div className="flex flex-col md:flex-row items-start gap-8">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center flex-shrink-0 border border-indigo-500/20 light:bg-indigo-50 light:border-indigo-100 shadow-inner group-hover:scale-110 transition-transform duration-500">
                      <CheckCircle size={32} className="text-indigo-500" strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <span className="px-4 py-1.5 rounded-full bg-indigo-500/10 text-indigo-500 text-[10px] font-black uppercase tracking-[0.2em] border border-indigo-500/20 light:bg-indigo-50">
                            Verified Expert Answer
                          </span>
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500/40" />
                          <span className="text-xs font-black text-white/20 light:text-slate-400 uppercase tracking-widest">
                            {new Date(q.askedAt).toLocaleDateString('ar-SA')}
                          </span>
                        </div>
                      </div>
                      <p className="text-3xl font-black text-white mb-8 light:text-slate-900 tracking-tight leading-[1.4]">{q.question}</p>
                      <div className="p-10 rounded-[2.5rem] bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 border border-indigo-500/20 light:from-indigo-50/50 light:to-white light:border-indigo-100/50 shadow-inner-lg">
                        <p className="text-xl text-white/80 leading-[1.8] light:text-slate-700 font-medium">{q.approvedResponse || q.aiResponse}</p>
                      </div>
                      
                      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mt-10 pt-8 border-t border-white/5 light:border-slate-100">
                        {q.reviewedBy && (
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/20">
                              <User size={20} strokeWidth={2.5} />
                            </div>
                            <div>
                              <p className="text-sm font-black text-white light:text-slate-900 tracking-tight">أ. محمد العتيبي</p>
                              <p className="text-[10px] font-black text-white/30 light:text-slate-400 uppercase tracking-[0.15em]">استشاري جودة معتمد</p>
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-3">
                          <GlowButton variant="secondary" size="sm" className="rounded-xl px-6">مشاركة الإجابة</GlowButton>
                          <GlowButton variant="ghost" size="sm" className="rounded-xl light:hover:bg-slate-50">حفظ كمرجع</GlowButton>
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      )}


      {/* Empty State */}
      {myQuestions.length === 0 && (
        <GlassCard className="text-center py-12">
          <MessageSquare size={48} className="mx-auto mb-4 text-white/20" />
          <h3 className="text-xl font-semibold text-white mb-2">لا توجد أسئلة بعد</h3>
          <p className="text-white/50">اطرح سؤالك الأول واحصل على إجابة معتمدة من خبراء الجودة</p>
        </GlassCard>
      )}
    </div>
  );
}
