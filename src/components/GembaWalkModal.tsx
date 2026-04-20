'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2 } from 'lucide-react';

type Lang = 'ar' | 'en';
type Priority = 'high' | 'medium' | 'low';
interface Observation { id: string; area: string; observation: string; issue: string; priority: Priority; action: string; responsible: string; deadline: string; }
interface GembaData { processArea: string; date: string; observer: string; purpose: string; observations: Observation[]; summary: string; }
export interface GembaWalkTarget { id: string; nameAr: string; category: string; }
interface Props { template: GembaWalkTarget; onClose: () => void; }

const PRIO_CFG = {
  high:   { ar:'عالية',  en:'High',   color:'#ef4444', bg:'#fef2f2' },
  medium: { ar:'متوسطة', en:'Medium', color:'#f59e0b', bg:'#fffbeb' },
  low:    { ar:'منخفضة', en:'Low',    color:'#22c55e', bg:'#f0fdf4' },
};

const T = {
  ar:{ dir:'rtl' as const, title:'نموذج Gemba Walk الذكي', badge:'مدعوم بالذكاء الاصطناعي',
       areaLabel:'منطقة / قسم العملية', areaLabelPh:'مثال: غرفة العمليات، الطوارئ…',
       observerLabel:'اسم المراقب', dateLabel:'تاريخ الجولة', purposeLabel:'هدف الجولة', purposePh:'وصف هدف الجولة الميدانية…',
       obsArea:'المنطقة', obsObs:'الملاحظة', obsIssue:'المشكلة المحددة', obsPrio:'الأولوية', obsAction:'الإجراء المطلوب', obsResp:'المسؤول', obsDead:'الموعد',
       addObs:'+ إضافة ملاحظة', aiSuggest:'اقتراح ذكي', analyzing:'يحلل…', download:'تحميل التقرير',
       autoSave:'يُحفظ تلقائياً', aiError:'تعذّر الاتصال بالذكاء الاصطناعي',
       summaryLabel:'ملخص وتوصيات الجولة', summaryPh:'اكتب ملخص الجولة والتوصيات الرئيسية…',
       org:'Q-Insight للجودة الصحية', reportTitle:'تقرير جولة Gemba Walk الميدانية' },
  en:{ dir:'ltr' as const, title:'Smart Gemba Walk Form', badge:'AI-Powered',
       areaLabel:'Process Area / Department', areaLabelPh:'e.g. Operating room, Emergency…',
       observerLabel:'Observer Name', dateLabel:'Walk Date', purposeLabel:'Walk Purpose', purposePh:'Describe the objective of this gemba walk…',
       obsArea:'Area', obsObs:'Observation', obsIssue:'Issue Identified', obsPrio:'Priority', obsAction:'Required Action', obsResp:'Responsible', obsDead:'Deadline',
       addObs:'+ Add Observation', aiSuggest:'AI Suggest', analyzing:'Analyzing…', download:'Download Report',
       autoSave:'Auto-saved', aiError:'Could not connect to AI — try again',
       summaryLabel:'Walk Summary & Recommendations', summaryPh:'Write walk summary and key recommendations…',
       org:'Q-Insight Healthcare Quality', reportTitle:'Gemba Walk Field Observation Report' },
};

const newObs = (): Observation => ({ id:Date.now().toString(), area:'', observation:'', issue:'', priority:'medium', action:'', responsible:'', deadline:'' });
const blank = (): GembaData => ({ processArea:'', date:new Date().toISOString().split('T')[0], observer:'', purpose:'', summary:'', observations:[newObs()] });

export default function GembaWalkModal({ template, onClose }:Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `gemba_${template.id}`;
  const [data, setData] = useState<GembaData>(()=>{ try{ const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }catch{ return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiObsId,   setAiObsId]   = useState<string|null>(null);
  const [aiError,   setAiError]   = useState('');
  const [savedAt,   setSavedAt]   = useState<Date|null>(null);

  const save = useCallback((d:GembaData)=>{ localStorage.setItem(LS_KEY,JSON.stringify(d)); setSavedAt(new Date()); },[LS_KEY]);
  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const updObs=(id:string,field:keyof Observation,val:string)=>
    setData(p=>({...p,observations:p.observations.map(o=>o.id===id?{...o,[field]:val}:o)}));
  const addObs=()=>setData(p=>({...p,observations:[...p.observations,newObs()]}));
  const delObs=(id:string)=>setData(p=>({...p,observations:p.observations.filter(o=>o.id!==id)}));

  const askAI=async(obs:Observation)=>{
    setAiLoading(true); setAiError(''); setAiObsId(obs.id);
    const instr=lang==='ar'
      ?`في جولة Gemba Walk بمنطقة "${obs.area||data.processArea||'المنطقة الصحية'}":\nالملاحظة: "${obs.observation||'ملاحظة ميدانية'}"\nاقترح: 1- المشكلة المحددة الكامنة، 2- الإجراء التصحيحي العملي. أجب لكل منها في سطر منفصل مباشر بدون مقدمة.`
      :`In Gemba Walk at area "${obs.area||data.processArea||'Healthcare Area'}":\nObservation: "${obs.observation||'field observation'}"\nSuggest: 1- Specific underlying issue, 2- Practical corrective action. Answer each in a separate direct line, no preamble.`;
    try{
      const res=await fetch('/api/smart-template',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({templateType:`Gemba Walk — ${data.processArea}`,fieldKey:'gemba-obs',fieldLabel:obs.area||'Observation',language:lang,formData:{area:obs.area,observation:obs.observation,processArea:data.processArea},instruction:instr})});
      const json=await res.json(); if(!res.ok)throw new Error();
      const lines=(json.suggestion||'').split('\n').filter((l:string)=>l.trim()).map((l:string)=>l.replace(/^[12][.:\-]\s*/,'').trim());
      if(lines[0]) updObs(obs.id,'issue',lines[0]);
      if(lines[1]) updObs(obs.id,'action',lines[1]);
    }catch{setAiError(t.aiError);}
    setAiLoading(false); setAiObsId(null);
  };

  const askSummary=async()=>{
    setAiLoading(true); setAiError(''); setAiObsId('summary');
    const obsText=data.observations.filter(o=>o.observation.trim()).map(o=>`${o.area}: ${o.observation} → ${o.issue}`).join('\n');
    const highPrio=data.observations.filter(o=>o.priority==='high').length;
    const instr=lang==='ar'
      ?`ملخص جولة Gemba Walk في "${data.processArea||'المنشأة'}" بتاريخ ${data.date}:\nالملاحظات:\n${obsText||'لا توجد'}\nعدد الملاحظات عالية الأولوية: ${highPrio}\nاكتب ملخصاً تنفيذياً مختصراً (3-4 جمل) والتوصيات الرئيسية للإدارة.`
      :`Gemba Walk summary at "${data.processArea||'facility'}" on ${data.date}:\nObservations:\n${obsText||'None'}\nHigh priority findings: ${highPrio}\nWrite a concise executive summary (3-4 sentences) and key management recommendations.`;
    try{
      const res=await fetch('/api/smart-template',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({templateType:'Gemba Walk Summary',fieldKey:'summary',fieldLabel:'Summary',language:lang,formData:{processArea:data.processArea},instruction:instr})});
      const json=await res.json(); if(!res.ok)throw new Error(); setData(p=>({...p,summary:json.suggestion||''}));
    }catch{setAiError(t.aiError);}
    setAiLoading(false); setAiObsId(null);
  };

  const download=()=>{
    save(data);
    const prioCount={high:0,medium:0,low:0};
    data.observations.forEach(o=>{ if(o.priority in prioCount) prioCount[o.priority]++; });
    const rows=data.observations.map(o=>{
      const pc=PRIO_CFG[o.priority];
      return `<tr><td style="padding:7px 9px;border:1px solid #e2e8f0">${o.area}</td><td style="padding:7px 9px;border:1px solid #e2e8f0">${o.observation}</td><td style="padding:7px 9px;border:1px solid #e2e8f0">${o.issue}</td><td style="padding:7px 9px;border:1px solid #e2e8f0;text-align:center"><span style="padding:2px 8px;border-radius:20px;font-weight:800;font-size:10px;background:${pc.bg};color:${pc.color}">${lang==='ar'?pc.ar:pc.en}</span></td><td style="padding:7px 9px;border:1px solid #e2e8f0">${o.action}</td><td style="padding:7px 9px;border:1px solid #e2e8f0">${o.responsible}</td><td style="padding:7px 9px;border:1px solid #e2e8f0">${o.deadline}</td></tr>`;
    }).join('');
    const html=`<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4 landscape;margin:11mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:14px;color:#1e293b;font-size:11px}
.hdr{background:linear-gradient(135deg,#065f46,#059669);color:#fff;padding:14px 20px;border-radius:8px;margin-bottom:12px;display:flex;justify-content:space-between}
h1{margin:0;font-size:15px;color:#fff}.org{font-size:9px;opacity:.8}
.meta{display:flex;gap:12px;margin-bottom:12px}.meta-box{flex:1;padding:8px 12px;border-radius:8px;background:#f0fdf4;border:1px solid #bbf7d0;font-size:11px}
.meta-box strong{display:block;font-size:9px;color:#64748b;margin-bottom:2px}
.stats{display:flex;gap:10px;margin-bottom:12px}.stat{flex:1;padding:8px;border-radius:8px;text-align:center;font-weight:800;font-size:12px}
th{background:#f1f5f9;padding:6px 8px;border:1px solid #cbd5e1;font-weight:800;font-size:10px;white-space:nowrap}
.summary{margin-top:12px;padding:10px 14px;background:#f0fdf4;border:2px solid #bbf7d0;border-radius:8px}
.footer{margin-top:14px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.stats{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}</h1></div><div style="font-size:9px;opacity:.8">${new Date().toLocaleDateString(lang==='ar'?'ar-SA':'en-US',{year:'numeric',month:'long',day:'numeric'})}</div></div>
<div class="meta">
<div class="meta-box"><strong>${t.areaLabel}</strong>${data.processArea||'—'}</div>
<div class="meta-box"><strong>${t.dateLabel}</strong>${data.date||'—'}</div>
<div class="meta-box"><strong>${t.observerLabel}</strong>${data.observer||'—'}</div>
${data.purpose?`<div class="meta-box"><strong>${t.purposeLabel}</strong>${data.purpose}</div>`:''}
</div>
<div class="stats">
<div class="stat" style="background:#fef2f2;color:#ef4444">⚠️ ${lang==='ar'?'عالية':'High'}<br>${prioCount.high}</div>
<div class="stat" style="background:#fffbeb;color:#f59e0b">⚡ ${lang==='ar'?'متوسطة':'Medium'}<br>${prioCount.medium}</div>
<div class="stat" style="background:#f0fdf4;color:#22c55e">✅ ${lang==='ar'?'منخفضة':'Low'}<br>${prioCount.low}</div>
<div class="stat" style="background:#f0f9ff;color:#0369a1">📋 ${lang==='ar'?'المجموع':'Total'}<br>${data.observations.length}</div>
</div>
<table style="width:100%;border-collapse:collapse;font-size:10px">
<thead><tr><th>${t.obsArea}</th><th>${t.obsObs}</th><th>${t.obsIssue}</th><th>${t.obsPrio}</th><th>${t.obsAction}</th><th>${t.obsResp}</th><th>${t.obsDead}</th></tr></thead>
<tbody>${rows}</tbody></table>
${data.summary?`<div class="summary"><strong>📊 ${t.summaryLabel}:</strong><br>${data.summary}</div>`:''}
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

        <div className="flex-none p-5 bg-gradient-to-r from-emerald-700 to-teal-600 text-white">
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
            <input value={data.processArea} onChange={e=>setData(p=>({...p,processArea:e.target.value}))} placeholder={t.areaLabelPh} dir={t.dir} className="col-span-2 px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none"/>
            <input value={data.observer} onChange={e=>setData(p=>({...p,observer:e.target.value}))} placeholder={t.observerLabel} dir={t.dir} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none"/>
            <input type="date" value={data.date} onChange={e=>setData(p=>({...p,date:e.target.value}))} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white text-sm font-bold focus:outline-none"/>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-50 p-4 space-y-3">
          {aiError&&<div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12}/>{aiError}</div>}

          {/* Purpose */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4">
            <label className="text-xs font-black text-slate-600 mb-1 block">{t.purposeLabel}</label>
            <input value={data.purpose} onChange={e=>setData(p=>({...p,purpose:e.target.value}))} dir={t.dir} placeholder={t.purposePh}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-emerald-400 transition-all"/>
          </div>

          {/* Observations */}
          {data.observations.map((obs,i)=>{
            const pc=PRIO_CFG[obs.priority];
            const loading=aiLoading&&aiObsId===obs.id;
            return (
              <div key={obs.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-black text-sm flex items-center justify-center">{i+1}</span>
                    <span className="text-sm font-black text-slate-600">{lang==='ar'?'ملاحظة':'Observation'} #{i+1}</span>
                    {/* Priority selector */}
                    <select value={obs.priority} onChange={e=>updObs(obs.id,'priority',e.target.value)}
                      className="px-2 py-1 rounded-lg text-xs font-black border focus:outline-none"
                      style={{background:pc.bg,borderColor:pc.color+'40',color:pc.color}}>
                      {(Object.entries(PRIO_CFG) as [Priority, typeof PRIO_CFG['high']][]).map(([k,v])=>(
                        <option key={k} value={k}>{lang==='ar'?v.ar:v.en}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={()=>askAI(obs)} disabled={aiLoading}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black bg-emerald-50 border border-emerald-200 text-emerald-600 hover:bg-emerald-100 transition-colors disabled:opacity-60">
                      {loading?<><Loader2 size={10} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={10}/>{t.aiSuggest}</>}
                    </button>
                    {data.observations.length>1&&<button type="button" onClick={()=>delObs(obs.id)} className="p-1.5 rounded-lg text-red-300 hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 size={13}/></button>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.obsArea}</label>
                    <input value={obs.area} onChange={e=>updObs(obs.id,'area',e.target.value)} dir={t.dir} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-400 transition-all"/>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.obsResp}</label>
                    <input value={obs.responsible} onChange={e=>updObs(obs.id,'responsible',e.target.value)} dir={t.dir} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-400 transition-all"/>
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.obsObs}</label>
                    <input value={obs.observation} onChange={e=>updObs(obs.id,'observation',e.target.value)} dir={t.dir} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-400 transition-all"/>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.obsIssue}</label>
                    <input value={obs.issue} onChange={e=>updObs(obs.id,'issue',e.target.value)} dir={t.dir} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-400 transition-all"/>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.obsAction}</label>
                    <input value={obs.action} onChange={e=>updObs(obs.id,'action',e.target.value)} dir={t.dir} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-400 transition-all"/>
                  </div>
                </div>
              </div>
            );
          })}

          <button type="button" onClick={addObs}
            className="w-full py-3 rounded-2xl border-2 border-dashed border-emerald-200 text-emerald-500 font-black text-sm hover:border-emerald-400 hover:bg-emerald-50 transition-all flex items-center justify-center gap-2">
            <Plus size={15}/>{t.addObs}
          </button>

          {/* Summary */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-black text-slate-700">📊 {t.summaryLabel}</label>
              <button type="button" onClick={askSummary} disabled={aiLoading}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black bg-emerald-50 border border-emerald-200 text-emerald-600 hover:bg-emerald-100 transition-colors disabled:opacity-60">
                {aiLoading&&aiObsId==='summary'?<><Loader2 size={10} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={10}/>{t.aiSuggest}</>}
              </button>
            </div>
            <textarea value={data.summary} onChange={e=>setData(p=>({...p,summary:e.target.value}))} dir={t.dir} rows={3} placeholder={t.summaryPh}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all"/>
          </div>
        </div>

        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt?`${t.autoSave} ${savedAt.toLocaleTimeString(lang==='ar'?'ar-SA':'en-US',{hour:'2-digit',minute:'2-digit'})}`:t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-600 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15}/>{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
