'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Sparkles, Download, Brain, Loader2, CheckCircle2,
  ChevronDown, ChevronUp, Save, Zap, AlertTriangle,
  FileText, Target, TrendingUp, Shield, Languages,
  Users, Clock, BookOpen, Bell, Activity, UserCheck, ClipboardList, BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SmartTemplateTarget { id: string; nameAr: string; category: string; }
interface Props { template: SmartTemplateTarget; onClose: () => void; }
type Lang = 'ar' | 'en';
type ImpactLevel = 'high' | 'medium' | 'low' | '';

/* ═══════════════ i18n ═══════════════ */
const T = {
  ar: {
    dir: 'rtl' as const,
    title: 'القالب الذكي', badge: 'مدعوم بالذكاء الاصطناعي',
    download: 'تحميل', downloadReport: 'تحميل التقرير الكامل',
    autoSave: 'يُحفظ تلقائياً على جهازك — لن يُرسل للخادم',
    savedAt: 'حُفظ',
    aiError: 'تعذّر الاتصال بالذكاء الاصطناعي — يرجى المحاولة مرة أخرى',
    aiHint: 'اكتب هنا، أو اضغط ✦ للاقتراح الذكي…',
    org: 'Q-Insight للجودة الصحية',
    footerNote: 'أُنشئ بمساعدة الذكاء الاصطناعي — للاستخدام الداخلي فقط',
    choose: '— اختر —',
    totalImpact: 'المجموع الكلي للأثر',
    high: 'مرتفع', medium: 'متوسط', low: 'منخفض',
    sec: {
      s1:  'معلومات الحادثة الأساسية',
      s1b: 'بيانات المريض (إن انطبق)',
      s2:  'فريق التحقيق',
      s2b: 'الموظفون المعنيون بالحادثة',
      s3:  'وصف الحدث والجدول الزمني',
      s4:  'تقييم أثر الحادثة',
      s5:  'الأسباب المباشرة ومشكلات تقديم الرعاية',
      s6:  'تحليل الخمسة لماذا (5-Why)',
      s7:  'العوامل المساهمة',
      s8:  'خطة الإجراءات التصحيحية والوقائية',
      s9:  'الدروس المستفادة والنشر',
      s10: 'المتابعة والمراجعة',
    },
    f: {
      reportNumber:'رقم التقرير', department:'القسم / الوحدة',
      eventDate:'تاريخ الحادثة', eventTime:'وقت الحادثة',
      rcaDate:'تاريخ بدء التحقيق', eventType:'نوع الحادثة',
      eventResultedIn:'نتج عن الحادثة', harmLevel:'درجة الضرر (NCC MERP)',
      location:'الموقع الدقيق', involved:'الأفراد المعنيون',
      patientName:'اسم المريض', patientMR:'رقم الملف الطبي',
      patientAge:'عمر المريض', patientGender:'جنس المريض',
      facilitator:'قائد / ميسّر التحقيق',
      investigationTeam:'أعضاء الفريق (الدور — الاسم — المسمى)',
      staffInvolved:'الموظفون المعنيون (الاسم — المسمى — ساعات العمل)',
      eventDescription:'وصف الحادثة التفصيلي',
      desiredOutcome:'الناتج المرجو / هدف التحقيق',
      obstacles:'العوائق والقيود',
      problemStatement:'بيان المشكلة الرسمي',
      eventTimeline:'الجدول الزمني التسلسلي للأحداث',
      iPS:'أثر سلامة المريض',
      iSC:'أثر استمرارية الخدمة',
      iPR:'أثر الخصوصية وحماية البيانات',
      iRG:'أثر الامتثال التنظيمي',
      iFN:'الأثر المالي',
      iRP:'الأثر على السمعة',
      iPD:'أثر الإنتاجية',
      cdpType:'نوع مشكلة تقديم الرعاية (CDP)',
      immediateCause:'الأسباب المباشرة للحادثة',
      contributoryFactorsDesc:'وصف العوامل المساهمة',
      why1:'لماذا (١) — السبب الأول',
      why2:'لماذا (٢) — لماذا حدث السبب الأول؟',
      why3:'لماذا (٣) — لماذا حدث السبب الثاني؟',
      why4:'لماذا (٤) — لماذا حدث السبب الثالث؟',
      why5:'لماذا (٥) — السبب الجذري الحقيقي',
      isRootCause:'هل هو سبب جذري أم عامل مساهم؟',
      humanFactors:'العوامل البشرية والكفاءة',
      systemFactors:'عوامل النظام والبيئة',
      communicationFactors:'عوامل التواصل والتنسيق',
      correctiveAction:'الإجراءات التصحيحية المقترحة',
      preventiveAction:'الإجراءات الوقائية لمنع التكرار',
      actionType:'نوع الإجراء المتخذ',
      responsible:'المسؤول عن التنفيذ',
      jobTitle:'المسمى الوظيفي للمسؤول',
      implementFrom:'تاريخ البدء', implementTo:'تاريخ الانتهاء',
      measureIndicator:'مؤشر قياس نجاح الإجراءات',
      postImplOutcome:'نتيجة ما بعد التنفيذ / المتابعة',
      lessonsLearned:'الدروس المستفادة',
      disseminationPlan:'خطة مشاركة النتائج',
      followUpDate:'تاريخ مراجعة التنفيذ',
      reviewNotes:'ملاحظات المتابعة والمراجعة',
    },
    ph: {
      investigationTeam:'مثال:\nقائد — أحمد علي — مدير الجودة\nعضو — سارة محمد — ممرضة أولى',
      staffInvolved:'مثال:\nممرضة — فاطمة — 8 ساعات\nطبيب مقيم — علي — 12 ساعة',
      department:'مثال: قسم الطوارئ',
      location:'مثال: غرفة رقم 5 — الدور الثاني',
      involved:'مثال: ممرضة، طبيب مقيم',
      facilitator:'مثال: مدير الجودة',
      responsible:'مثال: مدير التمريض',
    },
    eventTypes:['حدث جسيم (Sentinel Event)','شبه حادثة (Near Miss)','حدث ضار (Adverse Event)','حادثة دون ضرر (No-Harm Event)','شكوى مريض ذات أثر'],
    harmLevels:['A — ظروف مؤهبة للخطأ','B — خطأ لم يصل للمريض','C — خطأ وصل بدون ضرر','D — خطأ يحتاج مراقبة','E — خطأ بضرر مؤقت','F — ضرر يستوجب التنويم','G — ضرر دائم','H — تدخل لإنقاذ الحياة','I — وفاة'],
    resultedIn:['وفاة','إصابة دائمة','إصابة مؤقتة','زيادة مدة الرعاية','ضرر نفسي','ضرر دون تأثير جسدي','لا ضرر'],
    genders:['ذكر','أنثى'],
    cdpOptions:['عيوب التوثيق','عيوب الاتصال والتواصل','عيوب العمليات','عيوب الإجراءات والبروتوكولات','عيوب التدريب والكفاءة','عيوب الموارد البشرية','عيوب الأدوية والجرعات','عيوب المعدات والأجهزة','عيوب البيئة المادية','أخرى'],
    rootCauseOpts:['سبب جذري رئيسي','عامل مساهم','كلاهما'],
    actionTypes:['إجراء تصحيحي فوري','إجراء وقائي طويل الأمد','تحسين العملية','تدريب وتطوير','مراجعة السياسة','تحسين البيئة / المعدات','إجراء متعدد المستويات'],
    reportTitle:'تقرير تحليل السبب الجذري (RCA)',
  },
  en: {
    dir: 'ltr' as const,
    title: 'Smart Template', badge: 'AI-Powered',
    download: 'Download', downloadReport: 'Download Full Report',
    autoSave: 'Auto-saved to your device — never sent to the server',
    savedAt: 'Saved',
    aiError: 'Could not connect to AI — please try again',
    aiHint: 'Type here, or press ✦ for an AI suggestion…',
    org: 'Q-Insight Healthcare Quality Platform',
    footerNote: 'Generated with AI assistance — Internal use only',
    choose: '— Select —',
    totalImpact: 'Total Event Impact',
    high: 'High', medium: 'Medium', low: 'Low',
    sec: {
      s1:  'Basic Event Information',
      s1b: 'Patient Information (if applicable)',
      s2:  'Investigation Team',
      s2b: 'Staff Involved in the Event',
      s3:  'Event Description & Timeline',
      s4:  'Event Impact Assessment',
      s5:  'Immediate Causes & Care Delivery Problems',
      s6:  '5-Why Root Cause Analysis',
      s7:  'Contributing Factors',
      s8:  'Corrective & Preventive Action Plan',
      s9:  'Lessons Learned & Dissemination',
      s10: 'Follow-Up & Review',
    },
    f: {
      reportNumber:'Report Number', department:'Department / Unit',
      eventDate:'Event Date', eventTime:'Event Time',
      rcaDate:'Investigation Start Date', eventType:'Type of Event',
      eventResultedIn:'Event Resulted In', harmLevel:'Harm Level (NCC MERP)',
      location:'Exact Location', involved:'Personnel Involved',
      patientName:'Patient Name', patientMR:'Patient MR Number',
      patientAge:'Patient Age', patientGender:'Patient Gender',
      facilitator:'RCA Team Leader / Facilitator',
      investigationTeam:'Investigation Team (Role — Name — Title)',
      staffInvolved:'Staff Involved (Name — Title — Hours before event)',
      eventDescription:'Detailed Event Description',
      desiredOutcome:'Desired Outcome / Investigation Goal',
      obstacles:'Obstacles & Constraints',
      problemStatement:'Formal Problem Statement',
      eventTimeline:'Chronological Timeline of Events',
      iPS:'Patient Safety Impact', iSC:'Service Continuity Impact',
      iPR:'Patient Privacy & Data Protection',
      iRG:'Regulatory & Compliance Impact',
      iFN:'Financial Impact', iRP:'Reputational Impact',
      iPD:'Productivity Impact',
      cdpType:'Care Delivery Problem (CDP) Type',
      immediateCause:'Immediate Causes of the Event',
      contributoryFactorsDesc:'Description of Contributory Factors',
      why1:'Why (1) — First Cause',
      why2:'Why (2) — Why did Cause #1 happen?',
      why3:'Why (3) — Why did Cause #2 happen?',
      why4:'Why (4) — Why did Cause #3 happen?',
      why5:'Why (5) — The TRUE Root Cause',
      isRootCause:'Is this a root cause or contributing factor?',
      humanFactors:'Human & Competency Factors',
      systemFactors:'System & Environment Factors',
      communicationFactors:'Communication & Coordination Factors',
      correctiveAction:'Proposed Corrective Actions',
      preventiveAction:'Preventive Actions to Avoid Recurrence',
      actionType:'Type of Action Taken',
      responsible:'Responsible for Implementation',
      jobTitle:'Responsible Person Job Title',
      implementFrom:'Start Date', implementTo:'End Date',
      measureIndicator:'Success Measurement Indicator',
      postImplOutcome:'Post-Implementation Outcome / Tracking',
      lessonsLearned:'Lessons Learned',
      disseminationPlan:'Findings Sharing Plan',
      followUpDate:'Implementation Review Date',
      reviewNotes:'Follow-Up & Review Notes',
    },
    ph: {
      investigationTeam:'e.g.:\nTeam Leader — John Smith — Quality Manager\nMember — Jane Doe — Senior Nurse',
      staffInvolved:'e.g.:\nNurse — Jane Doe — 8 hrs\nResident — Dr. Smith — 12 hrs',
      department:'e.g. Emergency Department',
      location:'e.g. Room 5 — Second Floor',
      involved:'e.g. Nurse, Resident Physician',
      facilitator:'e.g. Quality Manager',
      responsible:'e.g. Nursing Manager',
    },
    eventTypes:['Sentinel Event','Near Miss','Adverse Event','No-Harm Event','Patient Complaint with Impact'],
    harmLevels:['A — Circumstances capable of causing error','B — Error, did not reach patient','C — Error reached patient, no harm','D — Error, required monitoring','E — Error caused temporary harm','F — Error required hospitalization','G — Error caused permanent harm','H — Required life-saving intervention','I — Patient death'],
    resultedIn:['Death','Permanent Injury','Temporary Injury','Increased Care Duration','Psychological Harm','Non-physical Harm','No Harm'],
    genders:['Male','Female'],
    cdpOptions:['Documentation Deficiencies','Communication Deficiencies','Process Deficiencies','Protocol/Procedure Deficiencies','Training & Competency Deficiencies','Human Resource Deficiencies','Medication/Dosage Issues','Equipment & Device Deficiencies','Physical Environment Issues','Other'],
    rootCauseOpts:['Primary Root Cause','Contributing Factor','Both'],
    actionTypes:['Immediate Corrective Action','Long-term Preventive Action','Process Improvement','Training & Development','Policy Review','Environment/Equipment Improvement','Multi-level Action Plan'],
    reportTitle:'Root Cause Analysis (RCA) Report',
  },
};

/* ═══════════════ Data model ═══════════════ */
interface RCAData {
  reportNumber:string; eventDate:string; eventTime:string; rcaDate:string;
  department:string; eventType:string; eventResultedIn:string; harmLevel:string;
  location:string; involved:string;
  patientName:string; patientMR:string; patientAge:string; patientGender:string;
  facilitator:string; investigationTeam:string; staffInvolved:string;
  eventDescription:string; desiredOutcome:string; obstacles:string;
  problemStatement:string; eventTimeline:string;
  iPS:ImpactLevel; iSC:ImpactLevel; iPR:ImpactLevel; iRG:ImpactLevel;
  iFN:ImpactLevel; iRP:ImpactLevel; iPD:ImpactLevel;
  cdpType:string; immediateCause:string; contributoryFactorsDesc:string;
  why1:string; why2:string; why3:string; why4:string; why5:string;
  isRootCause:string;
  humanFactors:string; systemFactors:string; communicationFactors:string;
  correctiveAction:string; preventiveAction:string;
  actionType:string; responsible:string; jobTitle:string;
  implementFrom:string; implementTo:string;
  measureIndicator:string; postImplOutcome:string;
  lessonsLearned:string; disseminationPlan:string;
  followUpDate:string; reviewNotes:string;
}

const blank = (): RCAData => ({
  reportNumber:`RCA-${new Date().getFullYear()}-${Math.floor(1000+Math.random()*9000)}`,
  eventDate:'',eventTime:'',rcaDate:'',department:'',
  eventType:'',eventResultedIn:'',harmLevel:'',location:'',involved:'',
  patientName:'',patientMR:'',patientAge:'',patientGender:'',
  facilitator:'',investigationTeam:'',staffInvolved:'',
  eventDescription:'',desiredOutcome:'',obstacles:'',problemStatement:'',eventTimeline:'',
  iPS:'',iSC:'',iPR:'',iRG:'',iFN:'',iRP:'',iPD:'',
  cdpType:'',immediateCause:'',contributoryFactorsDesc:'',
  why1:'',why2:'',why3:'',why4:'',why5:'',isRootCause:'',
  humanFactors:'',systemFactors:'',communicationFactors:'',
  correctiveAction:'',preventiveAction:'',
  actionType:'',responsible:'',jobTitle:'',implementFrom:'',implementTo:'',
  measureIndicator:'',postImplOutcome:'',
  lessonsLearned:'',disseminationPlan:'',followUpDate:'',reviewNotes:'',
});

const impactScore = (v:ImpactLevel) => v==='high'?3:v==='medium'?2:v==='low'?1:0;
const totalScore  = (d:RCAData) =>
  impactScore(d.iPS)+impactScore(d.iSC)+impactScore(d.iPR)+
  impactScore(d.iRG)+impactScore(d.iFN)+impactScore(d.iRP)+impactScore(d.iPD);

/* ═══════════════ Style tokens ═══════════════ */
const INPUT = 'w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder:text-slate-300 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-200 text-sm';
const LBL   = 'text-xs font-bold text-slate-500 mb-1.5 block';

/* ═══════════════ AiBtn ═══════════════ */
function AiBtn({ loading, onClick }: { loading:boolean; onClick:()=>void }) {
  return (
    <button type="button" onClick={onClick} disabled={loading}
      className={cn('shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200 border',
        loading?'bg-violet-50 border-violet-200 cursor-wait'
               :'bg-violet-50 border-violet-200 text-violet-500 hover:bg-violet-100 hover:scale-110')}>
      {loading?<Loader2 size={13} className="animate-spin text-violet-500"/>:<Sparkles size={13}/>}
    </button>
  );
}

/* ═══════════════ SmartField ═══════════════ */
function SmartField({fieldKey,label,hint,value,onChange,onAI,aiLoading,rows=3,dir}:{
  fieldKey:keyof RCAData; label:string; hint:string; value:string;
  onChange:(v:string)=>void; onAI:(k:keyof RCAData)=>void;
  aiLoading:string|null; rows?:number; dir:'rtl'|'ltr';
}) {
  const loading = aiLoading===fieldKey;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className={LBL}>{label}</label>
        <AiBtn loading={loading} onClick={()=>onAI(fieldKey)}/>
      </div>
      <div className="relative">
        <textarea value={value} onChange={e=>onChange(e.target.value)} rows={rows}
          placeholder={hint} dir={dir} className={cn(INPUT,'resize-none leading-relaxed')}/>
        <AnimatePresence>
          {loading&&(
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
              className="absolute inset-0 rounded-xl bg-violet-50/90 border border-violet-200 flex items-center justify-center">
              <div className="flex items-center gap-2 text-violet-600 text-xs font-bold">
                <Brain size={14} className="animate-pulse"/>
                <span>{dir==='rtl'?'يحلل ويقترح…':'Analyzing…'}</span>
                {[0,1,2].map(i=>(
                  <motion.span key={i} className="w-1.5 h-1.5 rounded-full bg-violet-500 inline-block"
                    animate={{y:[0,-5,0]}} transition={{duration:0.6,delay:i*0.15,repeat:Infinity}}/>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ═══════════════ Section ═══════════════ */
function Section({title,icon:Icon,color,children,defaultOpen=true}:{
  title:string; icon:React.ElementType; color:string; children:React.ReactNode; defaultOpen?:boolean;
}) {
  const [open,setOpen]=useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <button type="button" onClick={()=>setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3.5 bg-slate-50 hover:bg-slate-100 transition-colors text-left">
        <div className="flex items-center gap-3">
          <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center',color)}>
            <Icon size={15} strokeWidth={2}/>
          </div>
          <span className="font-black text-slate-700 text-sm">{title}</span>
        </div>
        {open?<ChevronUp size={15} className="text-slate-400"/>:<ChevronDown size={15} className="text-slate-400"/>}
      </button>
      <AnimatePresence initial={false}>
        {open&&(
          <motion.div initial={{height:0}} animate={{height:'auto'}} exit={{height:0}}
            transition={{duration:0.25}} className="overflow-hidden">
            <div className="px-5 pb-5 pt-4 space-y-4 bg-white">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════ ImpactRow ═══════════════ */
function ImpactRow({label,value,onChange,t}:{
  label:string; value:ImpactLevel; onChange:(v:ImpactLevel)=>void; t:typeof T['ar'];
}) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-slate-100 last:border-0 gap-3">
      <span className="text-sm text-slate-600 font-medium flex-1 min-w-0">{label}</span>
      <div className="flex gap-1.5 shrink-0">
        {([['high',t.high,'bg-red-500 text-white border-red-500','bg-red-50 border-red-200 text-red-600'],
           ['medium',t.medium,'bg-amber-500 text-white border-amber-500','bg-amber-50 border-amber-200 text-amber-600'],
           ['low',t.low,'bg-emerald-500 text-white border-emerald-500','bg-emerald-50 border-emerald-200 text-emerald-600'],
          ] as [ImpactLevel,string,string,string][]).map(([v,lbl,activeCls,inactiveCls])=>(
          <button type="button" key={v}
            onClick={()=>onChange(value===v?'':v)}
            className={cn('px-2.5 py-1 rounded-lg text-xs font-black border transition-all duration-150',
              value===v?activeCls:inactiveCls)}>
            {lbl}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════ ImpactGauge ═══════════════ */
function ImpactGauge({score,label}:{score:number; label:string}) {
  const pct=Math.min(score/21,1);
  const color=score>=14?'#ef4444':score>=7?'#f59e0b':'#22c55e';
  const C=2*Math.PI*36;
  return (
    <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-slate-200">
      <svg width="100" height="78" viewBox="0 0 100 80">
        <path d="M14,70 A36,36 0 1,1 86,70" fill="none" stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round"/>
        <motion.path d="M14,70 A36,36 0 1,1 86,70" fill="none" stroke={color} strokeWidth="8"
          strokeLinecap="round"
          initial={{strokeDasharray:`0 ${C}`}}
          animate={{strokeDasharray:`${pct*C*0.75} ${C}`}}
          transition={{duration:0.9,ease:'easeOut'}}/>
        <text x="50" y="62" textAnchor="middle" fontSize="22" fontWeight="900" fill={color}>{score}</text>
        <text x="50" y="74" textAnchor="middle" fontSize="7" fill="#94a3b8">/ 21</text>
      </svg>
      <span className="text-xs font-bold text-slate-500 text-center mt-1">{label}</span>
    </div>
  );
}

/* ═══════════════ HTML export ═══════════════ */
function buildHTML(data:RCAData, t:typeof T['ar']):string {
  const isAr=t.dir==='rtl';
  const f=t.f;
  const row=(lbl:string,val:string)=>val
    ?`<tr><td style="font-weight:700;padding:8px 12px;background:#f8fafc;border:1px solid #e2e8f0;width:35%;color:#475569;white-space:nowrap">${lbl}</td><td style="padding:8px 12px;border:1px solid #e2e8f0;color:#1e293b;white-space:pre-wrap">${val}</td></tr>`:'';
  const sec=(title:string)=>
    `<h2 style="color:#4f46e5;font-size:14px;font-weight:800;margin:24px 0 10px;padding-${isAr?'right':'left'}:12px;border-${isAr?'right':'left'}:3px solid #4f46e5">${title}</h2>`;
  const impRow=(lbl:string,val:ImpactLevel)=>{
    if(!val)return'';
    const c=val==='high'?'#ef4444':val==='medium'?'#f59e0b':'#22c55e';
    const l=val==='high'?t.high:val==='medium'?t.medium:t.low;
    return`<tr><td style="font-weight:700;padding:8px 12px;background:#f8fafc;border:1px solid #e2e8f0;width:60%;color:#475569">${lbl}</td><td style="padding:8px 12px;border:1px solid #e2e8f0"><span style="background:${c};color:#fff;padding:2px 10px;border-radius:20px;font-size:11px;font-weight:800">${l}</span></td></tr>`;
  };
  const score=totalScore(data);
  const sc=score>=14?'#ef4444':score>=7?'#f59e0b':'#22c55e';
  const whyBlocks=[1,2,3,4,5].map(n=>{
    const v=data[`why${n}` as keyof RCAData];
    const l=f[`why${n}` as keyof typeof f];
    return v?`<div style="background:#f0f4ff;border:1px solid #c7d2fe;border-radius:8px;padding:14px;margin-bottom:10px"><div style="color:#4f46e5;font-weight:800;font-size:12px;margin-bottom:4px">${l}</div><div style="white-space:pre-wrap">${v}</div></div>`:'';
  }).join('');

  return`<!DOCTYPE html><html dir="${t.dir}" lang="${isAr?'ar':'en'}"><head><meta charset="UTF-8">
<title>${t.reportTitle} — ${data.reportNumber}</title>
<style>
body{font-family:Arial,sans-serif;direction:${t.dir};max-width:960px;margin:0 auto;padding:40px;color:#1e293b;background:#fff}
.hdr{background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;padding:24px 32px;border-radius:12px;margin-bottom:28px}
h1{color:#fff;font-size:22px;margin:0 0 8px}.org{font-size:11px;opacity:.75;margin-bottom:6px}
.badge{display:inline-block;background:rgba(255,255,255,.2);padding:4px 12px;border-radius:20px;font-size:11px;margin:4px 4px 0 0}
table{width:100%;border-collapse:collapse;margin-bottom:16px;font-size:13px}
.score{display:inline-block;background:${sc};color:#fff;padding:8px 24px;border-radius:12px;font-size:22px;font-weight:900;margin-top:8px}
.footer{margin-top:40px;padding-top:16px;border-top:1px solid #e2e8f0;color:#94a3b8;font-size:11px;text-align:center}
@media print{.hdr{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<div class="hdr">
<div class="org">${t.org}</div><h1>${t.reportTitle}</h1>
<span class="badge">${data.reportNumber}</span>
<span class="badge">${data.eventDate||'—'}</span>
<span class="badge">${data.eventType||'—'}</span>
${data.eventResultedIn?`<span class="badge">${data.eventResultedIn}</span>`:''}
</div>
${sec('📋 '+t.sec.s1)}<table>${row(f.reportNumber,data.reportNumber)}${row(f.eventDate,data.eventDate)}${row(f.eventTime,data.eventTime)}${row(f.rcaDate,data.rcaDate)}${row(f.department,data.department)}${row(f.location,data.location)}${row(f.eventType,data.eventType)}${row(f.eventResultedIn,data.eventResultedIn)}${row(f.harmLevel,data.harmLevel)}${row(f.involved,data.involved)}</table>
${data.patientName||data.patientMR?`${sec('🧑‍⚕️ '+t.sec.s1b)}<table>${row(f.patientName,data.patientName)}${row(f.patientMR,data.patientMR)}${row(f.patientAge,data.patientAge)}${row(f.patientGender,data.patientGender)}</table>`:''}
${sec('👥 '+t.sec.s2)}<table>${row(f.facilitator,data.facilitator)}${row(f.investigationTeam,data.investigationTeam)}</table>
${data.staffInvolved?`${sec('🏥 '+t.sec.s2b)}<table>${row(f.staffInvolved,data.staffInvolved)}</table>`:''}
${sec('📝 '+t.sec.s3)}<table>${row(f.eventDescription,data.eventDescription)}${row(f.desiredOutcome,data.desiredOutcome)}${row(f.obstacles,data.obstacles)}${row(f.problemStatement,data.problemStatement)}${row(f.eventTimeline,data.eventTimeline)}</table>
${sec('📊 '+t.sec.s4)}<table>${impRow(f.iPS,data.iPS)}${impRow(f.iSC,data.iSC)}${impRow(f.iPR,data.iPR)}${impRow(f.iRG,data.iRG)}${impRow(f.iFN,data.iFN)}${impRow(f.iRP,data.iRP)}${impRow(f.iPD,data.iPD)}</table><div class="score">${t.totalImpact}: ${score} / 21</div>
${sec('⚠️ '+t.sec.s5)}<table>${row(f.cdpType,data.cdpType)}${row(f.immediateCause,data.immediateCause)}${row(f.contributoryFactorsDesc,data.contributoryFactorsDesc)}</table>
${sec('🔍 '+t.sec.s6)}${whyBlocks}${data.isRootCause?`<table>${row(f.isRootCause,data.isRootCause)}</table>`:''}
${sec('🔄 '+t.sec.s7)}<table>${row(f.humanFactors,data.humanFactors)}${row(f.systemFactors,data.systemFactors)}${row(f.communicationFactors,data.communicationFactors)}</table>
${sec('✅ '+t.sec.s8)}<table>${row(f.actionType,data.actionType)}${row(f.correctiveAction,data.correctiveAction)}${row(f.preventiveAction,data.preventiveAction)}${row(f.responsible,data.responsible)}${row(f.jobTitle,data.jobTitle)}${row(f.implementFrom,data.implementFrom)}${row(f.implementTo,data.implementTo)}${row(f.measureIndicator,data.measureIndicator)}${row(f.postImplOutcome,data.postImplOutcome)}</table>
${sec('💡 '+t.sec.s9)}<table>${row(f.lessonsLearned,data.lessonsLearned)}${row(f.disseminationPlan,data.disseminationPlan)}</table>
${sec('🔁 '+t.sec.s10)}<table>${row(f.followUpDate,data.followUpDate)}${row(f.reviewNotes,data.reviewNotes)}</table>
<div class="footer">${t.footerNote} — ${new Date().toLocaleDateString(isAr?'ar-SA':'en-US')}</div>
</body></html>`;
}

/* ═══════════════ Main Component ═══════════════ */
export default function SmartTemplateModal({ template, onClose }: Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `smart_tpl_${template.id}`;

  const [data, setData] = useState<RCAData>(() => {
    try { const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }
    catch { return blank(); }
  });
  const [aiLoading, setAiLoading] = useState<string|null>(null);
  const [savedAt, setSavedAt]     = useState<Date|null>(null);
  const [aiError, setAiError]     = useState('');

  const set = (key:keyof RCAData) => (val:string) => setData(p=>({...p,[key]:val}));
  const setImpact = (key:keyof RCAData) => (val:ImpactLevel) => setData(p=>({...p,[key]:val}));

  const save = useCallback((d:RCAData) => {
    localStorage.setItem(LS_KEY,JSON.stringify(d));
    setSavedAt(new Date());
  }, [LS_KEY]);

  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const askAI = async (fieldKey:keyof RCAData) => {
    setAiLoading(fieldKey); setAiError('');
    try {
      const res = await fetch('/api/smart-template', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          templateType:lang==='ar'?'تحليل السبب الجذري RCA':'Root Cause Analysis RCA',
          fieldKey, fieldLabel:t.f[fieldKey as keyof typeof t.f]||fieldKey,
          formData:data, language:lang,
        }),
      });
      const json = await res.json();
      if(!res.ok) throw new Error(json.error);
      setData(p=>({...p,[fieldKey]:json.suggestion}));
    } catch { setAiError(t.aiError); }
    setAiLoading(null);
  };

  const download = () => {
    save(data);
    const blob=new Blob([buildHTML(data,t)],{type:'text/html;charset=utf-8'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download=`RCA-${data.reportNumber}.html`; a.click();
    URL.revokeObjectURL(a.href);
  };

  const f=t.f; const ph=t.ph; const score=totalScore(data);

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
      onClick={e=>{if(e.target===e.currentTarget)onClose();}}>

      <motion.div
        initial={{opacity:0,scale:0.95,y:16}} animate={{opacity:1,scale:1,y:0}}
        exit={{opacity:0,scale:0.95,y:16}} transition={{type:'spring',damping:28,stiffness:320}}
        dir={t.dir}
        className="w-full max-w-3xl max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl shadow-slate-900/20 border border-slate-200 overflow-hidden">

        {/* ── Header ── */}
        <div className="flex-none px-6 py-4 bg-gradient-to-l from-indigo-600 to-violet-600 relative overflow-hidden">
          <motion.div className="absolute inset-0 opacity-20"
            style={{background:'radial-gradient(ellipse at 80% 50%,rgba(255,255,255,0.3),transparent 70%)'}}/>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
                  <Brain size={20} className="text-white"/>
                </div>
                <motion.div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-white flex items-center justify-center"
                  animate={{scale:[1,1.2,1]}} transition={{duration:2,repeat:Infinity}}>
                  <Zap size={8} className="text-white"/>
                </motion.div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-black text-white text-base">{t.title}</h2>
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-white/90 text-[10px] font-black border border-white/20">{t.badge}</span>
                </div>
                <p className="text-white/70 text-xs mt-0.5">{template.nameAr}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex rounded-xl overflow-hidden border border-white/30 text-xs font-black">
                {(['ar','en'] as Lang[]).map(l=>(
                  <button type="button" key={l} onClick={()=>setLang(l)}
                    className={cn('px-3 py-1.5 flex items-center gap-1 transition-colors',
                      lang===l?'bg-white text-indigo-600':'text-white/70 hover:text-white hover:bg-white/10')}>
                    <Languages size={11}/>{l==='ar'?'ع':'EN'}
                  </button>
                ))}
              </div>
              {savedAt&&(
                <div className="flex items-center gap-1 text-white/70 text-xs">
                  <CheckCircle2 size={11} className="text-emerald-300"/>
                  <span>{t.savedAt} {savedAt.toLocaleTimeString(lang==='ar'?'ar-SA':'en-US',{hour:'2-digit',minute:'2-digit'})}</span>
                </div>
              )}
              <button type="button" onClick={download}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-indigo-600 text-xs font-black hover:bg-indigo-50 transition-colors shadow-sm">
                <Download size={13}/>{t.download}
              </button>
              <button type="button" onClick={onClose}
                className="w-8 h-8 rounded-xl bg-white/20 border border-white/30 text-white hover:bg-white/30 flex items-center justify-center transition-colors">
                <X size={16}/>
              </button>
            </div>
          </div>
          <div className="mt-3 h-px bg-white/20 relative overflow-hidden">
            <motion.div className="absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/60 to-transparent"
              animate={{x:['-100%','500%']}} transition={{duration:3,repeat:Infinity,ease:'linear'}}/>
          </div>
        </div>

        {/* ── Error ── */}
        {aiError&&(
          <div className="flex-none mx-5 mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold flex items-center gap-2">
            <AlertTriangle size={13}/>{aiError}
            <button type="button" onClick={()=>setAiError('')} className="mr-auto text-red-400 hover:text-red-600"><X size={12}/></button>
          </div>
        )}

        {/* ── Form ── */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-slate-50">

          {/* S1 — Basic info */}
          <Section title={t.sec.s1} icon={FileText} color="bg-blue-100 text-blue-600" defaultOpen>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LBL}>{f.reportNumber}</label>
                <input value={data.reportNumber} readOnly className={cn(INPUT,'bg-slate-50 text-slate-400 cursor-not-allowed')}/>
              </div>
              <div>
                <label className={LBL}>{f.department}</label>
                <input value={data.department} onChange={e=>set('department')(e.target.value)} placeholder={ph.department} className={INPUT}/>
              </div>
              <div>
                <label className={LBL}>{f.eventDate}</label>
                <input type="date" value={data.eventDate} onChange={e=>set('eventDate')(e.target.value)} className={INPUT}/>
              </div>
              <div>
                <label className={LBL}>{f.eventTime}</label>
                <input type="time" value={data.eventTime} onChange={e=>set('eventTime')(e.target.value)} className={INPUT}/>
              </div>
              <div>
                <label className={LBL}>{f.rcaDate}</label>
                <input type="date" value={data.rcaDate} onChange={e=>set('rcaDate')(e.target.value)} className={INPUT}/>
              </div>
              <div>
                <label className={LBL}>{f.location}</label>
                <input value={data.location} onChange={e=>set('location')(e.target.value)} placeholder={ph.location} className={INPUT}/>
              </div>
              <div>
                <label className={LBL}>{f.eventType}</label>
                <select value={data.eventType} onChange={e=>set('eventType')(e.target.value)} className={INPUT}>
                  <option value="">{t.choose}</option>
                  {t.eventTypes.map(v=><option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className={LBL}>{f.eventResultedIn}</label>
                <select value={data.eventResultedIn} onChange={e=>set('eventResultedIn')(e.target.value)} className={INPUT}>
                  <option value="">{t.choose}</option>
                  {t.resultedIn.map(v=><option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className={LBL}>{f.harmLevel}</label>
                <select value={data.harmLevel} onChange={e=>set('harmLevel')(e.target.value)} className={INPUT}>
                  <option value="">{t.choose}</option>
                  {t.harmLevels.map(v=><option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className={LBL}>{f.involved}</label>
                <input value={data.involved} onChange={e=>set('involved')(e.target.value)} placeholder={ph.involved} className={INPUT}/>
              </div>
            </div>
          </Section>

          {/* S1b — Patient info */}
          <Section title={t.sec.s1b} icon={UserCheck} color="bg-pink-100 text-pink-600" defaultOpen={false}>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LBL}>{f.patientName}</label>
                <input value={data.patientName} onChange={e=>set('patientName')(e.target.value)} className={INPUT}/>
              </div>
              <div>
                <label className={LBL}>{f.patientMR}</label>
                <input value={data.patientMR} onChange={e=>set('patientMR')(e.target.value)} className={INPUT}/>
              </div>
              <div>
                <label className={LBL}>{f.patientAge}</label>
                <input value={data.patientAge} onChange={e=>set('patientAge')(e.target.value)} className={INPUT}/>
              </div>
              <div>
                <label className={LBL}>{f.patientGender}</label>
                <select value={data.patientGender} onChange={e=>set('patientGender')(e.target.value)} className={INPUT}>
                  <option value="">{t.choose}</option>
                  {t.genders.map(v=><option key={v}>{v}</option>)}
                </select>
              </div>
            </div>
          </Section>

          {/* S2 — Investigation team */}
          <Section title={t.sec.s2} icon={Users} color="bg-cyan-100 text-cyan-600" defaultOpen>
            <div>
              <label className={LBL}>{f.facilitator}</label>
              <input value={data.facilitator} onChange={e=>set('facilitator')(e.target.value)} placeholder={ph.facilitator} className={INPUT}/>
            </div>
            <SmartField fieldKey="investigationTeam" label={f.investigationTeam} hint={ph.investigationTeam}
              value={data.investigationTeam} onChange={set('investigationTeam')} onAI={askAI} aiLoading={aiLoading} rows={4} dir={t.dir}/>
          </Section>

          {/* S2b — Staff involved */}
          <Section title={t.sec.s2b} icon={ClipboardList} color="bg-teal-100 text-teal-600" defaultOpen={false}>
            <SmartField fieldKey="staffInvolved" label={f.staffInvolved} hint={ph.staffInvolved}
              value={data.staffInvolved} onChange={set('staffInvolved')} onAI={askAI} aiLoading={aiLoading} rows={4} dir={t.dir}/>
          </Section>

          {/* S3 — Event description & timeline */}
          <Section title={t.sec.s3} icon={BookOpen} color="bg-indigo-100 text-indigo-600" defaultOpen>
            <SmartField fieldKey="eventDescription" label={f.eventDescription} hint={t.aiHint}
              value={data.eventDescription} onChange={set('eventDescription')} onAI={askAI} aiLoading={aiLoading} rows={4} dir={t.dir}/>
            <SmartField fieldKey="problemStatement" label={f.problemStatement} hint={t.aiHint}
              value={data.problemStatement} onChange={set('problemStatement')} onAI={askAI} aiLoading={aiLoading} rows={3} dir={t.dir}/>
            <div className="grid grid-cols-2 gap-3">
              <SmartField fieldKey="desiredOutcome" label={f.desiredOutcome} hint={t.aiHint}
                value={data.desiredOutcome} onChange={set('desiredOutcome')} onAI={askAI} aiLoading={aiLoading} rows={2} dir={t.dir}/>
              <SmartField fieldKey="obstacles" label={f.obstacles} hint={t.aiHint}
                value={data.obstacles} onChange={set('obstacles')} onAI={askAI} aiLoading={aiLoading} rows={2} dir={t.dir}/>
            </div>
            <SmartField fieldKey="eventTimeline" label={f.eventTimeline} hint={t.aiHint}
              value={data.eventTimeline} onChange={set('eventTimeline')} onAI={askAI} aiLoading={aiLoading} rows={5} dir={t.dir}/>
          </Section>

          {/* S4 — Impact assessment */}
          <Section title={t.sec.s4} icon={BarChart3} color="bg-rose-100 text-rose-600" defaultOpen>
            <div className="flex gap-4">
              <div className="flex-1 space-y-0 divide-y divide-slate-100">
                <ImpactRow label={f.iPS} value={data.iPS} onChange={setImpact('iPS')} t={t}/>
                <ImpactRow label={f.iSC} value={data.iSC} onChange={setImpact('iSC')} t={t}/>
                <ImpactRow label={f.iPR} value={data.iPR} onChange={setImpact('iPR')} t={t}/>
                <ImpactRow label={f.iRG} value={data.iRG} onChange={setImpact('iRG')} t={t}/>
                <ImpactRow label={f.iFN} value={data.iFN} onChange={setImpact('iFN')} t={t}/>
                <ImpactRow label={f.iRP} value={data.iRP} onChange={setImpact('iRP')} t={t}/>
                <ImpactRow label={f.iPD} value={data.iPD} onChange={setImpact('iPD')} t={t}/>
              </div>
              <ImpactGauge score={score} label={t.totalImpact}/>
            </div>
          </Section>

          {/* S5 — CDP & immediate causes */}
          <Section title={t.sec.s5} icon={AlertTriangle} color="bg-orange-100 text-orange-600" defaultOpen>
            <div>
              <label className={LBL}>{f.cdpType}</label>
              <select value={data.cdpType} onChange={e=>set('cdpType')(e.target.value)} className={INPUT}>
                <option value="">{t.choose}</option>
                {t.cdpOptions.map(v=><option key={v}>{v}</option>)}
              </select>
            </div>
            <SmartField fieldKey="immediateCause" label={f.immediateCause} hint={t.aiHint}
              value={data.immediateCause} onChange={set('immediateCause')} onAI={askAI} aiLoading={aiLoading} rows={3} dir={t.dir}/>
            <SmartField fieldKey="contributoryFactorsDesc" label={f.contributoryFactorsDesc} hint={t.aiHint}
              value={data.contributoryFactorsDesc} onChange={set('contributoryFactorsDesc')} onAI={askAI} aiLoading={aiLoading} rows={3} dir={t.dir}/>
          </Section>

          {/* S6 — 5 Whys */}
          <Section title={t.sec.s6} icon={Target} color="bg-violet-100 text-violet-600" defaultOpen>
            <div className="space-y-3">
              {([1,2,3,4,5] as const).map(n=>{
                const key=`why${n}` as keyof RCAData;
                const borders=['bg-blue-50 border-blue-200','bg-indigo-50 border-indigo-200','bg-violet-50 border-violet-200','bg-purple-50 border-purple-200','bg-rose-50 border-rose-300'];
                return(
                  <div key={n} className={cn('rounded-xl border p-3',borders[n-1])}>
                    <SmartField fieldKey={key} label={f[key as keyof typeof f]||''} hint={t.aiHint}
                      value={data[key]} onChange={set(key)} onAI={askAI} aiLoading={aiLoading} rows={2} dir={t.dir}/>
                  </div>
                );
              })}
            </div>
            <div className="mt-2">
              <label className={LBL}>{f.isRootCause}</label>
              <select value={data.isRootCause} onChange={e=>set('isRootCause')(e.target.value)} className={INPUT}>
                <option value="">{t.choose}</option>
                {t.rootCauseOpts.map(v=><option key={v}>{v}</option>)}
              </select>
            </div>
          </Section>

          {/* S7 — Contributing factors */}
          <Section title={t.sec.s7} icon={TrendingUp} color="bg-emerald-100 text-emerald-600" defaultOpen={false}>
            <SmartField fieldKey="humanFactors" label={f.humanFactors} hint={t.aiHint}
              value={data.humanFactors} onChange={set('humanFactors')} onAI={askAI} aiLoading={aiLoading} rows={3} dir={t.dir}/>
            <SmartField fieldKey="systemFactors" label={f.systemFactors} hint={t.aiHint}
              value={data.systemFactors} onChange={set('systemFactors')} onAI={askAI} aiLoading={aiLoading} rows={3} dir={t.dir}/>
            <SmartField fieldKey="communicationFactors" label={f.communicationFactors} hint={t.aiHint}
              value={data.communicationFactors} onChange={set('communicationFactors')} onAI={askAI} aiLoading={aiLoading} rows={2} dir={t.dir}/>
          </Section>

          {/* S8 — Action plan */}
          <Section title={t.sec.s8} icon={Shield} color="bg-sky-100 text-sky-600" defaultOpen>
            <div>
              <label className={LBL}>{f.actionType}</label>
              <select value={data.actionType} onChange={e=>set('actionType')(e.target.value)} className={INPUT}>
                <option value="">{t.choose}</option>
                {t.actionTypes.map(v=><option key={v}>{v}</option>)}
              </select>
            </div>
            <SmartField fieldKey="correctiveAction" label={f.correctiveAction} hint={t.aiHint}
              value={data.correctiveAction} onChange={set('correctiveAction')} onAI={askAI} aiLoading={aiLoading} rows={3} dir={t.dir}/>
            <SmartField fieldKey="preventiveAction" label={f.preventiveAction} hint={t.aiHint}
              value={data.preventiveAction} onChange={set('preventiveAction')} onAI={askAI} aiLoading={aiLoading} rows={3} dir={t.dir}/>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LBL}>{f.responsible}</label>
                <input value={data.responsible} onChange={e=>set('responsible')(e.target.value)} placeholder={ph.responsible} className={INPUT}/>
              </div>
              <div>
                <label className={LBL}>{f.jobTitle}</label>
                <input value={data.jobTitle} onChange={e=>set('jobTitle')(e.target.value)} className={INPUT}/>
              </div>
              <div>
                <label className={LBL}>{f.implementFrom}</label>
                <input type="date" value={data.implementFrom} onChange={e=>set('implementFrom')(e.target.value)} className={INPUT}/>
              </div>
              <div>
                <label className={LBL}>{f.implementTo}</label>
                <input type="date" value={data.implementTo} onChange={e=>set('implementTo')(e.target.value)} className={INPUT}/>
              </div>
            </div>
            <SmartField fieldKey="measureIndicator" label={f.measureIndicator} hint={t.aiHint}
              value={data.measureIndicator} onChange={set('measureIndicator')} onAI={askAI} aiLoading={aiLoading} rows={2} dir={t.dir}/>
            <SmartField fieldKey="postImplOutcome" label={f.postImplOutcome} hint={t.aiHint}
              value={data.postImplOutcome} onChange={set('postImplOutcome')} onAI={askAI} aiLoading={aiLoading} rows={2} dir={t.dir}/>
          </Section>

          {/* S9 — Lessons learned */}
          <Section title={t.sec.s9} icon={BookOpen} color="bg-amber-100 text-amber-600" defaultOpen={false}>
            <SmartField fieldKey="lessonsLearned" label={f.lessonsLearned} hint={t.aiHint}
              value={data.lessonsLearned} onChange={set('lessonsLearned')} onAI={askAI} aiLoading={aiLoading} rows={3} dir={t.dir}/>
            <SmartField fieldKey="disseminationPlan" label={f.disseminationPlan} hint={t.aiHint}
              value={data.disseminationPlan} onChange={set('disseminationPlan')} onAI={askAI} aiLoading={aiLoading} rows={2} dir={t.dir}/>
          </Section>

          {/* S10 — Follow-up */}
          <Section title={t.sec.s10} icon={Bell} color="bg-purple-100 text-purple-600" defaultOpen={false}>
            <div>
              <label className={LBL}>{f.followUpDate}</label>
              <input type="date" value={data.followUpDate} onChange={e=>set('followUpDate')(e.target.value)} className={INPUT}/>
            </div>
            <SmartField fieldKey="reviewNotes" label={f.reviewNotes} hint={t.aiHint}
              value={data.reviewNotes} onChange={set('reviewNotes')} onAI={askAI} aiLoading={aiLoading} rows={3} dir={t.dir}/>
          </Section>

        </div>

        {/* ── Footer ── */}
        <div className="flex-none px-5 py-3.5 border-t border-slate-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-xs">
            <Save size={12}/><span>{t.autoSave}</span>
          </div>
          <button type="button" onClick={download}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black text-sm hover:from-indigo-500 hover:to-violet-500 transition-all shadow-md shadow-indigo-200">
            <Download size={15}/>{t.downloadReport}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
