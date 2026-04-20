'use client';

import { useState, useEffect, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'next/navigation';
import {
  ArrowRight, CheckCircle, AlertCircle, Clock,
  Calendar, Building, Tag, Loader2
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton } from '@/components/ui';
import { pathwayMetadata } from '@/data/mock-data';

interface DbConsultation {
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
}

const statusLabels: Record<string, { label: string; cls: string }> = {
  pending:      { label: 'في الانتظار',   cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  under_review: { label: 'قيد المراجعة', cls: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  answered:     { label: 'تم الرد',       cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  closed:       { label: 'مغلقة',         cls: 'bg-white/5 text-white/40 border-white/10' },
};

function ConsultationDetailContent() {
  const params = useParams();
  const id = params.id as string;

  const [consultation, setConsultation] = useState<DbConsultation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/consultations/${id}`)
      .then(r => r.json())
      .then(d => { setConsultation(d.consultation || null); setIsLoading(false); })
      .catch(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 size={40} className="animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!consultation) {
    return (
      <div className="flex items-center justify-center h-96">
        <GlassCard className="text-center p-12 border-rose-500/20">
          <AlertCircle size={40} className="text-rose-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">الاستشارة غير موجودة</h2>
          <Link href="/app/consultations">
            <GlowButton variant="secondary" icon={<ArrowRight size={18} />}>العودة للاستشارات</GlowButton>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const pathwayName = pathwayMetadata[consultation.specialty as keyof typeof pathwayMetadata]?.nameAr || consultation.specialty;
  const st = statusLabels[consultation.status] || statusLabels.pending;
  const isAnswered = consultation.status === 'answered';

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Link href="/app/consultations" className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors">
        <ArrowRight size={20} />
        <span className="font-bold">العودة لاستشاراتي</span>
      </Link>

      <GlassCard className="p-6 rounded-2xl">
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="text-xs font-black text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-lg border border-indigo-500/20 uppercase tracking-widest">
            {consultation.case_number}
          </span>
          <span className={cn('px-3 py-1 rounded-full text-xs font-bold border', st.cls)}>
            {st.label}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-black bg-white/5 border border-white/10 text-white/40 flex items-center gap-1.5">
            <Tag size={11} />{pathwayName}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-white mb-3">{consultation.subject}</h1>
        <div className="flex items-center gap-4 text-sm text-white/40">
          <span className="flex items-center gap-1.5"><Calendar size={14} />{new Date(consultation.created_at).toLocaleDateString('ar-SA')}</span>
          {consultation.facility_id && (
            <span className="flex items-center gap-1.5"><Building size={14} />{consultation.facility_id}</span>
          )}
        </div>
      </GlassCard>

      {consultation.description && (
        <GlassCard className="p-6 rounded-2xl">
          <h3 className="text-sm font-bold text-white/40 uppercase tracking-wider mb-3">تفاصيل الاستشارة</h3>
          <p className="text-white/80 leading-relaxed">{consultation.description}</p>
        </GlassCard>
      )}

      {!isAnswered && (
        <GlassCard className="p-8 rounded-2xl text-center border-amber-500/20">
          <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-4">
            <Clock size={32} className="text-amber-400" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">
            {consultation.status === 'pending' ? 'في انتظار المراجعة' : 'جاري المراجعة من قِبل المستشار'}
          </h3>
          <p className="text-white/40">سيتم إشعارك عند اعتماد الإجابة</p>
        </GlassCard>
      )}

      {isAnswered && consultation.consultant_answer && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard className="p-6 rounded-2xl border-emerald-500/20">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle size={18} className="text-emerald-400" />
              </span>
              الإجابة المعتمدة
            </h3>
            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-white/80 leading-relaxed whitespace-pre-wrap">
              {consultation.consultant_answer}
            </div>
            {consultation.answered_at && (
              <p className="text-white/30 text-xs mt-3">
                تاريخ الرد: {new Date(consultation.answered_at).toLocaleString('ar-SA')}
              </p>
            )}
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
}

export default function ConsultationDetailPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><Loader2 size={40} className="animate-spin text-indigo-400" /></div>}>
      <ConsultationDetailContent />
    </Suspense>
  );
}
