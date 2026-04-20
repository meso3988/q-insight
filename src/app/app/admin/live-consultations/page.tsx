/* =========================================================
   Admin — Live Consultations Management
   Full flow: pending → confirm/reject → confirmed → start → in_progress → end
   ========================================================= */
'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video, Calendar, Clock, CheckCircle, XCircle,
  Loader2, RefreshCw, ExternalLink, PhoneOff,
  Edit3, AlertCircle, Phone,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton } from '@/components/ui';

interface Appointment {
  id: string;
  submitted_by: string;
  specialty: string;
  topic: string;
  description: string;
  preferred_date: string | null;
  preferred_time: string | null;
  status: string;
  room_url: string | null;
  confirmed_date: string | null;
  confirmed_time: string | null;
  admin_notes: string | null;
  rejected_reason: string | null;
  created_at: string;
}

type ActionPanel = { id: string; type: 'confirm' | 'reject' | 'modify' } | null;

const statusLabels: Record<string, { label: string; color: string }> = {
  pending:     { label: 'في انتظار التأكيد', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  confirmed:   { label: 'موعد مؤكد',         color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  in_progress: { label: 'جارية الآن',         color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
  completed:   { label: 'مكتملة',             color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  rejected:    { label: 'مرفوضة',             color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
  cancelled:   { label: 'ملغاة',              color: 'text-slate-400 bg-slate-500/10 border-slate-500/20' },
};

function parseApptDate(date: string, time: string): Date {
  // Supabase TIME returns HH:MM:SS — use as-is; if HH:MM append :00
  const t = time.length === 5 ? `${time}:00` : time;
  return new Date(`${date}T${t}`);
}

function canStartNow(date: string | null, time: string | null, _tick?: number): boolean {
  if (!date || !time) return false;
  return (parseApptDate(date, time).getTime() - Date.now()) <= 5 * 60 * 1000;
}

function timeUntil(date: string | null, time: string | null): string {
  if (!date || !time) return '';
  const diff = parseApptDate(date, time).getTime() - Date.now();
  if (diff <= 0) return 'الموعد حان!';
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h > 0) return `بعد ${h}س ${m}د`;
  return `بعد ${m} دقيقة`;
}

const INPUT_CLS = 'w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900';

export default function AdminLiveConsultationsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [panel, setPanel] = useState<ActionPanel>(null);
  const [formDate, setFormDate]   = useState('');
  const [formTime, setFormTime]   = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formReason, setFormReason] = useState('');
  const [toast, setToast] = useState('');
  const [tick, setTick] = useState(0);

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    const res  = await fetch('/api/live-consultations/all');
    const data = await res.json();
    if (res.ok) setAppointments(data.appointments || []);
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Tick every 30 s → re-evaluate canStart
  useEffect(() => {
    const t = setInterval(() => setTick(n => n + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  // Poll every 15 s when there are active sessions
  useEffect(() => {
    const hasActive = appointments.some(a => a.status === 'confirmed' || a.status === 'in_progress');
    if (!hasActive) return;
    const t = setInterval(() => fetchAll(true), 15_000);
    return () => clearInterval(t);
  }, [appointments, fetchAll]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 4000); };

  const doAction = async (id: string, action: string, extra: Record<string, string> = {}) => {
    setBusy(id);
    try {
      const res = await fetch('/api/live-consultations/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action, ...extra }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showToast(
        action === 'confirm'  ? '✅ تم قبول الموعد وإنشاء رابط المكالمة' :
        action === 'reject'   ? '🚫 تم رفض الطلب' :
        action === 'modify'   ? '✏️ تم تعديل الموعد' :
        action === 'start'    ? '🎥 بدأت الاستشارة — يمكن للمستخدم الانضمام الآن' :
        action === 'end'      ? '✅ انتهت الاستشارة' : '✅ تم'
      );
      setPanel(null); setFormDate(''); setFormTime(''); setFormNotes(''); setFormReason('');
      fetchAll(true);
    } catch (e) { showToast(`❌ ${e instanceof Error ? e.message : 'حدث خطأ'}`); }
    setBusy(null);
  };

  const openPanel = (id: string, type: 'confirm' | 'reject' | 'modify', appt?: Appointment) => {
    if (panel?.id === id && panel.type === type) { setPanel(null); return; }
    setFormDate(appt?.confirmed_date || '');
    setFormTime(appt?.confirmed_time || '');
    setFormNotes(appt?.admin_notes   || '');
    setFormReason('');
    setPanel({ id, type });
  };

  const pending    = appointments.filter(a => a.status === 'pending');
  const confirmed  = appointments.filter(a => a.status === 'confirmed');
  const inProgress = appointments.filter(a => a.status === 'in_progress');
  const archived   = appointments.filter(a => !['pending','confirmed','in_progress'].includes(a.status));

  return (
    <div className="space-y-8 p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white light:text-slate-900">الاستشارات المباشرة</h1>
          <p className="text-white/50 light:text-slate-500">قبول / رفض / تعديل المواعيد وبدء المكالمات</p>
        </div>
        <div className="flex items-center gap-3">
          {pending.length > 0 && <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-bold">{pending.length} جديد</span>}
          {inProgress.length > 0 && <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-bold animate-pulse">{inProgress.length} جارية</span>}
          <button onClick={() => fetchAll()} className="flex items-center gap-2 text-white/40 hover:text-white text-sm transition-colors">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> تحديث
          </button>
        </div>
      </div>

      {toast && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-bold">{toast}</motion.div>}

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={36} className="animate-spin text-indigo-400" /></div>
      ) : appointments.length === 0 ? (
        <GlassCard className="text-center py-16"><Video size={48} className="text-white/20 mx-auto mb-4" strokeWidth={1} /><p className="text-white/40">لا توجد طلبات بعد</p></GlassCard>
      ) : (
        <div className="space-y-10">

          {/* ── IN PROGRESS ─────────────────────────────── */}
          {inProgress.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-cyan-400 mb-4 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                جارية الآن ({inProgress.length})
              </h2>
              <div className="space-y-4">
                {inProgress.map(appt => (
                  <GlassCard key={appt.id} className="p-6 border-cyan-500/30 light:bg-white">
                    <div className="flex items-start justify-between flex-wrap gap-4">
                      <div>
                        <h3 className="text-white font-bold text-lg light:text-slate-900">{appt.topic}</h3>
                        <p className="text-white/50 text-sm mt-1">{appt.specialty}</p>
                      </div>
                      <div className="flex gap-3 flex-wrap">
                        {appt.room_url && (
                          <a href={appt.room_url} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 text-white font-bold text-sm hover:bg-cyan-600 transition-colors shadow-lg shadow-cyan-500/30">
                            <Phone size={16} /> انضم للمكالمة <ExternalLink size={12} />
                          </a>
                        )}
                        <button onClick={() => doAction(appt.id, 'end')} disabled={busy === appt.id}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold text-sm hover:bg-rose-500/20 transition-colors">
                          {busy === appt.id ? <Loader2 size={14} className="animate-spin" /> : <PhoneOff size={14} />}
                          إنهاء الاستشارة
                        </button>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </section>
          )}

          {/* ── PENDING ─────────────────────────────────── */}
          {pending.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-amber-400 mb-4">⏳ طلبات جديدة ({pending.length})</h2>
              <div className="space-y-4">
                {pending.map(appt => (
                  <GlassCard key={appt.id} className="p-6 light:bg-white light:border-slate-200/60">
                    <div className="flex items-start justify-between flex-wrap gap-3 mb-3">
                      <div>
                        <div className="text-xs text-white/30 mb-1 light:text-slate-400">{appt.specialty} · {new Date(appt.created_at).toLocaleDateString('ar-SA')}</div>
                        <h3 className="text-white font-bold text-lg light:text-slate-900">{appt.topic}</h3>
                        <p className="text-white/50 text-sm mt-1 light:text-slate-500">{appt.description}</p>
                        {appt.preferred_date && (
                          <div className="mt-2 flex items-center gap-1.5 text-indigo-400 text-xs font-bold">
                            <Calendar size={12} /> يفضّل: {appt.preferred_date} — {appt.preferred_time}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <button onClick={() => openPanel(appt.id, 'confirm')}
                          className={cn('flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-sm transition-colors border',
                            panel?.id === appt.id && panel.type === 'confirm'
                              ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300'
                              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20')}>
                          <CheckCircle size={14} /> قبول وتحديد الموعد
                        </button>
                        <button onClick={() => openPanel(appt.id, 'reject')}
                          className={cn('flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-sm transition-colors border',
                            panel?.id === appt.id && panel.type === 'reject'
                              ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300'
                              : 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20')}>
                          <XCircle size={14} /> رفض
                        </button>
                      </div>
                    </div>

                    <AnimatePresence>
                      {panel?.id === appt.id && panel.type === 'confirm' && (
                        <motion.div key="confirm-form" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                          className="border-t border-white/10 pt-4 space-y-3 overflow-hidden light:border-slate-100">
                          <div className="grid sm:grid-cols-2 gap-3">
                            <div><label className="block text-xs font-bold text-white/40 mb-1.5">التاريخ *</label>
                              <input type="date" value={formDate} onChange={e => setFormDate(e.target.value)} className={INPUT_CLS} /></div>
                            <div><label className="block text-xs font-bold text-white/40 mb-1.5">الوقت *</label>
                              <input type="time" value={formTime} onChange={e => setFormTime(e.target.value)} className={INPUT_CLS} /></div>
                          </div>
                          <div><label className="block text-xs font-bold text-white/40 mb-1.5">ملاحظة للمستخدم</label>
                            <input type="text" value={formNotes} onChange={e => setFormNotes(e.target.value)}
                              placeholder="سيتصل بك المستشار في الموعد المحدد..." className={INPUT_CLS} /></div>
                          <GlowButton onClick={() => doAction(appt.id, 'confirm', { confirmed_date: formDate, confirmed_time: formTime, admin_notes: formNotes })}
                            disabled={busy === appt.id || !formDate || !formTime}
                            icon={busy === appt.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                            className="w-full py-3 rounded-xl font-bold" variant="primary">
                            {busy === appt.id ? 'جاري الإرسال...' : 'تأكيد الموعد وإنشاء رابط المكالمة'}
                          </GlowButton>
                        </motion.div>
                      )}

                      {panel?.id === appt.id && panel.type === 'reject' && (
                        <motion.div key="reject-form" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                          className="border-t border-white/10 pt-4 space-y-3 overflow-hidden light:border-slate-100">
                          <div><label className="block text-xs font-bold text-white/40 mb-1.5">سبب الرفض (اختياري)</label>
                            <input type="text" value={formReason} onChange={e => setFormReason(e.target.value)}
                              placeholder="مثال: لا يوجد مستشار متاح في هذه الفترة..." className={INPUT_CLS} /></div>
                          <button onClick={() => doAction(appt.id, 'reject', { rejected_reason: formReason })} disabled={busy === appt.id}
                            className="w-full py-3 rounded-xl font-bold text-sm bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition-colors flex items-center justify-center gap-2">
                            {busy === appt.id ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                            تأكيد الرفض
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassCard>
                ))}
              </div>
            </section>
          )}

          {/* ── CONFIRMED ───────────────────────────────── */}
          {confirmed.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-emerald-400 mb-4">✅ مواعيد مؤكدة ({confirmed.length})</h2>
              <div className="space-y-4">
                {confirmed.map(appt => {
                  const canStart = canStartNow(appt.confirmed_date, appt.confirmed_time, tick);
                  const remaining = timeUntil(appt.confirmed_date, appt.confirmed_time);
                  return (
                    <GlassCard key={appt.id} className="p-6 border-emerald-500/20 light:bg-white">
                      <div className="flex items-start justify-between flex-wrap gap-4 mb-3">
                        <div>
                          <h3 className="text-white font-bold text-lg light:text-slate-900">{appt.topic}</h3>
                          <p className="text-white/50 text-sm mt-0.5 light:text-slate-500">{appt.description}</p>
                          <div className="mt-2 flex items-center gap-2 text-emerald-400 text-sm font-bold">
                            <Calendar size={14} /> {appt.confirmed_date} — {appt.confirmed_time?.slice(0, 5)}
                            {remaining && <span className="text-white/40 font-normal text-xs">({remaining})</span>}
                          </div>
                          {appt.admin_notes && <p className="mt-1 text-white/30 text-xs">{appt.admin_notes}</p>}
                        </div>
                        <div className="flex gap-2 flex-wrap items-start">
                          {/* Start button — active 5 min before */}
                          <button onClick={() => doAction(appt.id, 'start')} disabled={busy === appt.id || !canStart}
                            title={canStart ? 'ابدأ الاستشارة المباشرة' : `تفعيل الزر قبل 5 دقائق من الموعد (${remaining})`}
                            className={cn('flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all border',
                              canStart
                                ? 'bg-emerald-500 border-transparent text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/30 animate-pulse-slow'
                                : 'bg-white/5 border-white/10 text-white/30 cursor-not-allowed')}>
                            {busy === appt.id ? <Loader2 size={14} className="animate-spin" /> : <Video size={14} />}
                            {canStart ? 'ابدأ الاستشارة الآن' : `ابدأ (${remaining})`}
                          </button>
                          {/* Modify */}
                          <button onClick={() => openPanel(appt.id, 'modify', appt)}
                            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-bold text-sm bg-white/5 border border-white/10 text-white/50 hover:bg-white/10 hover:text-white transition-colors">
                            <Edit3 size={13} /> تعديل الوقت
                          </button>
                        </div>
                      </div>

                      <AnimatePresence>
                        {panel?.id === appt.id && panel.type === 'modify' && (
                          <motion.div key="modify-form" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                            className="border-t border-white/10 pt-4 space-y-3 overflow-hidden light:border-slate-100">
                            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/15">
                              <AlertCircle size={14} className="text-amber-400 shrink-0 mt-0.5" />
                              <p className="text-amber-400/80 text-xs">سيرى المستخدم الموعد الجديد فور التحديث</p>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-3">
                              <div><label className="block text-xs font-bold text-white/40 mb-1.5">التاريخ الجديد *</label>
                                <input type="date" value={formDate} onChange={e => setFormDate(e.target.value)} className={INPUT_CLS} /></div>
                              <div><label className="block text-xs font-bold text-white/40 mb-1.5">الوقت الجديد *</label>
                                <input type="time" value={formTime} onChange={e => setFormTime(e.target.value)} className={INPUT_CLS} /></div>
                            </div>
                            <div><label className="block text-xs font-bold text-white/40 mb-1.5">ملاحظة للمستخدم</label>
                              <input type="text" value={formNotes} onChange={e => setFormNotes(e.target.value)} className={INPUT_CLS} /></div>
                            <GlowButton onClick={() => doAction(appt.id, 'modify', { confirmed_date: formDate, confirmed_time: formTime, admin_notes: formNotes })}
                              disabled={busy === appt.id || !formDate || !formTime}
                              icon={busy === appt.id ? <Loader2 size={14} className="animate-spin" /> : <Edit3 size={14} />}
                              className="w-full py-3 rounded-xl font-bold" variant="secondary">
                              حفظ التعديل
                            </GlowButton>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </GlassCard>
                  );
                })}
              </div>
            </section>
          )}

          {/* ── ARCHIVED ────────────────────────────────── */}
          {archived.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-white/30 mb-4 light:text-slate-400">الأرشيف</h2>
              <div className="space-y-3">
                {archived.map(appt => {
                  const st = statusLabels[appt.status] || { label: appt.status, color: 'text-white/40 bg-white/5 border-white/10' };
                  return (
                    <GlassCard key={appt.id} className="p-5 opacity-70 light:bg-white light:border-slate-200/40">
                      <div className="flex items-start justify-between flex-wrap gap-3">
                        <div>
                          <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold border inline-block mb-1.5', st.color)}>{st.label}</span>
                          <h3 className="text-white font-bold light:text-slate-700">{appt.topic}</h3>
                          {appt.confirmed_date && <div className="text-white/30 text-xs mt-1">{appt.confirmed_date} — {appt.confirmed_time}</div>}
                          {appt.rejected_reason && <div className="text-rose-400/70 text-xs mt-1">السبب: {appt.rejected_reason}</div>}
                        </div>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
