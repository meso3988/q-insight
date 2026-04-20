'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Search, 
  Plus,
  Shield,
  Building2,
  Mail,
  CheckCircle,
  UserCog,
  X,
  Stethoscope,
  Lock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Eye,
  EyeOff,
  Edit3,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlowButton } from '@/components/ui';
import { users, hospitals, phcCenters, specialtyLabels } from '@/data/mock-data';
import { UserRole, ConsultantSpecialty } from '@/types';

const roleLabels: Record<string, { label: string; color: string }> = {
  hospital_user: { label: 'مستخدم منشأة', color: 'cyan' },
  consultant: { label: 'مستشار', color: 'violet' },
  admin: { label: 'مدير النظام', color: 'amber' },
};

const specialtyOptions = [
  { id: 'accreditation',       nameAr: 'الاعتماد',         nameEn: 'ACCREDITATION',       color: 'text-cyan-400',    bg: 'bg-cyan-500/10',    border: 'border-cyan-500/30' },
  { id: 'charters_management', nameAr: 'إدارة المواثيق',   nameEn: 'CHARTERS MANAGEMENT', color: 'text-violet-400',  bg: 'bg-violet-500/10',  border: 'border-violet-500/30' },
  { id: 'committees',          nameAr: 'اللجان',           nameEn: 'COMMITTEES',          color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
  { id: 'risk_management',     nameAr: 'إدارة المخاطر',    nameEn: 'RISK MANAGEMENT',     color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/30' },
  { id: 'patient_safety',      nameAr: 'سلامة المرضى',     nameEn: 'PATIENT SAFETY',      color: 'text-rose-400',    bg: 'bg-rose-500/10',    border: 'border-rose-500/30' },
];

export default function UsersManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [newConsultant, setNewConsultant] = useState({
    full_name: '',
    email: '',
    password: '',
    specialty: '' as ConsultantSpecialty | '',
  });

  const [userList, setUserList] = useState(users);

  const filteredUsers = userList.filter(u => {
    const matchesSearch = u.nameAr.includes(searchQuery) || u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = !selectedRole || u.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const getFacilityName = (hospitalId: string) => {
    const facility = [...hospitals, ...phcCenters].find(f => f.id === hospitalId);
    return facility?.nameAr || 'غير محدد';
  };

  const handleAddConsultant = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!newConsultant.specialty) {
      setSubmitError('يرجى اختيار تخصص المستشار');
      return;
    }
    if (newConsultant.password.length < 8) {
      setSubmitError('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/create-consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConsultant),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'حدث خطأ');

      setSubmitSuccess(`تم إنشاء حساب ${newConsultant.full_name} بنجاح ✓`);
      setNewConsultant({ full_name: '', email: '', password: '', specialty: '' });
      setTimeout(() => {
        setSubmitSuccess('');
        setIsAddModalOpen(false);
      }, 2500);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء الحساب');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-10 p-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 light:border-slate-200/60">
        <div>
          <h1 className="text-4xl font-black text-white mb-3 light:text-slate-900 tracking-tight">إدارة المستخدمين</h1>
          <p className="text-white/50 text-xl light:text-slate-500 font-medium max-w-2xl">إدارة حسابات المستخدمين وصلاحيات الوصول للمنصة</p>
        </div>
        <GlowButton 
          icon={<Plus size={22} strokeWidth={2.5} />} 
          variant="primary" 
          size="lg" 
          className="rounded-2xl px-10"
          onClick={() => setIsAddModalOpen(true)}
        >
          إضافة مستخدم جديد
        </GlowButton>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem] group">
          <div className="text-5xl font-black text-white mb-3 light:text-slate-900 tracking-tight group-hover:scale-110 transition-transform">{users.length}</div>
          <p className="text-xs font-black text-white/30 light:text-slate-400 uppercase tracking-[0.2em]">إجمالي المستخدمين</p>
        </GlassCard>
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem] group">
          <div className="text-5xl font-black text-indigo-500 mb-3 light:text-indigo-600 tracking-tight group-hover:scale-110 transition-transform">
            {users.filter(u => u.role === 'hospital_user').length}
          </div>
          <p className="text-xs font-black text-white/30 light:text-slate-400 uppercase tracking-[0.2em]">مستخدمي المنشآت</p>
        </GlassCard>
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem] group">
          <div className="text-5xl font-black text-violet-500 mb-3 light:text-violet-600 tracking-tight group-hover:scale-110 transition-transform">
            {users.filter(u => u.role === 'consultant').length}
          </div>
          <p className="text-xs font-black text-white/30 light:text-slate-400 uppercase tracking-[0.2em]">المستشارين</p>
        </GlassCard>
        <GlassCard className="text-center p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem] group">
          <div className="text-5xl font-black text-amber-500 mb-3 light:text-amber-600 tracking-tight group-hover:scale-110 transition-transform">
            {users.filter(u => u.role === 'admin').length}
          </div>
          <p className="text-xs font-black text-white/30 light:text-slate-400 uppercase tracking-[0.2em]">المديرين</p>
        </GlassCard>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col lg:flex-row gap-8 items-center justify-between">
        <div className="flex flex-wrap gap-4 p-1.5 bg-white/5 rounded-[2rem] border border-white/5 light:bg-slate-100 light:border-slate-200 w-full lg:w-auto">
          <button
            onClick={() => setSelectedRole(null)}
            className={cn(
              'flex-1 lg:flex-none px-8 py-3 rounded-[1.5rem] text-sm font-black transition-all duration-500 uppercase tracking-wider',
              !selectedRole
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 light:bg-indigo-600 light:text-white'
                : 'text-white/40 hover:text-white/70 light:text-slate-500 light:hover:text-slate-700'
            )}
          >
            الكل
          </button>
          {Object.entries(roleLabels).map(([key, { label, color }]) => (
            <button
              key={key}
              onClick={() => setSelectedRole(selectedRole === key ? null : key)}
              className={cn(
                'flex-1 lg:flex-none flex items-center justify-center gap-3 px-8 py-3 rounded-[1.5rem] text-sm font-black transition-all duration-500 uppercase tracking-wider',
                selectedRole === key
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 light:bg-indigo-600 light:text-white'
                  : 'text-white/40 hover:text-white/70 light:text-slate-500 light:hover:text-slate-700'
              )}
            >
              <Shield size={18} />
              {label}
            </button>
          ))}
        </div>

        <div className="relative group w-full lg:w-96">
          <Search size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-indigo-400 light:text-slate-400 light:group-focus-within:text-indigo-600 transition-colors" />
          <input
            type="text"
            placeholder="البحث بالاسم أو البريد..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              'w-full pr-14 pl-6 py-4 rounded-2xl text-lg font-medium transition-all duration-300',
              'bg-white/[0.03] border border-white/5 text-white shadow-inner',
              'light:bg-white light:border-slate-200 light:text-slate-900 light:placeholder:text-slate-400',
              'focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/50 light:focus:bg-white'
            )}
          />
        </div>
      </div>

      {/* Users List */}
      <div className="space-y-6">
        <GlassCard className="p-0 light:bg-white light:border-slate-200/60 light:shadow-premium-lg rounded-[2.5rem] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 light:border-slate-100 bg-white/5 light:bg-slate-50/50">
                  <th className="text-right py-6 px-8 text-xs font-black text-white/30 light:text-slate-400 uppercase tracking-[0.2em]">المستخدم</th>
                  <th className="text-center py-6 px-8 text-xs font-black text-white/30 light:text-slate-400 uppercase tracking-[0.2em]">الدور الوظيفي</th>
                  <th className="text-center py-6 px-8 text-xs font-black text-white/30 light:text-slate-400 uppercase tracking-[0.2em]">المنشأة الصحية</th>
                  <th className="text-center py-6 px-8 text-xs font-black text-white/30 light:text-slate-400 uppercase tracking-[0.2em]">حالة الحساب</th>
                  <th className="text-center py-6 px-8 text-xs font-black text-white/30 light:text-slate-400 uppercase tracking-[0.2em]">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 light:divide-slate-50">
                {filteredUsers.map((user, idx) => {
                  const role = roleLabels[user.role] || { label: user.role, color: 'gray' };
                  return (
                    <motion.tr
                      key={user.id}
                      className="group hover:bg-white/[0.02] light:hover:bg-slate-50/50 transition-colors"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <td className="py-6 px-8">
                        <div className="flex items-center gap-5">
                          <div className={cn(
                            "w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg transition-transform group-hover:scale-110",
                            user.role === 'admin' ? "bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/20" :
                            user.role === 'consultant' ? "bg-gradient-to-br from-violet-500 to-purple-600 shadow-violet-500/20" :
                            "bg-gradient-to-br from-indigo-500 to-blue-600 shadow-indigo-500/20"
                          )}>
                            {user.nameAr.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-lg font-black text-white light:text-slate-900 tracking-tight">{user.nameAr}</p>
                              {user.role === 'consultant' && user.specialty && (
                                <span className="px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-400 text-[10px] font-black light:bg-indigo-50 light:text-indigo-600 border border-indigo-500/20">
                                  {specialtyLabels[user.specialty]}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-white/30 light:text-slate-400 flex items-center gap-2 font-medium">
                              <Mail size={14} className="text-indigo-500/50" />
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-6 px-8 text-center">
                        <span className={cn(
                          'inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.15em] border',
                          user.role === 'admin' ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                          user.role === 'consultant' ? "bg-violet-500/10 text-violet-400 border-violet-500/20" :
                          "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                        )}>
                          <Shield size={12} />
                          {role.label}
                        </span>
                      </td>
                      <td className="py-6 px-8 text-center">
                        <span className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/5 light:bg-slate-50 border border-white/5 light:border-slate-100 text-sm font-black text-white/60 light:text-slate-700">
                          <Building2 size={16} className="text-indigo-400/50" />
                          {getFacilityName(user.hospitalId || '')}
                        </span>
                      </td>
                      <td className="py-6 px-8 text-center">
                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] border border-emerald-500/20 light:bg-emerald-50 shadow-sm">
                          <CheckCircle size={12} />
                          Active
                        </span>
                      </td>
                      <td className="py-6 px-8">
                        <div className="flex items-center justify-center gap-3">
                          <button className="w-10 h-10 rounded-xl bg-white/5 light:bg-slate-50 text-white/40 light:text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 light:hover:bg-indigo-50 light:hover:text-indigo-600 transition-all shadow-sm border border-white/5 light:border-slate-100 flex items-center justify-center">
                            <Eye size={18} strokeWidth={2.5} />
                          </button>
                          <button className="w-10 h-10 rounded-xl bg-white/5 light:bg-slate-50 text-white/40 light:text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 light:hover:bg-cyan-50 light:hover:text-cyan-600 transition-all shadow-sm border border-white/5 light:border-slate-100 flex items-center justify-center">
                            <Edit3 size={18} strokeWidth={2.5} />
                          </button>
                          <button className="w-10 h-10 rounded-xl bg-white/5 light:bg-slate-50 text-white/40 light:text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 light:hover:bg-rose-50 light:hover:text-rose-600 transition-all shadow-sm border border-white/5 light:border-slate-100 flex items-center justify-center">
                            <Trash2 size={18} strokeWidth={2.5} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-24 bg-white/[0.01]">
              <div className="w-20 h-20 rounded-[1.5rem] bg-white/5 light:bg-slate-50 flex items-center justify-center mx-auto mb-6">
                <Users size={40} strokeWidth={1} className="text-white/20 light:text-slate-300" />
              </div>
              <h3 className="text-2xl font-black text-white light:text-slate-900 tracking-tight mb-2">لا توجد نتائج مطابقة</h3>
              <p className="text-lg text-white/40 light:text-slate-500 font-medium">جرب البحث بكلمات مختلفة أو اختيار دور وظيفي آخر</p>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Add Consultant Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsAddModalOpen(false); setSubmitError(''); setSubmitSuccess(''); }}
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl"
            >
              <GlassCard className="p-8 light:bg-white light:border-slate-200/60 shadow-2xl rounded-[2.5rem]">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-black text-white light:text-slate-900 flex items-center gap-3">
                    <UserCog size={28} className="text-violet-400" />
                    تسجيل مستشار جديد
                  </h2>
                  <button
                    onClick={() => { setIsAddModalOpen(false); setSubmitError(''); setSubmitSuccess(''); }}
                    className="w-10 h-10 rounded-full bg-white/5 light:bg-slate-50 flex items-center justify-center text-white/40 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {submitSuccess ? (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center py-10"
                  >
                    <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-4">
                      <CheckCircle2 size={40} className="text-emerald-400" />
                    </div>
                    <p className="text-white font-bold text-lg">{submitSuccess}</p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleAddConsultant} className="space-y-5">
                    {submitError && (
                      <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
                        <AlertCircle size={16} />
                        {submitError}
                      </div>
                    )}

                    {/* الاسم */}
                    <div>
                      <label className="block text-sm font-bold text-white/50 mb-1.5">الاسم الكامل *</label>
                      <input required type="text" value={newConsultant.full_name}
                        onChange={(e) => setNewConsultant({ ...newConsultant, full_name: e.target.value })}
                        placeholder="مثال: د. محمد العلي"
                        className="w-full px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 focus:outline-none focus:border-violet-500/50 transition-colors text-sm"
                      />
                    </div>

                    {/* البريد */}
                    <div>
                      <label className="block text-sm font-bold text-white/50 mb-1.5">البريد الإلكتروني *</label>
                      <div className="relative">
                        <Mail size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
                        <input required type="email" value={newConsultant.email}
                          onChange={(e) => setNewConsultant({ ...newConsultant, email: e.target.value })}
                          placeholder="consultant@health.gov.sa"
                          className="w-full pr-11 pl-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 focus:outline-none focus:border-violet-500/50 transition-colors text-sm"
                        />
                      </div>
                    </div>

                    {/* كلمة المرور */}
                    <div>
                      <label className="block text-sm font-bold text-white/50 mb-1.5">كلمة المرور *</label>
                      <div className="relative">
                        <Lock size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
                        <input required type={showPassword ? 'text' : 'password'} value={newConsultant.password}
                          onChange={(e) => setNewConsultant({ ...newConsultant, password: e.target.value })}
                          placeholder="8 أحرف على الأقل"
                          minLength={8}
                          className="w-full pr-11 pl-10 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 focus:outline-none focus:border-violet-500/50 transition-colors text-sm"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    {/* التخصص */}
                    <div>
                      <label className="block text-sm font-bold text-white/50 mb-3">التخصص *</label>
                      <div className="grid grid-cols-1 gap-2">
                        {specialtyOptions.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setNewConsultant({ ...newConsultant, specialty: s.id as ConsultantSpecialty })}
                            className={cn(
                              'w-full p-3 rounded-xl border text-right transition-all flex items-center justify-between',
                              newConsultant.specialty === s.id
                                ? `${s.bg} ${s.border}`
                                : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.04]'
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <Stethoscope size={16} className={newConsultant.specialty === s.id ? s.color : 'text-white/30'} />
                              <div>
                                <p className={cn('font-bold text-sm', newConsultant.specialty === s.id ? s.color : 'text-white/60')}>{s.nameAr}</p>
                                <p className="text-white/25 text-[10px] font-mono">{s.nameEn}</p>
                              </div>
                            </div>
                            {newConsultant.specialty === s.id && <CheckCircle2 size={16} className={s.color} />}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <GlowButton type="submit" variant="primary" className="flex-1"
                        icon={isSubmitting ? <Sparkles size={16} className="animate-spin" /> : <UserCog size={16} />}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
                      </GlowButton>
                      <GlowButton type="button" variant="ghost" className="px-6"
                        onClick={() => { setIsAddModalOpen(false); setSubmitError(''); }}
                      >
                        إلغاء
                      </GlowButton>
                    </div>
                  </form>
                )}
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
