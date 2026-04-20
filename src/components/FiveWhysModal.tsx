'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages } from 'lucide-react';

type Lang = 'ar' | 'en';
interface FiveWhysData { problem: string; why1: string; why2: string; why3: string; why4: string; why5: string; rootCause: string; action: string; responsible: string; }
export interface FiveWhysTarget { id: string; nameAr: string; category: string; }
interface Props { template: FiveWhysTarget; onClose: () => void; }

const T = {
  ar:{ dir:'rtl' as const, title:'نموذج 5 لماذا الذكي', badge:'مدعوم بالذكاء الاصطناعي',
       probLabel:'المشكلة التي نحللها', probPh:'صِف المشكلة بوضوح ودقة…',
       whyPh:'لماذا حدث ذلك؟', rootLabel:'السبب الجذري المحدد', rootPh:'ما هو السبب الجذري الحقيقي؟',
       actionLabel:'الإجراء التصحيحي', actionPh:'ما الإجراء اللازم لمعالجة السبب الجذري؟',
       respLabel:'المسؤول عن التنفيذ', respPh:'من المسؤول؟',
       aiSuggest:'اقتراح ذكي', analyzing:'يحلل…', download:'تحميل التقرير',
       autoSave:'يُحفظ تلقائياً', aiError:'تعذّر الاتصال بالذكاء الاصطناعي',
       org:'Q-Insight للجودة الصحية', reportTitle:'نموذج تحليل 5 لماذا' },
  en:{ dir:'ltr' as const, title:'Smart 5 Whys Analysis', badge:'AI-Powered',
       probLabel:'Problem Being Analyzed', probPh:'Describe the problem clearly and precisely…',
       whyPh:'Why did that happen?', rootLabel:'Identified Root Cause', rootPh:'What is the true root cause?',
       actionLabel:'Corrective Action', actionPh:'What action is needed to address the root cause?',
       respLabel:'Responsible Person', respPh:'Who is responsible?',
       aiSuggest:'AI Suggest', analyzing:'Analyzing…', download:'Download Report',
       autoSave:'Auto-saved', aiError:'Could not connect to AI — try again',
       org:'Q-Insight Healthcare Quality', reportTitle:'5 Whys Root Cause Analysis' },
};

const blank = (): FiveWhysData => ({ problem:'', why1:'', why2:'', why3:'', why4:'', why5:'', rootCause:'', action:'', responsible:'' });
const WHY_COLORS = ['#6366f1','#8b5cf6','#a855f7','#c026d3','#e11d48'];

export default function FiveWhysModal({ template, onClose }:Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `fivewhys_${template.id}`;
  const [data, setData] = useState<FiveWhysData>(()=>{ try{ const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }catch{ return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiField,   setAiField]   = useState<string|null>(null);
  const [aiError,   setAiError]   = useState('');
  const [savedAt,   setSavedAt]   = useState<Date|null>(null);

  const save = useCallback((d:FiveWhysData)=>{ localStorage.setItem(LS_KEY,JSON.stringify(d)); setSavedAt(new Date()); },[LS_KEY]);
  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const askAI = async (whyNum: number) => {
    const key = `why${whyNum}` as keyof FiveWhysData;
    const prevKey = whyNum===1 ? null : `why${whyNum-1}` as keyof FiveWhysData;
    const prevAnswer = prevKey ? data[prevKey] : data.problem;
    setAiLoading(true); setAiError(''); setAiField(key);
    const instr = lang==='ar'
      ? `في تحليل "5 لماذا" للمشكلة: "${data.problem||'المشكلة المذكورة'}"\nالإجابة السابقة: "${prevAnswer||'—'}"\nاكتب السبب المباشر الذي أدى إلى "${prevAnswer||data.problem}" — جملة واحدة تحليلية محددة في السياق الصحي، بدون مقدمة، تبدأ مباشرة بالسبب.`
      : `In "5 Whys" analysis for problem: "${data.problem||'mentioned problem'}"\nPrevious answer: "${prevAnswer||'—'}"\nWrite the direct cause that led to "${prevAnswer||data.problem}" — one specific analytical sentence in healthcare context, no preamble.`;
    try {
      const res = await fetch('/api/smart-template',{ method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ templateType:'5 Whys Analysis', fieldKey:key, fieldLabel:`Why #${whyNum}`, language:lang,
          formData:{ problem:data.problem, why1:data.why1, why2:data.why2, why3:data.why3, why4:data.why4 }, instruction:instr }) });
      const json = await res.json();
      if(!res.ok) throw new Error(json.error);
      setData(p=>({...p,[key]:json.suggestion||''}));
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiField(null);
  };

  const askRootCause = async () => {
    setAiLoading(true); setAiError(''); setAiField('rootCause');
    const instr = lang==='ar'
      ? `بناءً على تحليل 5 لماذا:\nالمشكلة: ${data.problem}\nلماذا1: ${data.why1}\nلماذا2: ${data.why2}\nلماذا3: ${data.why3}\nلماذا4: ${data.why4}\nلماذا5: ${data.why5}\nحدد السبب الجذري الحقيقي في جملة واحدة واضحة ومحددة.`
      : `Based on 5 Whys analysis:\nProblem: ${data.problem}\nWhy1: ${data.why1}\nWhy2: ${data.why2}\nWhy3: ${data.why3}\nWhy4: ${data.why4}\nWhy5: ${data.why5}\nIdentify the true root cause in one clear specific sentence.`;
    try {
      const res = await fetch('/api/smart-template',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({templateType:'5 Whys',fieldKey:'rootCause',fieldLabel:'Root Cause',language:lang,formData:{problem:data.problem},instruction:instr})});
      const json=await res.json(); if(!res.ok)throw new Error(); setData(p=>({...p,rootCause:json.suggestion||''}));
    }catch{setAiError(t.aiError);}
    setAiLoading(false); setAiField(null);
  };

  const buildChainSVG = (): string => {
    const whys = [data.why1, data.why2, data.why3, data.why4, data.why5];
    const W=640, boxH=52, gap=18, PAD=24;
    const items = [{ text:data.problem||'—', color:'#0f172a' }, ...whys.map((w,i)=>({text:w||'—', color:WHY_COLORS[i]}))];
    const totalH = items.length*(boxH+gap)+gap+70;
    const shapes = items.map((item,i)=>{
      const y = gap + i*(boxH+gap);
      const label = i===0 ? (lang==='ar'?'المشكلة':'Problem') : `Why ${i}? (${lang==='ar'?'لماذا':''} ${i})`;
      const txt = item.text.length>55?item.text.slice(0,54)+'…':item.text;
      const arrow = i<items.length-1 ? `<line x1="${W/2}" y1="${y+boxH}" x2="${W/2}" y2="${y+boxH+gap-4}" stroke="#cbd5e1" stroke-width="2.5" stroke-dasharray="4,3"/><polygon points="${W/2},${y+boxH+gap} ${W/2-5},${y+boxH+gap-8} ${W/2+5},${y+boxH+gap-8}" fill="#94a3b8"/>` : '';
      return `${arrow}
<rect x="${PAD}" y="${y}" width="${W-PAD*2}" height="${boxH}" rx="10" fill="${item.color}18" stroke="${item.color}" stroke-width="1.8"/>
<text x="${PAD+10}" y="${y+14}" font-size="8.5" font-weight="800" fill="${item.color}" opacity="0.7">${label}</text>
<text x="${W/2}" y="${y+boxH/2+6}" text-anchor="middle" font-size="11" font-weight="700" fill="${item.color}">${txt}</text>`;
    }).join('');
    const rootY = items.length*(boxH+gap)+gap+8;
    const rootTxt = data.rootCause ? (data.rootCause.length>55?data.rootCause.slice(0,54)+'…':data.rootCause) : '—';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${totalH}" width="${W}" height="${totalH}" style="font-family:Arial,sans-serif;background:#f8fafc">
<rect x="0" y="0" width="${W}" height="${totalH}" fill="#f8fafc"/>
${shapes}
<rect x="${PAD}" y="${rootY}" width="${W-PAD*2}" height="${boxH}" rx="10" fill="#fef2f2" stroke="#ef4444" stroke-width="2.5"/>
<text x="${PAD+10}" y="${rootY+14}" font-size="8.5" font-weight="900" fill="#ef4444">🎯 ${lang==='ar'?'السبب الجذري':'Root Cause'}</text>
<text x="${W/2}" y="${rootY+boxH/2+6}" text-anchor="middle" font-size="11" font-weight="800" fill="#ef4444">${rootTxt}</text>
</svg>`;
  };

  const download = () => {
    save(data);
    const chainSVG = buildChainSVG();
    const html=`<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4;margin:14mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:16px;color:#1e293b}
.hdr{background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;padding:14px 20px;border-radius:8px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center}
h1{margin:0;font-size:16px;color:#fff}.org{font-size:9px;opacity:.8}
.chart-wrap{margin-bottom:14px;background:#f8fafc;border-radius:10px;overflow:hidden;border:1px solid #e2e8f0}
.action-box{background:#fff7ed;border:2px solid #fed7aa;border-radius:8px;padding:10px 14px;margin-top:12px}
.footer{margin-top:18px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.chart-wrap{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}</h1></div><div style="font-size:9px;opacity:.8">${new Date().toLocaleDateString(lang==='ar'?'ar-SA':'en-US',{year:'numeric',month:'long',day:'numeric'})}</div></div>
<div class="chart-wrap">${chainSVG}</div>
${data.action?`<div class="action-box"><strong>⚡ ${t.actionLabel}:</strong> ${data.action}<br>${data.responsible?`<strong>${t.respLabel}:</strong> ${data.responsible}`:''}</div>`:''}
<div class="footer">${t.org} — ${t.reportTitle}</div>
<script>window.onload=function(){setTimeout(function(){window.print();},400);}</script></body></html>`;
    const win=window.open('','_blank'); if(win){win.document.write(html);win.document.close();}
  };

  const whyFields = [1,2,3,4,5] as const;

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/40 backdrop-blur-sm"
      onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <motion.div initial={{opacity:0,scale:0.95,y:16}} animate={{opacity:1,scale:1,y:0}}
        exit={{opacity:0,scale:0.95}} transition={{type:'spring',damping:28,stiffness:320}}
        dir={t.dir} className="relative w-full max-w-2xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex-none p-5 bg-gradient-to-r from-indigo-600 to-violet-700 text-white">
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
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 p-4 space-y-3">
          {aiError&&<div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12}/>{aiError}</div>}

          {/* Problem */}
          <div className="bg-slate-900 rounded-2xl p-4">
            <label className="text-xs font-black text-slate-300 mb-2 block">📌 {t.probLabel}</label>
            <textarea value={data.problem} onChange={e=>setData(p=>({...p,problem:e.target.value}))} dir={t.dir} rows={2}
              placeholder={t.probPh}
              className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/40 text-sm resize-none focus:outline-none focus:bg-white/15"/>
          </div>

          {/* 5 Whys chain */}
          {whyFields.map(n=>{
            const key=`why${n}` as keyof FiveWhysData;
            const color=WHY_COLORS[n-1];
            const loading=aiLoading&&aiField===key;
            return (
              <div key={n} className="rounded-2xl border-2 bg-white p-4 relative" style={{borderColor:color+'40'}}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full text-white text-xs font-black flex items-center justify-center shadow" style={{background:color}}>{n}</span>
                    <span className="text-sm font-black" style={{color}}>{lang==='ar'?`لماذا ${n}؟`:`Why ${n}?`}</span>
                  </div>
                  <button type="button" onClick={()=>askAI(n)} disabled={aiLoading||!data.problem}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black border transition-colors disabled:opacity-50"
                    style={{background:color+'10',borderColor:color+'40',color}}>
                    {loading?<><Loader2 size={10} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={10}/>{t.aiSuggest}</>}
                  </button>
                </div>
                <textarea value={data[key]} onChange={e=>setData(p=>({...p,[key]:e.target.value}))} dir={t.dir} rows={2}
                  placeholder={t.whyPh}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border text-slate-800 text-sm resize-none focus:outline-none transition-all"
                  style={{borderColor:color+'30'}}/>
                {n<5&&<div className="absolute -bottom-4 right-1/2 translate-x-1/2 w-0.5 h-4 bg-slate-200 z-10"/>}
              </div>
            );
          })}

          {/* Root Cause */}
          <div className="bg-red-50 rounded-2xl border-2 border-red-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-black text-red-700">🎯 {t.rootLabel}</label>
              <button type="button" onClick={askRootCause} disabled={aiLoading}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black bg-red-100 border border-red-200 text-red-600 hover:bg-red-200 transition-colors disabled:opacity-60">
                {aiLoading&&aiField==='rootCause'?<><Loader2 size={10} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={10}/>{t.aiSuggest}</>}
              </button>
            </div>
            <textarea value={data.rootCause} onChange={e=>setData(p=>({...p,rootCause:e.target.value}))} dir={t.dir} rows={2}
              placeholder={t.rootPh}
              className="w-full px-3 py-2 rounded-xl bg-white border border-red-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-red-400 transition-all"/>
          </div>

          {/* Action + Responsible */}
          <div className="bg-orange-50 rounded-2xl border-2 border-orange-200 p-4 space-y-3">
            <div>
              <label className="text-xs font-black text-orange-700 mb-1 block">⚡ {t.actionLabel}</label>
              <textarea value={data.action} onChange={e=>setData(p=>({...p,action:e.target.value}))} dir={t.dir} rows={2}
                placeholder={t.actionPh}
                className="w-full px-3 py-2 rounded-xl bg-white border border-orange-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-orange-400 transition-all"/>
            </div>
            <div>
              <label className="text-xs font-black text-orange-700 mb-1 block">👤 {t.respLabel}</label>
              <input value={data.responsible} onChange={e=>setData(p=>({...p,responsible:e.target.value}))} dir={t.dir}
                placeholder={t.respPh}
                className="w-full px-3 py-2 rounded-xl bg-white border border-orange-200 text-slate-800 text-sm focus:outline-none focus:border-orange-400 transition-all"/>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt?`${t.autoSave} ${savedAt.toLocaleTimeString(lang==='ar'?'ar-SA':'en-US',{hour:'2-digit',minute:'2-digit'})}`:t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-700 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15}/>{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
