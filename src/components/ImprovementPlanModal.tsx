'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2 } from 'lucide-react';

type Lang = 'ar' | 'en';
type Status = 'not_started' | 'in_progress' | 'completed' | 'delayed';
interface Action { id: string; action: string; responsible: string; startDate: string; deadline: string; status: Status; progress: number; notes: string; }
interface PlanData { planName: string; objective: string; period: string; owner: string; actions: Action[]; overallNotes: string; }
export interface ImprovementPlanTarget { id: string; nameAr: string; category: string; }
interface Props { template: ImprovementPlanTarget; onClose: () => void; }

const STATUS_CFG: Record<Status,{ar:string,en:string,color:string,bg:string}> = {
  not_started:{ ar:'لم يبدأ',   en:'Not Started', color:'#94a3b8', bg:'#f8fafc' },
  in_progress:{ ar:'جارٍ',      en:'In Progress', color:'#3b82f6', bg:'#eff6ff' },
  completed:  { ar:'مكتمل',     en:'Completed',   color:'#22c55e', bg:'#f0fdf4' },
  delayed:    { ar:'متأخر',     en:'Delayed',     color:'#ef4444', bg:'#fef2f2' },
};

const T = {
  ar:{ dir:'rtl' as const, title:'نموذج متابعة خطط التحسين الذكي', badge:'مدعوم بالذكاء الاصطناعي',
       planLabel:'اسم خطة التحسين', planPh:'مثال: خطة تحسين تجربة المريض…',
       objLabel:'الهدف العام', objPh:'وصف الهدف الرئيسي من الخطة…',
       periodLabel:'الفترة الزمنية', ownerLabel:'مسؤول الخطة',
       actionLabel:'الإجراء', respLabel:'المسؤول', startLabel:'تاريخ البدء', deadLabel:'الموعد النهائي', statusLabel:'الحالة', progLabel:'الإنجاز %', notesLabel:'ملاحظات',
       addAction:'+ إضافة إجراء', aiSuggest:'اقتراح ذكي', analyzing:'يحلل…',
       download:'تحميل التقرير', autoSave:'يُحفظ تلقائياً', aiError:'تعذّر الاتصال بالذكاء الاصطناعي',
       overallLabel:'ملاحظات وتوصيات عامة', overallPh:'أضف ملاحظات وتوصيات لمتابعة الخطة…',
       org:'Q-Insight للجودة الصحية', reportTitle:'تقرير متابعة خطة التحسين' },
  en:{ dir:'ltr' as const, title:'Smart Improvement Plan Tracker', badge:'AI-Powered',
       planLabel:'Improvement Plan Name', planPh:'e.g. Patient experience improvement plan…',
       objLabel:'Overall Objective', objPh:'Describe the main goal of this plan…',
       periodLabel:'Time Period', ownerLabel:'Plan Owner',
       actionLabel:'Action', respLabel:'Responsible', startLabel:'Start Date', deadLabel:'Deadline', statusLabel:'Status', progLabel:'Progress %', notesLabel:'Notes',
       addAction:'+ Add Action', aiSuggest:'AI Suggest', analyzing:'Analyzing…',
       download:'Download Report', autoSave:'Auto-saved', aiError:'Could not connect to AI — try again',
       overallLabel:'General Notes & Recommendations', overallPh:'Add notes and recommendations for plan follow-up…',
       org:'Q-Insight Healthcare Quality', reportTitle:'Improvement Plan Follow-up Report' },
};

const newAction = (): Action => ({ id:Date.now().toString(), action:'', responsible:'', startDate:'', deadline:'', status:'not_started', progress:0, notes:'' });
const blank = (): PlanData => ({ planName:'', objective:'', period:'', owner:'', overallNotes:'', actions:[newAction()] });

function ProgressBar({ value, color }:{ value:number; color:string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{width:`${value}%`, background:color}}/>
      </div>
      <span className="text-xs font-black w-8 text-right" style={{color}}>{value}%</span>
    </div>
  );
}

export default function ImprovementPlanModal({ template, onClose }:Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `impplan_${template.id}`;
  const [data, setData] = useState<PlanData>(()=>{ try{ const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }catch{ return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiActionId, setAiActionId] = useState<string|null>(null);
  const [aiError,    setAiError]    = useState('');
  const [savedAt,    setSavedAt]    = useState<Date|null>(null);

  const save = useCallback((d:PlanData)=>{ localStorage.setItem(LS_KEY,JSON.stringify(d)); setSavedAt(new Date()); },[LS_KEY]);
  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const updAction=(id:string,field:keyof Action,val:string|number)=>
    setData(p=>({...p,actions:p.actions.map(a=>a.id===id?{...a,[field]:val}:a)}));
  const addAction=()=>setData(p=>({...p,actions:[...p.actions,newAction()]}));
  const delAction=(id:string)=>setData(p=>({...p,actions:p.actions.filter(a=>a.id!==id)}));

  // Summary stats
  const total=data.actions.length;
  const completed=data.actions.filter(a=>a.status==='completed').length;
  const delayed=data.actions.filter(a=>a.status==='delayed').length;
  const avgProg=total>0?Math.round(data.actions.reduce((s,a)=>s+a.progress,0)/total):0;

  const askAI=async(action:Action)=>{
    setAiLoading(true); setAiError(''); setAiActionId(action.id);
    const instr=lang==='ar'
      ?`لخطة التحسين "${data.planName||'خطة التحسين'}" الهدف: "${data.objective||''}"\nالإجراء الحالي: "${action.action||'إجراء جديد'}"\nاقترح: 1- وصف الإجراء بشكل محدد وقابل للقياس في منشأة صحية، 2- الإجراءات الأولى التي يجب اتخاذها فوراً. سطر لكل منها بدون مقدمة.`
      :`For improvement plan "${data.planName||'Improvement Plan'}" Objective: "${data.objective||''}"\nCurrent action: "${action.action||'new action'}"\nSuggest: 1- Specific measurable action description in healthcare, 2- First immediate steps to take. One line each, no preamble.`;
    try{
      const res=await fetch('/api/smart-template',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({templateType:`Improvement Plan — ${data.planName}`,fieldKey:'action',fieldLabel:action.action||'Action',language:lang,formData:{planName:data.planName,objective:data.objective},instruction:instr})});
      const json=await res.json(); if(!res.ok)throw new Error();
      const lines=(json.suggestion||'').split('\n').filter((l:string)=>l.trim()).map((l:string)=>l.replace(/^[12][.:\-]\s*/,'').trim());
      if(lines[0]) updAction(action.id,'action',lines[0]);
      if(lines[1]) updAction(action.id,'notes',lines[1]);
    }catch{setAiError(t.aiError);}
    setAiLoading(false); setAiActionId(null);
  };

  const download=()=>{
    save(data);
    const rows=data.actions.map((a,i)=>{
      const sc=STATUS_CFG[a.status];
      const progColor=a.progress>=80?'#22c55e':a.progress>=40?'#f59e0b':'#ef4444';
      return `<tr><td style="padding:7px 9px;border:1px solid #e2e8f0;text-align:center;font-weight:800">${i+1}</td>
<td style="padding:7px 9px;border:1px solid #e2e8f0">${a.action}</td>
<td style="padding:7px 9px;border:1px solid #e2e8f0;text-align:center">${a.responsible}</td>
<td style="padding:7px 9px;border:1px solid #e2e8f0;text-align:center">${a.startDate||'—'}</td>
<td style="padding:7px 9px;border:1px solid #e2e8f0;text-align:center">${a.deadline||'—'}</td>
<td style="padding:7px 9px;border:1px solid #e2e8f0;text-align:center"><span style="padding:2px 8px;border-radius:20px;font-weight:800;font-size:10px;background:${sc.bg};color:${sc.color}">${lang==='ar'?sc.ar:sc.en}</span></td>
<td style="padding:7px 9px;border:1px solid #e2e8f0;text-align:center">
<div style="background:#e2e8f0;border-radius:4px;height:8px;overflow:hidden"><div style="width:${a.progress}%;height:8px;background:${progColor};border-radius:4px"></div></div>
<div style="font-size:9px;font-weight:800;color:${progColor};margin-top:2px">${a.progress}%</div></td>
<td style="padding:7px 9px;border:1px solid #e2e8f0;font-size:10px;color:#64748b">${a.notes||'—'}</td></tr>`;
    }).join('');
    const html=`<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4 landscape;margin:11mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:14px;color:#1e293b;font-size:11px}
.hdr{background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;padding:14px 20px;border-radius:8px;margin-bottom:12px;display:flex;justify-content:space-between}
h1{margin:0;font-size:15px;color:#fff}.org{font-size:9px;opacity:.8}
.meta{display:flex;gap:12px;margin-bottom:12px}
.meta-box{flex:1;padding:8px 12px;border-radius:8px;background:#faf5ff;border:1px solid #e9d5ff;font-size:11px}
.meta-box strong{display:block;font-size:9px;color:#94a3b8;margin-bottom:2px}
.stats{display:flex;gap:10px;margin-bottom:12px}
.stat{flex:1;padding:8px;border-radius:8px;text-align:center;font-weight:800;font-size:12px}
th{background:#f1f5f9;padding:6px 8px;border:1px solid #cbd5e1;font-weight:800;font-size:10px;white-space:nowrap}
.overall{margin-top:12px;padding:10px 14px;background:#faf5ff;border:2px solid #e9d5ff;border-radius:8px;font-size:11px}
.footer{margin-top:14px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.stats{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}: ${data.planName}</h1></div><div style="font-size:9px;opacity:.8">${new Date().toLocaleDateString(lang==='ar'?'ar-SA':'en-US',{year:'numeric',month:'long',day:'numeric'})}</div></div>
<div class="meta">
<div class="meta-box"><strong>${t.planLabel}</strong>${data.planName||'—'}</div>
<div class="meta-box"><strong>${t.objLabel}</strong>${data.objective||'—'}</div>
<div class="meta-box"><strong>${t.periodLabel}</strong>${data.period||'—'}</div>
<div class="meta-box"><strong>${t.ownerLabel}</strong>${data.owner||'—'}</div>
</div>
<div class="stats">
<div class="stat" style="background:#f0fdf4;color:#22c55e">✅ ${lang==='ar'?'مكتملة':'Completed'}<br>${completed}/${total}</div>
<div class="stat" style="background:#fef2f2;color:#ef4444">⚠️ ${lang==='ar'?'متأخرة':'Delayed'}<br>${delayed}</div>
<div class="stat" style="background:#eff6ff;color:#3b82f6">📊 ${lang==='ar'?'متوسط الإنجاز':'Avg Progress'}<br>${avgProg}%</div>
</div>
<table style="width:100%;border-collapse:collapse;font-size:10px">
<thead><tr><th>#</th><th>${t.actionLabel}</th><th>${t.respLabel}</th><th>${t.startLabel}</th><th>${t.deadLabel}</th><th>${t.statusLabel}</th><th>${t.progLabel}</th><th>${t.notesLabel}</th></tr></thead>
<tbody>${rows}</tbody></table>
${data.overallNotes?`<div class="overall"><strong>📝 ${t.overallLabel}:</strong><br>${data.overallNotes}</div>`:''}
<div class="footer">${t.org} — ${t.reportTitle}</div>
<script>window.onload=function(){setTimeout(function(){window.print();},400);}</script></body></html>`;
    const win=window.open('','_blank'); if(win){win.document.write(html);win.document.close();}
  };

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/40 backdrop-blur-sm"
      onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <motion.div initial={{opacity:0,scale:0.95,y:16}} animate={{opacity:1,scale:1,y:0}}
        exit={{opacity:0,scale:0.95}} transition={{type:'spring',damping:28,stiffness:320}}
        dir={t.dir} className="relative w-full max-w-6xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        <div className="flex-none p-5 bg-gradient-to-r from-violet-700 to-indigo-600 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold opacity-70 mb-1">{t.badge}</div>
              <h2 className="text-xl font-black">{t.title}</h2>
              <p className="text-sm opacity-70 mt-0.5">{template.nameAr}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={()=>setLang(l=>l==='ar'?'en':'ar')} className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors"><Languages size={16}/></button>
              <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors"><X size={18}/></button>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-3 mt-3">
            <input value={data.planName} onChange={e=>setData(p=>({...p,planName:e.target.value}))} placeholder={t.planPh} dir={t.dir} className="col-span-2 px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none"/>
            <input value={data.owner} onChange={e=>setData(p=>({...p,owner:e.target.value}))} placeholder={t.ownerLabel} dir={t.dir} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none"/>
            <input value={data.period} onChange={e=>setData(p=>({...p,period:e.target.value}))} placeholder={t.periodLabel} dir={t.dir} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none"/>
          </div>
        </div>

        {/* Stats bar */}
        <div className="flex-none grid grid-cols-3 gap-0 bg-white border-b border-slate-100 divide-x divide-slate-100">
          {[
            {label:lang==='ar'?'مكتملة':'Completed', val:`${completed}/${total}`, color:'#22c55e'},
            {label:lang==='ar'?'متأخرة':'Delayed', val:delayed.toString(), color:'#ef4444'},
            {label:lang==='ar'?'متوسط الإنجاز':'Avg Progress', val:`${avgProg}%`, color:'#6366f1'},
          ].map(s=>(
            <div key={s.label} className="py-2 px-4 text-center">
              <div className="text-xs text-slate-500 font-bold">{s.label}</div>
              <div className="text-lg font-black" style={{color:s.color}}>{s.val}</div>
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 p-4 space-y-3">
          {aiError&&<div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12}/>{aiError}</div>}

          {/* Objective */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3">
            <label className="text-xs font-black text-slate-600 mb-1 block">{t.objLabel}</label>
            <input value={data.objective} onChange={e=>setData(p=>({...p,objective:e.target.value}))} dir={t.dir} placeholder={t.objPh}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-violet-400 transition-all"/>
          </div>

          {/* Actions */}
          {data.actions.map((action,i)=>{
            const sc=STATUS_CFG[action.status];
            const loading=aiLoading&&aiActionId===action.id;
            const progColor=action.progress>=80?'#22c55e':action.progress>=40?'#f59e0b':'#ef4444';
            return (
              <div key={action.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-violet-100 text-violet-700 font-black text-sm flex items-center justify-center">{i+1}</span>
                    <span className="text-sm font-black text-slate-600">{lang==='ar'?'إجراء':'Action'} #{i+1}</span>
                    <select value={action.status} onChange={e=>updAction(action.id,'status',e.target.value)}
                      className="px-2 py-1 rounded-lg text-xs font-black border focus:outline-none"
                      style={{background:sc.bg,borderColor:sc.color+'40',color:sc.color}}>
                      {(Object.entries(STATUS_CFG) as [Status,typeof STATUS_CFG['completed']][]).map(([k,v])=>(
                        <option key={k} value={k}>{lang==='ar'?v.ar:v.en}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={()=>askAI(action)} disabled={aiLoading}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black bg-violet-50 border border-violet-200 text-violet-600 hover:bg-violet-100 transition-colors disabled:opacity-60">
                      {loading?<><Loader2 size={10} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={10}/>{t.aiSuggest}</>}
                    </button>
                    {data.actions.length>1&&<button type="button" onClick={()=>delAction(action.id)} className="p-1.5 rounded-lg text-red-300 hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 size={13}/></button>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="col-span-2">
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.actionLabel}</label>
                    <input value={action.action} onChange={e=>updAction(action.id,'action',e.target.value)} dir={t.dir}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-violet-400 transition-all"/>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.respLabel}</label>
                    <input value={action.responsible} onChange={e=>updAction(action.id,'responsible',e.target.value)} dir={t.dir}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-violet-400 transition-all"/>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.deadLabel}</label>
                    <input type="date" value={action.deadline} onChange={e=>updAction(action.id,'deadline',e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-violet-400 transition-all"/>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.notesLabel}</label>
                    <input value={action.notes} onChange={e=>updAction(action.id,'notes',e.target.value)} dir={t.dir}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-violet-400 transition-all"/>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.progLabel} — {action.progress}%</label>
                    <input type="range" min="0" max="100" step="5" value={action.progress} onChange={e=>updAction(action.id,'progress',parseInt(e.target.value))}
                      className="w-full accent-violet-600"/>
                    <ProgressBar value={action.progress} color={progColor}/>
                  </div>
                </div>
              </div>
            );
          })}

          <button type="button" onClick={addAction}
            className="w-full py-3 rounded-2xl border-2 border-dashed border-violet-200 text-violet-500 font-black text-sm hover:border-violet-400 hover:bg-violet-50 transition-all flex items-center justify-center gap-2">
            <Plus size={15}/>{t.addAction}
          </button>

          <div className="bg-white rounded-2xl border border-slate-100 p-4">
            <label className="text-sm font-black text-slate-700 mb-2 block">📝 {t.overallLabel}</label>
            <textarea value={data.overallNotes} onChange={e=>setData(p=>({...p,overallNotes:e.target.value}))} dir={t.dir} rows={3} placeholder={t.overallPh}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all"/>
          </div>
        </div>

        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt?`${t.autoSave} ${savedAt.toLocaleTimeString(lang==='ar'?'ar-SA':'en-US',{hour:'2-digit',minute:'2-digit'})}`:t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-700 to-indigo-600 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15}/>{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
