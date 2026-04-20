'use client';

import { useState, useEffect, Suspense } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  ArrowRight, Bot, CheckCircle, Edit3, X, Check,
  Loader2, Calendar, Building, Tag, AlertCircle, BookOpen
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton } from '@/components/ui';
import { pathwayMetadata } from '@/data/mock-data';

interface Consultation {
  id: string;
  case_number: string;
  subject: string;
  description: string;
  status: string;
  specialty: string;
  facility_id: string;
  ai_answer: string | null;
  consultant_answer: string | null;
  answered_at: string | null;
  created_at: string;
  profiles: { full_name: string | null; email: string | null } | null;
}

function ReviewContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const userRole = searchParams.get('role') || 'admin';
  const id = params.id as string;

  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedAnswer, setEditedAnswer] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');
  const [showKnowledgePrompt, setShowKnowledgePrompt] = useState(false);
  const [knowledgeCategory, setKnowledgeCategory] = useState('patient_safety');
  const [knowledgeAdded, setKnowledgeAdded] = useState(false);

  const KNOWLEDGE_CATEGORIES = [
    { id: 'patient_safety', label: 'سلامة المرضى',   icon: '🛡️' },
    { id: 'accreditation',  label: 'الاعتماد',        icon: '🏥' },
    { id: 'risk_management',label: 'إدارة المخاطر',   icon: '⚠️' },
    { id: 'charters',       label: 'الوثائق',          icon: '📋' },
    { id: 'committees',     label: 'اللجان',           icon: '👥' },
  ];

  const handleAddToKnowledge = async () => {
    try {
      const res = await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionAr: consultation!.subject,
          answerAr: consultation!.consultant_answer || '',
          pathway: knowledgeCategory,
          consultationId: consultation!.id,
          tags: [],
          relatedStandards: [],
        }),
      });
      if (!res.ok) throw new Error('فشل الحفظ');
    } catch {
      setError('حدث خطأ أثناء الإضافة للمكتبة');
      return;
    }
    setKnowledgeAdded(true);
    setShowKnowledgePrompt(false);
  };

  useEffect(() => {
    fetch(`/api/consultations/${id}`)
      .then(r => r.json())
      .then(d => { setConsultation(d.consultation || null); setIsLoading(false); })
      .catch(() => setIsLoading(false));
  }, [id]);

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    setError('');
    try {
      const res = await fetch('/api/ai/generate-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consultationId: id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setConsultation(prev => prev ? { ...prev, ai_answer: data.ai_answer, status: 'under_review' } : prev);
      setEditedAnswer(data.ai_answer);
      setSuccessMsg('تم توليد إجابة الذكاء الاصطناعي بنجاح');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ');
    }
    setIsGenerating(false);
  };

  const handleStartEdit = () => {
    setEditedAnswer(consultation?.ai_answer || '');
    setIsEditing(true);
  };

  const handleApprove = async () => {
    const finalAnswer = isEditing ? editedAnswer : (consultation?.ai_answer || '');
    if (!finalAnswer.trim()) { setError('الإجابة فارغة'); return; }
    setIsApproving(true);
    setError('');
    try {
      const res = await fetch('/api/consultant/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consultationId: id, consultantAnswer: finalAnswer }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setConsultation(prev => prev ? {
        ...prev,
        consultant_answer: finalAnswer,
        status: 'answered',
        answered_at: new Date().toISOString(),
      } : prev);
      setIsEditing(false);
      setSuccessMsg('✅ تم اعتماد الإجابة وإرسالها للمستخدم بنجاح');
      setTimeout(() => setSuccessMsg(''), 5000);
      setShowKnowledgePrompt(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ');
    }
    setIsApproving(false);
  };

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 size={40} className="animate-spin text-indigo-400" /></div>;
  }

  if (!consultation) {
    return (
      <div className="flex items-center justify-center h-96">
        <GlassCard className="text-center p-12 border-rose-500/20">
          <AlertCircle size={40} className="text-rose-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">الاستشارة غير موجودة</h2>
          <Link href={`/app/admin/consultations?role=${userRole}`}>
            <GlowButton variant="secondary" icon={<ArrowRight size={18} />}>العودة</GlowButton>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const pathwayName = pathwayMetadata[consultation.specialty as keyof typeof pathwayMetadata]?.nameAr || consultation.specialty;
  const isAnswered = consultation.status === 'answered';

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={`/app/admin/consultations?role=${userRole}`}>
          <button className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors">
            <ArrowRight size={20} />
          </button>
        </Link>
        <div>
          <h1 className="text-2xl font-black text-white">مراجعة الاستشارة</h1>
          <p className="text-white/40 text-sm">{consultation.case_number}</p>
        </div>
        {isAnswered && (
          <span className="mr-auto px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-bold flex items-center gap-2">
            <CheckCircle size={16} />تم الاعتماد
          </span>
        )}
      </div>

      {/* Success/Error */}
      {successMsg && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-center">
          {successMsg}
        </motion.div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold text-center">
          {error}
        </div>
      )}

      {/* Consultation Details */}
      <GlassCard className="p-6 rounded-2xl">
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="px-3 py-1 rounded-full text-xs font-black bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center gap-1.5">
            <Tag size={11} />{pathwayName}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-black bg-white/5 border border-white/10 text-white/40 flex items-center gap-1.5">
            <Calendar size={11} />{new Date(consultation.created_at).toLocaleDateString('ar-SA')}
          </span>
          {consultation.facility_id && (
            <span className="px-3 py-1 rounded-full text-xs font-black bg-white/5 border border-white/10 text-white/40 flex items-center gap-1.5">
              <Building size={11} />{consultation.facility_id}
            </span>
          )}
          {consultation.profiles?.full_name && (
            <span className="px-3 py-1 rounded-full text-xs font-black bg-white/5 border border-white/10 text-white/40">
              {consultation.profiles.full_name}
            </span>
          )}
        </div>
        <h2 className="text-xl font-bold text-white mb-3">{consultation.subject}</h2>
        {consultation.description && (
          <p className="text-white/60 leading-relaxed bg-white/[0.02] rounded-xl p-4 border border-white/5">
            {consultation.description}
          </p>
        )}
      </GlassCard>

      {/* AI Answer Section */}
      <GlassCard className="p-6 rounded-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
              <Bot size={18} className="text-violet-400" />
            </span>
            إجابة الذكاء الاصطناعي
          </h3>
          {!consultation.ai_answer && !isAnswered && (
            <GlowButton
              variant="primary"
              size="md"
              icon={isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Bot size={18} />}
              onClick={handleGenerateAI}
              disabled={isGenerating}
            >
              {isGenerating ? 'جاري التوليد...' : 'توليد الإجابة'}
            </GlowButton>
          )}
        </div>

        {consultation.ai_answer ? (
          <div className="space-y-4">
            {isEditing ? (
              <textarea
                value={editedAnswer}
                onChange={e => setEditedAnswer(e.target.value)}
                rows={10}
                className="w-full p-4 rounded-xl bg-white/5 border border-indigo-500/30 text-white leading-relaxed resize-none focus:outline-none focus:border-indigo-500"
                dir="rtl"
              />
            ) : (
              <div className="p-4 rounded-xl bg-violet-500/5 border border-violet-500/10 text-white/80 leading-relaxed whitespace-pre-wrap">
                {consultation.ai_answer}
              </div>
            )}

            {!isAnswered && (
              <div className="flex gap-3 justify-end">
                {isEditing ? (
                  <>
                    <GlowButton variant="ghost" size="md" icon={<X size={16} />} onClick={() => setIsEditing(false)}>
                      إلغاء
                    </GlowButton>
                    <GlowButton
                      variant="primary"
                      size="md"
                      icon={isApproving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                      onClick={handleApprove}
                      disabled={isApproving || !editedAnswer.trim()}
                      className="bg-gradient-to-r from-emerald-500 to-teal-600"
                    >
                      {isApproving ? 'جاري الاعتماد...' : 'اعتماد هذه الإجابة'}
                    </GlowButton>
                  </>
                ) : (
                  <>
                    <GlowButton variant="ghost" size="md" icon={<Edit3 size={16} />} onClick={handleStartEdit}>
                      تعديل الإجابة
                    </GlowButton>
                    <GlowButton
                      variant="primary"
                      size="md"
                      icon={isApproving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                      onClick={handleApprove}
                      disabled={isApproving}
                      className="bg-gradient-to-r from-emerald-500 to-teal-600"
                    >
                      {isApproving ? 'جاري الاعتماد...' : 'اعتماد وإرسال للمستخدم'}
                    </GlowButton>
                  </>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 text-white/30">
            {isAnswered
              ? 'تم الاعتماد بدون حفظ إجابة AI'
              : 'اضغط "توليد الإجابة" لبدء الذكاء الاصطناعي'}
          </div>
        )}
      </GlassCard>

      {/* Approved Answer (shown after approval) */}
      {isAnswered && consultation.consultant_answer && (
        <GlassCard className="p-6 rounded-2xl border-emerald-500/20">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
            <span className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
              <CheckCircle size={18} className="text-emerald-400" />
            </span>
            الإجابة المعتمدة — مرئية للمستخدم
          </h3>
          <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-white/80 leading-relaxed whitespace-pre-wrap">
            {consultation.consultant_answer}
          </div>
          {consultation.answered_at && (
            <p className="text-white/30 text-xs mt-3">
              تم الاعتماد في: {new Date(consultation.answered_at).toLocaleString('ar-SA')}
            </p>
          )}
          {!knowledgeAdded && (
            <button onClick={() => setShowKnowledgePrompt(true)}
              className="mt-4 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 text-sm font-black hover:bg-indigo-500/20 transition-all">
              <BookOpen size={15}/> إضافة السؤال في مكتبة المعرفة
            </button>
          )}
          {knowledgeAdded && (
            <p className="mt-3 text-indigo-400 text-sm font-bold flex items-center gap-1.5">
              <CheckCircle size={14}/> تم الإضافة لمكتبة المعرفة
            </p>
          )}
        </GlassCard>
      )}

      {/* Knowledge Prompt Card */}
      {showKnowledgePrompt && (
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
          <GlassCard className="p-6 rounded-2xl border-indigo-500/30">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/25 flex items-center justify-center">
                <BookOpen size={20} className="text-indigo-400"/>
              </div>
              <div>
                <h3 className="font-black text-white text-base">هل تود إضافة السؤال في مكتبة المعرفة؟</h3>
                <p className="text-white/40 text-xs mt-0.5">سيُضاف السؤال والإجابة المعتمدة ليطّلع عليها المستخدمون</p>
              </div>
            </div>
            <p className="text-xs font-black text-white/40 uppercase tracking-widest mb-3">اختر القسم المناسب</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-5">
              {KNOWLEDGE_CATEGORIES.map(cat => (
                <button key={cat.id} onClick={() => setKnowledgeCategory(cat.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-black border transition-all ${
                    knowledgeCategory === cat.id
                      ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300'
                      : 'bg-white/5 border-white/10 text-white/50 hover:text-white hover:border-white/25'
                  }`}>
                  <span>{cat.icon}</span><span>{cat.label}</span>
                </button>
              ))}
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowKnowledgePrompt(false)}
                className="px-5 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 text-sm font-bold hover:bg-white/10 transition-all">
                لا شكراً
              </button>
              <button onClick={handleAddToKnowledge}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-500 text-white text-sm font-black hover:bg-indigo-600 transition-all">
                <BookOpen size={14}/> إضافة للمكتبة
              </button>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
}

export default function ConsultationReviewPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><Loader2 size={40} className="animate-spin text-indigo-400" /></div>}>
      <ReviewContent />
    </Suspense>
  );
}
