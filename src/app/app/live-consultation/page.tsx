'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video,
  Clock,
  Calendar,
  CheckCircle,
  Loader2,
  Sparkles,
  AlertCircle,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton, PathwayCrystalCard } from '@/components/ui';
import { pathwayMetadata } from '@/data/mock-data';
import { ConsultationPathway } from '@/types';

type PageView = 'form' | 'submitting' | 'success' | 'appointments';

const consultationTopics = [
  'استفسار عن معايير CBAHI',
  'مراجعة سياسة أو إجراء',
  'استشارة حول حادثة سلامة',
  'دعم فني للتوثيق',
  'أخرى',
];

interface Appointment {
  id: string;
  specialty: string;
  topic: string;
  description: string;
  preferred_date: string;
  preferred_time: string;
  status: string;
  room_url: string | null;
  confirmed_date: string | null;
  confirmed_time: string | null;
  admin_notes: string | null;
  rejected_reason: string | null;
  created_at: string;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  pending:     { label: 'في انتظار التأكيد', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  confirmed:   { label: 'تم تأكيد الموعد',  color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  in_progress: { label: 'جارية الآن — انضم!', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
  completed:   { label: 'مكتملة',            color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  rejected:    { label: 'مرفوضة',            color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
  cancelled:   { label: 'ملغاة',             color: 'text-slate-400 bg-slate-500/10 border-slate-500/20' },
};

export default function LiveConsultationPage() {
  const [view, setView] = useState<PageView>('form');
  const [selectedPathway, setSelectedPathway] = useState<ConsultationPathway | ''>('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppts, setLoadingAppts] = useState(false);

  const fetchAppointments = async (silent = false) => {
    if (!silent) setLoadingAppts(true);
    try {
      const res = await fetch('/api/live-consultations/my');
      const data = await res.json();
      if (res.ok) setAppointments(data.appointments || []);
    } finally {
      if (!silent) setLoadingAppts(false);
    }
  };

  useEffect(() => {
    if (view === 'appointments') fetchAppointments();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  // Poll every 10 s when a session is confirmed or in progress
  useEffect(() => {
    const needsPoll = appointments.some(
      a => a.status === 'confirmed' || a.status === 'in_progress'
    );
    if (!needsPoll || view !== 'appointments') return;
    const t = setInterval(() => fetchAppointments(true), 10_000);
    return () => clearInterval(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appointments, view]);

  const handleSubmit = async () => {
    if (!selectedPathway || !selectedTopic || !description) return;
    setView('submitting');
    setError('');
    try {
      const res = await fetch('/api/live-consultations/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          specialty: selectedPathway,
          topic: selectedTopic,
          description,
          preferred_date: preferredDate || null,
          preferred_time: preferredTime || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setView('success');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ');
      setView('form');
    }
  };

  const handleNewRequest = () => {
    setSelectedPathway('');
    setSelectedTopic('');
    setDescription('');
    setPreferredDate('');
    setPreferredTime('');
    setError('');
    setView('form');
  };


  return (
    <div className="space-y-8 p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 light:text-slate-900 tracking-tight">استشارة مباشرة</h1>
          <p className="text-white/50 text-lg light:text-slate-500 font-medium">حجز موعد للتواصل المباشر بالفيديو مع خبراء الجودة</p>
        </div>
        <button
          onClick={() => setView(view === 'appointments' ? 'form' : 'appointments')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-colors font-bold text-sm"
        >
          {view === 'appointments' ? <><Video size={16} /> طلب موعد جديد</> : <><Calendar size={16} /> مواعيدي</>}
        </button>
      </div>


      <AnimatePresence mode="wait">

        {/* Form View */}
        {(view === 'form' || view === 'submitting') && (
          <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <GlassCard className="p-8 light:bg-white light:border-slate-200/60">
                <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3 light:text-slate-900">
                  <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20"><Video size={24} className="text-indigo-400" /></div>
                  طلب موعد استشارة مباشرة
                </h2>

                {error && <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold">{error}</div>}

                <div className="mb-8">
                  <label className="block text-sm font-bold text-white/60 mb-4 uppercase tracking-wider light:text-slate-500">مسار الاستشارة</label>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {Object.values(pathwayMetadata).map((pathway) => (
                      <PathwayCrystalCard key={pathway.id} id={pathway.id} nameAr={pathway.nameAr} nameEn={pathway.nameEn}
                        descriptionAr={pathway.descriptionAr} icon={pathway.icon}
                        color={pathway.color as 'indigo' | 'violet' | 'emerald' | 'rose' | 'cyan' | 'amber'}
                        selected={selectedPathway === pathway.id}
                        onClick={() => setSelectedPathway(pathway.id as ConsultationPathway)} />
                    ))}
                  </div>
                </div>

                <div className="mb-8">
                  <label className="block text-sm font-bold text-white/60 mb-4 uppercase tracking-wider light:text-slate-500">موضوع الاستشارة</label>
                  <div className="flex flex-wrap gap-3">
                    {consultationTopics.map((topic) => (
                      <button key={topic} onClick={() => setSelectedTopic(topic)}
                        className={cn('px-5 py-2.5 rounded-2xl text-sm font-bold transition-all',
                          selectedTopic === topic ? 'bg-indigo-500 text-white' : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 light:bg-slate-100 light:text-slate-600')}>
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-8">
                  <label className="block text-sm font-bold text-white/60 mb-4 uppercase tracking-wider light:text-slate-500">وصف مختصر</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                    placeholder="اشرح باختصار ما تحتاج المساعدة فيه..." rows={4}
                    className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-indigo-500 resize-none light:bg-slate-50 light:border-slate-200 light:text-slate-900" />
                </div>

                <div className="mb-8">
                  <label className="block text-sm font-bold text-white/60 mb-4 uppercase tracking-wider light:text-slate-500">التاريخ والوقت المفضل (اختياري)</label>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-5 py-3 rounded-2xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900" />
                    <input type="time" value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full px-5 py-3 rounded-2xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900" />
                  </div>
                  <div className="mt-3 flex items-start gap-2 text-amber-400/80 text-sm">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>سيراجع المسؤول الطلب ويؤكد الموعد المناسب</span>
                  </div>
                </div>

                <GlowButton onClick={handleSubmit} disabled={!selectedPathway || !selectedTopic || !description || view === 'submitting'}
                  icon={view === 'submitting' ? <Loader2 size={20} className="animate-spin" /> : <Video size={20} />}
                  className="w-full py-4 rounded-2xl font-bold" size="lg" variant="primary">
                  {view === 'submitting' ? 'جاري الإرسال...' : 'طلب موعد الآن'}
                </GlowButton>
              </GlassCard>
            </div>

            <div className="space-y-6">
              <GlassCard className="p-6 light:bg-white light:border-slate-200/60">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 light:text-slate-900">
                  <Sparkles size={20} className="text-amber-400" /> كيف تعمل؟
                </h3>
                <div className="space-y-5">
                  {[
                    { n: '١', text: 'اختر المسار والموضوع واشرح طلبك' },
                    { n: '٢', text: 'يراجع المسؤول الطلب ويحدد موعداً' },
                    { n: '٣', text: 'تصلك رابط غرفة الفيديو في الموعد' },
                    { n: '٤', text: 'تنضم للمكالمة مباشرة من المتصفح' },
                  ].map((item) => (
                    <div key={item.n} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center flex-shrink-0 text-sm">{item.n}</div>
                      <p className="text-white/60 text-sm leading-relaxed pt-1 light:text-slate-600">{item.text}</p>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          </motion.div>
        )}

        {/* Success View */}
        {view === 'success' && (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="flex justify-center py-12">
            <GlassCard className="text-center max-w-md p-10 border-emerald-500/20 light:bg-white">
              <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={48} className="text-emerald-400" strokeWidth={1.5} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3 light:text-slate-900">تم إرسال طلبك!</h2>
              <p className="text-white/50 mb-8 light:text-slate-500">سيراجع المسؤول طلبك ويؤكد الموعد. ستظهر تفاصيل المكالمة في صفحة مواعيدك.</p>
              <div className="flex gap-3">
                <GlowButton onClick={() => setView('appointments')} icon={<Calendar size={18} />} className="flex-1 py-3 rounded-xl font-bold" variant="primary">
                  عرض مواعيدي
                </GlowButton>
                <GlowButton onClick={handleNewRequest} icon={<Video size={18} />} className="flex-1 py-3 rounded-xl font-bold" variant="secondary">
                  طلب جديد
                </GlowButton>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Appointments View */}
        {view === 'appointments' && (
          <motion.div key="appointments" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold text-white light:text-slate-900">مواعيدي</h2>
              <button onClick={() => fetchAppointments()} className="flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors">
                <RefreshCw size={14} className={loadingAppts ? 'animate-spin' : ''} /> تحديث
              </button>
            </div>

            {loadingAppts ? (
              <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-indigo-400" /></div>
            ) : appointments.length === 0 ? (
              <GlassCard className="text-center py-16 light:bg-white">
                <Clock size={48} className="text-white/20 mx-auto mb-4 light:text-slate-300" strokeWidth={1} />
                <p className="text-white/40 light:text-slate-400">لا توجد مواعيد بعد</p>
              </GlassCard>
            ) : (
              appointments.map((appt) => {
                const st = statusConfig[appt.status] || { label: appt.status, color: 'text-white/50 bg-white/5 border-white/10' };
                const isLive = appt.status === 'in_progress';
                const isRejected = appt.status === 'rejected';
                return (
                  <GlassCard key={appt.id} className={cn('p-6 light:bg-white light:border-slate-200/60 transition-all',
                    isLive && 'border-cyan-500/40 shadow-lg shadow-cyan-500/10')}>
                    <div className="flex items-start justify-between flex-wrap gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <span className={cn('px-3 py-1 rounded-full text-xs font-bold border', isLive && 'animate-pulse', st.color)}>{st.label}</span>
                          <span className="text-white/30 text-xs light:text-slate-400">{new Date(appt.created_at).toLocaleDateString('ar-SA')}</span>
                        </div>
                        <h3 className="text-white font-bold text-lg mb-1 light:text-slate-900">{appt.topic}</h3>
                        <p className="text-white/50 text-sm light:text-slate-500">{appt.description}</p>

                        {/* Confirmed date */}
                        {appt.confirmed_date && !isRejected && (
                          <div className="mt-3 flex items-center gap-2 text-emerald-400 text-sm font-bold">
                            <Calendar size={14} />
                            الموعد: {appt.confirmed_date} — {appt.confirmed_time?.slice(0, 5)}
                          </div>
                        )}
                        {appt.admin_notes && !isRejected && (
                          <p className="mt-1 text-white/40 text-sm light:text-slate-400">ملاحظة: {appt.admin_notes}</p>
                        )}
                        {/* Rejection reason */}
                        {isRejected && (
                          <div className="mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                            <p className="text-rose-400 text-sm font-bold">سبب الرفض: {appt.rejected_reason || 'لم يُذكر سبب'}</p>
                          </div>
                        )}
                      </div>

                      {/* Join button — only for in_progress */}
                      {isLive && appt.room_url && (
                        <a href={appt.room_url} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-500 text-white font-bold text-sm hover:bg-cyan-600 transition-colors shadow-lg shadow-cyan-500/30 animate-pulse">
                          <Video size={16} /> انضم للاستشارة الآن <ExternalLink size={14} />
                        </a>
                      )}
                    </div>
                  </GlassCard>
                );
              })
            )}
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
