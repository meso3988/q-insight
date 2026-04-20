'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowLeft, Send, CheckCircle, FileText, Building2, User, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  GlassCard, 
  GlowButton, 
  PathwayCrystalCard, 
  ConsultationStepper,
  UploadDropzone 
} from '@/components/ui';
import { hospitals, phcCenters, pathwayMetadata } from '@/data/mock-data';
import { ConsultationPathway } from '@/types';

const steps = [
  { id: 1, title: 'اختر المسار' },
  { id: 2, title: 'اختر المستشفى' },
  { id: 3, title: 'بيانات الاستشارة' },
  { id: 4, title: 'المرفقات' },
  { id: 5, title: 'مراجعة وإرسال' },
];

export default function NewConsultationPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    pathway: '' as ConsultationPathway | '',
    hospitalId: '',
    name: 'أ. أفراح السلمي',
    email: 'afrah.alsulami@kfsh.med.sa',
    subject: '',
    description: '',
    attachments: [] as { name: string; size: number; type: string }[],
  });

  const handleNext = () => {
    if (currentStep < 5) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/consultations/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: formData.subject,
          description: formData.description,
          specialty: formData.pathway,
          facility_id: formData.hospitalId,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل الإرسال');

      window.location.href = '/app/consultations';
    } catch (err: unknown) {
      console.error('Submit error:', err);
      setSubmitError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع');
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return !!formData.pathway;
      case 2: return !!formData.hospitalId;
      case 3: return !!formData.subject && !!formData.description;
      case 4: return true;
      case 5: return true;
      default: return false;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 light:text-slate-900 tracking-tight">استشارة جديدة</h1>
        <p className="text-white/50 text-lg light:text-slate-500 font-medium">أكمل الخطوات التالية لتقديم استشارتك إلى فريق الجودة</p>
      </div>

      {/* Stepper */}
      <GlassCard padding="lg" className="border-white/10 light:bg-white light:border-slate-200/60 light:shadow-premium">
        <ConsultationStepper 
          steps={steps} 
          currentStep={currentStep} 
          onStepClick={(step) => step <= currentStep && setCurrentStep(step)}
        />
      </GlassCard>


      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {/* Step 1: Select Pathway */}
          {currentStep === 1 && (
            <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3 light:text-slate-900 tracking-tight">
                <span className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center text-lg font-bold light:bg-indigo-50 light:border light:border-indigo-100">1</span>
                اختر مسار الاستشارة
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
                {Object.values(pathwayMetadata).map((pathway) => (
                  <PathwayCrystalCard
                    key={pathway.id}
                    id={pathway.id}
                    nameAr={pathway.nameAr}
                    nameEn={pathway.nameEn}
                    descriptionAr={pathway.descriptionAr}
                    icon={pathway.icon}
                    color={pathway.color as 'indigo' | 'violet' | 'emerald' | 'rose' | 'cyan' | 'amber'}
                    selected={formData.pathway === pathway.id}
                    onClick={() => setFormData({ ...formData, pathway: pathway.id as ConsultationPathway })}
                  />
                ))}
              </div>
            </GlassCard>
          )}


          {/* Step 2: Select Hospital or PHC */}
          {currentStep === 2 && (
            <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3 light:text-slate-900 tracking-tight">
                <span className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center text-lg font-bold light:bg-indigo-50 light:border light:border-indigo-100">2</span>
                اختر المنشأة الصحية
              </h2>
              <div className="space-y-8">
                {/* Hospitals Dropdown */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-white/70 light:text-slate-600">المستشفيات</label>
                  <div className="relative">
                    <Building2 className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 light:text-slate-400" size={20} />
                    <select
                      value={formData.hospitalId.startsWith('h') ? formData.hospitalId : ''}
                      onChange={(e) => setFormData({ ...formData, hospitalId: e.target.value })}
                      className={cn(
                        'w-full px-4 py-4 pr-12 rounded-2xl appearance-none cursor-pointer text-base font-medium',
                        'bg-white/[0.03] border text-white transition-all duration-300',
                        'light:bg-slate-50 light:border-slate-200 light:text-slate-900',
                        'focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500',
                        formData.hospitalId.startsWith('h') ? 'border-indigo-500/50 bg-indigo-500/10 light:bg-indigo-50 light:border-indigo-500' : 'border-white/10'
                      )}
                    >
                      <option value="" className="bg-slate-900 text-white light:bg-white light:text-slate-900">-- اختر مستشفى --</option>
                      {hospitals.map((hospital) => (
                        <option key={hospital.id} value={hospital.id} className="bg-slate-900 text-white light:bg-white light:text-slate-900">
                          {hospital.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex-1 h-px bg-white/10 light:bg-slate-100"></div>
                  <span className="text-white/40 text-sm font-bold light:text-slate-400">أو</span>
                  <div className="flex-1 h-px bg-white/10 light:bg-slate-100"></div>
                </div>

                {/* PHC Centers Dropdown */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-white/70 light:text-slate-600">مراكز الرعاية الصحية الأولية</label>
                  <div className="relative">
                    <Building2 className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 light:text-slate-400" size={20} />
                    <select
                      value={formData.hospitalId.startsWith('phc') ? formData.hospitalId : ''}
                      onChange={(e) => setFormData({ ...formData, hospitalId: e.target.value })}
                      className={cn(
                        'w-full px-4 py-4 pr-12 rounded-2xl appearance-none cursor-pointer text-base font-medium',
                        'bg-white/[0.03] border text-white transition-all duration-300',
                        'light:bg-slate-50 light:border-slate-200 light:text-slate-900',
                        'focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500',
                        formData.hospitalId.startsWith('phc') ? 'border-indigo-500/50 bg-indigo-500/10 light:bg-indigo-50 light:border-indigo-500' : 'border-white/10'
                      )}
                    >
                      <option value="" className="bg-slate-900 text-white light:bg-white light:text-slate-900">-- اختر مركز رعاية أولية --</option>
                      {phcCenters.map((center) => (
                        <option key={center.id} value={center.id} className="bg-slate-900 text-white light:bg-white light:text-slate-900">
                          {center.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Selected facility display */}
                {formData.hospitalId && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-6 rounded-[2rem] bg-indigo-500/10 border border-indigo-500/30 flex items-center gap-4 light:bg-indigo-50 light:border-indigo-100 shadow-sm"
                  >
                    <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center light:bg-white shadow-sm">
                      <CheckCircle className="text-indigo-500" size={28} />
                    </div>
                    <div>
                      <p className="text-sm text-indigo-400 mb-0.5 font-bold light:text-indigo-600">المنشأة المختارة</p>
                      <p className="text-white font-bold text-xl light:text-slate-900 tracking-tight">
                        {[...hospitals, ...phcCenters].find(f => f.id === formData.hospitalId)?.nameAr}
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </GlassCard>
          )}


          {/* Step 3: Consultation Details */}
          {currentStep === 3 && (
            <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3 light:text-slate-900 tracking-tight">
                <span className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center text-lg font-bold light:bg-indigo-50 light:border light:border-indigo-100">3</span>
                بيانات الاستشارة
              </h2>
              <div className="space-y-8">
                <div className="space-y-3">
                  <label className="text-sm font-bold text-white/70 light:text-slate-600">عنوان الاستشارة *</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="اكتب عنوان واضح ومختصر للاستشارة"
                    className={cn(
                      'w-full px-6 py-4 rounded-2xl text-lg font-medium',
                      'bg-white/[0.03] border border-white/10 text-white',
                      'placeholder:text-white/30',
                      'light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder:text-slate-400',
                      'focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500',
                      'transition-all duration-300 shadow-inner'
                    )}
                  />
                </div>
                
                <div className="space-y-3">
                  <label className="text-sm font-bold text-white/70 light:text-slate-600">تفاصيل الاستشارة *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="اشرح استشارتك بالتفصيل..."
                    rows={8}
                    className={cn(
                      'w-full px-6 py-5 rounded-[2rem] text-lg font-medium resize-none leading-relaxed',
                      'bg-white/[0.03] border border-white/10 text-white',
                      'placeholder:text-white/30',
                      'light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder:text-slate-400',
                      'focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500',
                      'transition-all duration-300 shadow-inner custom-scrollbar'
                    )}
                  />
                </div>
              </div>
            </GlassCard>
          )}


          {/* Step 4: Attachments */}
          {currentStep === 4 && (
            <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3 light:text-slate-900 tracking-tight">
                <span className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center text-lg font-bold light:bg-indigo-50 light:border light:border-indigo-100">4</span>
                المرفقات (اختياري)
              </h2>
              <UploadDropzone
                onFilesChange={(files) => setFormData({ ...formData, attachments: files })}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.png"
                maxFiles={5}
              />
            </GlassCard>
          )}


          {/* Step 5: Review */}
          {currentStep === 5 && (
            <GlassCard className="p-8 light:bg-white light:border-slate-200/60 light:shadow-premium-lg">
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3 light:text-slate-900 tracking-tight">
                <span className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center text-lg font-bold light:bg-indigo-50 light:border light:border-indigo-100">5</span>
                مراجعة الاستشارة
              </h2>
              <div className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="p-6 rounded-[2rem] bg-white/[0.03] border border-white/10 light:bg-slate-50/50 light:border-slate-100 shadow-inner">
                    <p className="text-xs font-bold text-white/30 light:text-slate-400 mb-2 uppercase tracking-wider">المسار</p>
                    <p className="text-white font-bold text-xl flex items-center gap-3 light:text-slate-900">
                      {formData.pathway && (
                        <span className={`w-4 h-4 rounded-full bg-${pathwayMetadata[formData.pathway]?.color}-500 shadow-lg shadow-${pathwayMetadata[formData.pathway]?.color}-500/20`} />
                      )}
                      {formData.pathway && pathwayMetadata[formData.pathway]?.nameAr}
                    </p>
                  </div>
                  <div className="p-6 rounded-[2rem] bg-white/[0.03] border border-white/10 light:bg-slate-50/50 light:border-slate-100 shadow-inner">
                    <p className="text-xs font-bold text-white/30 light:text-slate-400 mb-2 uppercase tracking-wider">المنشأة المختارة</p>
                    <p className="text-white font-bold text-xl flex items-center gap-3 light:text-slate-900">
                      <Building2 size={24} className="text-white/60 light:text-indigo-600" />
                      {[...hospitals, ...phcCenters].find(h => h.id === formData.hospitalId)?.nameAr}
                    </p>
                  </div>
                </div>
                
                <div className="p-6 rounded-[2rem] bg-white/[0.03] border border-white/10 light:bg-slate-50/50 light:border-slate-100 shadow-inner">
                  <p className="text-xs font-bold text-white/30 light:text-slate-400 mb-2 uppercase tracking-wider">العنوان</p>
                  <p className="text-white font-bold text-2xl light:text-slate-900 tracking-tight">{formData.subject}</p>
                </div>
                
                <div className="p-6 rounded-[2rem] bg-white/[0.03] border border-white/10 light:bg-slate-50/50 light:border-slate-100 shadow-inner">
                  <p className="text-xs font-bold text-white/30 light:text-slate-400 mb-3 uppercase tracking-wider">التفاصيل</p>
                  <p className="text-white/80 text-lg whitespace-pre-wrap leading-relaxed light:text-slate-700 font-medium">{formData.description}</p>
                </div>
                
                {formData.attachments.length > 0 && (
                  <div className="p-6 rounded-[2rem] bg-white/[0.03] border border-white/10 light:bg-slate-50/50 light:border-slate-100 shadow-inner">
                    <p className="text-xs font-bold text-white/30 light:text-slate-400 mb-4 uppercase tracking-wider">المرفقات ({formData.attachments.length})</p>
                    <div className="flex flex-wrap gap-3">
                      {formData.attachments.map((file, idx) => (
                        <span key={idx} className="px-4 py-2 rounded-xl bg-white/10 text-sm text-white font-bold flex items-center gap-2 light:bg-white light:text-slate-700 light:border light:border-slate-200 shadow-sm">
                          <FileText size={16} className="light:text-indigo-500" />
                          {file.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </GlassCard>
          )}

        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4">
        <GlowButton
          variant="ghost"
          onClick={handleBack}
          disabled={currentStep === 1}
          icon={<ArrowRight size={20} />}
          size="lg"
          className="px-8"
        >
          السابق
        </GlowButton>
        
        {currentStep < 5 ? (
          <GlowButton
            onClick={handleNext}
            disabled={!canProceed()}
            icon={<ArrowLeft size={20} />}
            iconPosition="end"
            size="lg"
            variant="primary"
            className="px-8"
          >
            التالي
          </GlowButton>
        ) : (
          <div className="flex flex-col items-end gap-2">
            {submitError && (
              <p className="text-rose-400 text-sm">{submitError}</p>
            )}
            <GlowButton
              onClick={handleSubmit}
              icon={isSubmitting ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
              iconPosition="end"
              size="lg"
              variant="primary"
              disabled={isSubmitting}
              className="px-10 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500"
            >
              {isSubmitting ? 'جاري الإرسال...' : 'إرسال الاستشارة'}
            </GlowButton>
          </div>
        )}
      </div>
    </div>
  );
}
