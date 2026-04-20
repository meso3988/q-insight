'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages } from 'lucide-react';

type Lang = 'ar' | 'en';
type Quad = 'strengths' | 'weaknesses' | 'opportunities' | 'threats';
interface SWOTData { subject: string; strengths: string; weaknesses: string; opportunities: string; threats: string; strategy: string; }
export interface SWOTTarget { id: string; nameAr: string; category: string; }
interface Props { template: SWOTTarget; onClose: () => void; }

const QUADS = [
  { id:'strengths'    as Quad, ar:'نقاط القوة',    en:'Strengths',    color:'#22c55e', bg:'#f0fdf4', border:'#bbf7d0', icon:'💪', pos:'top-left' },
  { id:'weaknesses'   as Quad, ar:'نقاط الضعف',   en:'Weaknesses',   color:'#ef4444', bg:'#fef2f2', border:'#fecaca', icon:'⚠️', pos:'top-right' },
  { id:'opportunities'as Quad, ar:'الفرص',         en:'Opportunities',color:'#3b82f6', bg:'#eff6ff', border:'#bfdbfe', icon:'🚀', pos:'bottom-left' },
  { id:'threats'      as Quad, ar:'التهديدات',     en:'Threats',      color:'#f59e0b', bg:'#fffbeb', border:'#fde68a', icon:'🔥', pos:'bottom-right' },
];

const T = {
  ar:{ dir:'rtl' as const, title:'نموذج تحليل SWOT الذكي', badge:'مدعوم بالذكاء الاصطناعي',
       subjectLabel:'اسم المنشأة / المشروع / العملية', subjectPh:'مثال: قسم الطوارئ في مستشفى…',
       strategyLabel:'الاستراتيجية المقترحة بناءً على التحليل', strategyPh:'اكتب الاستراتيجية المستخرجة من التحليل…',
       aiSuggest:'اقتراح ذكي', analyzing:'يحلل…', download:'تحميل التقرير',
       autoSave:'يُحفظ تلقائياً', aiError:'تعذّر الاتصال بالذكاء الاصطناعي',
       org:'Q-Insight للجودة الصحية', reportTitle:'تقرير تحليل SWOT' },
  en:{ dir:'ltr' as const, title:'Smart SWOT Analysis Form', badge:'AI-Powered',
       subjectLabel:'Facility / Project / Process Name', subjectPh:'e.g. Emergency Department in hospital…',
       strategyLabel:'Proposed Strategy Based on Analysis', strategyPh:'Write the strategy derived from this analysis…',
       aiSuggest:'AI Suggest', analyzing:'Analyzing…', download:'Download Report',
       autoSave:'Auto-saved', aiError:'Could not connect to AI — try again',
       org:'Q-Insight Healthcare Quality', reportTitle:'SWOT Analysis Report' },
};

const blank = (): SWOTData => ({ subject:'', strengths:'', weaknesses:'', opportunities:'', threats:'', strategy:'' });

export default function SWOTModal({ template, onClose }:Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `swot_${template.id}`;
  const [data, setData] = useState<SWOTData>(()=>{ try{ const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }catch{ return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiField,   setAiField]   = useState<string|null>(null);
  const [aiError,   setAiError]   = useState('');
  const [savedAt,   setSavedAt]   = useState<Date|null>(null);

  const save = useCallback((d:SWOTData)=>{ localStorage.setItem(LS_KEY,JSON.stringify(d)); setSavedAt(new Date()); },[LS_KEY]);
  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const askAI = async (quad: Quad) => {
    const qcfg = QUADS.find(q=>q.id===quad)!;
    const qLabel = lang==='ar' ? qcfg.ar : qcfg.en;
    setAiLoading(true); setAiError(''); setAiField(quad);
    const instrMap: Record<Quad,{ar:string,en:string}> = {
      strengths:    { ar:`اذكر 4-5 نقاط قوة حقيقية ومحددة لـ "${data.subject||'المنشأة الصحية'}" في السياق الصحي. كل نقطة جملة واحدة مباشرة بلا ترقيم.`, en:`List 4-5 specific real strengths of "${data.subject||'healthcare facility'}" in healthcare context. Each as one direct sentence, no numbering.` },
      weaknesses:   { ar:`اذكر 4-5 نقاط ضعف وثغرات حقيقية في "${data.subject||'المنشأة الصحية'}" يجب معالجتها. كل نقطة جملة مباشرة بلا ترقيم.`, en:`List 4-5 real weaknesses and gaps in "${data.subject||'healthcare facility'}" that need addressing. Each as one direct sentence, no numbering.` },
      opportunities:{ ar:`اذكر 4-5 فرص متاحة وواعدة يمكن استثمارها لـ "${data.subject||'المنشأة الصحية'}". كل فرصة جملة مباشرة بلا ترقيم.`, en:`List 4-5 available promising opportunities "${data.subject||'healthcare facility'}" can leverage. Each as one direct sentence, no numbering.` },
      threats:      { ar:`اذكر 4-5 تهديدات ومخاطر خارجية تواجه "${data.subject||'المنشأة الصحية'}". كل تهديد جملة مباشرة بلا ترقيم.`, en:`List 4-5 external threats and risks facing "${data.subject||'healthcare facility'}". Each as one direct sentence, no numbering.` },
    };
    const instr = lang==='ar' ? instrMap[quad].ar : instrMap[quad].en;
    try {
      const res = await fetch('/api/smart-template',{ method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ templateType:`SWOT Analysis`, fieldKey:quad, fieldLabel:qLabel, language:lang,
          formData:{ subject:data.subject, strengths:data.strengths, weaknesses:data.weaknesses }, instruction:instr }) });
      const json = await res.json();
      if(!res.ok) throw new Error(json.error);
      setData(p=>({...p,[quad]:json.suggestion||''}));
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiField(null);
  };

  const buildSWOTSVG = (): string => {
    const W=660, H=360, CX=W/2, CY=H/2, PAD=10, lh=12;
    const wrap=(text:string,maxW:number):string[]=>{
      if(!text) return [];
      const lines:string[]=[]; let cur='';
      text.split('\n').forEach(para=>{
        para.split(' ').forEach(w=>{
          if((cur+' '+w).length>maxW){if(cur)lines.push(cur);cur=w;}else cur=cur?cur+' '+w:w;
        });
        if(cur){lines.push(cur);cur='';}
      });
      return lines.slice(0,8);
    };
    const quadSVG = QUADS.map(q=>{
      const isLeft = q.pos.includes('left');
      const isTop  = q.pos.includes('top');
      const x = isLeft ? 0 : CX+1;
      const y = isTop  ? 0 : CY+1;
      const qW = CX-1, qH = CY-1;
      const lines = wrap(lang==='ar'?data[q.id]:data[q.id], 38);
      const labelX = isLeft ? x+qW/2 : x+qW/2;
      const texts = lines.slice(0,6).map((l,i)=>`<text x="${labelX}" y="${y+42+(i*lh)}" text-anchor="middle" font-size="9.5" fill="${q.color}" opacity="0.9">${l}</text>`).join('');
      return `<rect x="${x}" y="${y}" width="${qW}" height="${qH}" fill="${q.bg}" stroke="white" stroke-width="3"/>
<text x="${labelX}" y="${y+18}" text-anchor="middle" font-size="11" font-weight="900" fill="${q.color}">${q.icon} ${lang==='ar'?q.ar:q.en}</text>
<line x1="${x+PAD}" y1="${y+24}" x2="${x+qW-PAD}" y2="${y+24}" stroke="${q.color}" stroke-width="1" opacity="0.4"/>
${texts}`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="font-family:Arial,sans-serif">
<rect x="0" y="0" width="${W}" height="${H}" fill="#f8fafc"/>
${quadSVG}
<line x1="${CX}" y1="0" x2="${CX}" y2="${H}" stroke="white" stroke-width="4"/>
<line x1="0" y1="${CY}" x2="${W}" y2="${CY}" stroke="white" stroke-width="4"/>
<rect x="${CX-28}" y="${CY-14}" width="56" height="28" rx="14" fill="white" stroke="#e2e8f0" stroke-width="2"/>
<text x="${CX}" y="${CY}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="900" fill="#64748b">SWOT</text>
</svg>`;
  };

  const download = () => {
    save(data);
    const svgStr = buildSWOTSVG();
    const quadRows = QUADS.map(q=>`<tr><td style="padding:10px 12px;font-weight:800;color:${q.color};border:1px solid ${q.border};background:${q.bg}">${q.icon} ${lang==='ar'?q.ar:q.en}</td><td style="padding:10px 12px;border:1px solid #e2e8f0;white-space:pre-wrap;font-size:12px">${data[q.id]||'—'}</td></tr>`).join('');
    const html=`<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4;margin:14mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:16px;color:#1e293b}
.hdr{background:linear-gradient(135deg,#0f172a,#1e3a5f);color:#fff;padding:16px 22px;border-radius:10px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center}
h1{margin:0;font-size:17px;color:#fff}.org{font-size:9px;opacity:.7}
.subj{background:#f0f9ff;border:2px solid #bae6fd;border-radius:8px;padding:9px 12px;margin-bottom:12px;font-weight:800;font-size:13px;color:#0369a1}
.chart-wrap{margin-bottom:14px;border-radius:10px;overflow:hidden;border:1px solid #e2e8f0}
.strategy{margin-top:14px;padding:10px 14px;background:#faf5ff;border:2px solid #e9d5ff;border-radius:8px;font-size:12px}
.footer{margin-top:22px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.chart-wrap{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}</h1></div><div style="font-size:9px;opacity:.7">${new Date().toLocaleDateString(lang==='ar'?'ar-SA':'en-US',{year:'numeric',month:'long',day:'numeric'})}</div></div>
${data.subject?`<div class="subj">🏥 ${t.subjectLabel}: ${data.subject}</div>`:''}
<div class="chart-wrap">${svgStr}</div>
<table style="width:100%;border-collapse:collapse;font-size:12px"><tbody>${quadRows}</tbody></table>
${data.strategy?`<div class="strategy"><strong>🎯 ${t.strategyLabel}:</strong><br>${data.strategy}</div>`:''}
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
        dir={t.dir} className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex-none p-5 bg-gradient-to-r from-slate-800 to-blue-900 text-white">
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
          <input value={data.subject} onChange={e=>setData(p=>({...p,subject:e.target.value}))}
            placeholder={t.subjectPh} dir={t.dir}
            className="mt-3 w-full px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none focus:bg-white/20"/>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 p-4">
          {aiError&&<div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2 mb-3"><AlertTriangle size={12}/>{aiError}</div>}

          {/* 2×2 SWOT Grid */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            {QUADS.map(q=>{
              const loading=aiLoading&&aiField===q.id;
              return (
                <div key={q.id} className="rounded-2xl border-2 p-4 flex flex-col gap-3"
                  style={{background:q.bg, borderColor:q.border}}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-black text-sm" style={{color:q.color}}>
                      <span>{q.icon}</span>
                      {lang==='ar'?q.ar:q.en}
                    </div>
                    <button type="button" onClick={()=>askAI(q.id)} disabled={aiLoading}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black border transition-colors disabled:opacity-60"
                      style={{background:'white',borderColor:q.color+'50',color:q.color}}>
                      {loading?<><Loader2 size={10} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={10}/>{t.aiSuggest}</>}
                    </button>
                  </div>
                  <textarea value={data[q.id]} onChange={e=>setData(p=>({...p,[q.id]:e.target.value}))}
                    dir={t.dir} rows={6}
                    placeholder={lang==='ar'?`اكتب ${q.ar} هنا…`:`Enter ${q.en} here…`}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border text-slate-800 text-sm resize-none focus:outline-none transition-all leading-relaxed"
                    style={{borderColor:q.border}}/>
                </div>
              );
            })}
          </div>

          {/* Strategy */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-black text-slate-700">🎯 {t.strategyLabel}</label>
              <button type="button" onClick={async()=>{
                setAiLoading(true); setAiError(''); setAiField('strategy');
                const instr=lang==='ar'
                  ?`بناءً على تحليل SWOT لـ "${data.subject||'المنشأة'}" (القوة: ${data.strengths.slice(0,80)}, الضعف: ${data.weaknesses.slice(0,80)}, الفرص: ${data.opportunities.slice(0,80)}, التهديدات: ${data.threats.slice(0,80)}): اكتب استراتيجية مختصرة وعملية (SO/ST/WO/WT) للمنشأة. 4-5 جمل مباشرة بلا مقدمة.`
                  :`Based on SWOT analysis for "${data.subject||'facility'}" (S: ${data.strengths.slice(0,80)}, W: ${data.weaknesses.slice(0,80)}, O: ${data.opportunities.slice(0,80)}, T: ${data.threats.slice(0,80)}): Write a concise practical strategy (SO/ST/WO/WT). 4-5 direct sentences, no preamble.`;
                try{
                  const res=await fetch('/api/smart-template',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({templateType:'SWOT Strategy',fieldKey:'strategy',fieldLabel:lang==='ar'?'الاستراتيجية':'Strategy',language:lang,formData:{subject:data.subject},instruction:instr})});
                  const json=await res.json(); if(!res.ok)throw new Error(); setData(p=>({...p,strategy:json.suggestion||''}));
                }catch{setAiError(t.aiError);}
                setAiLoading(false); setAiField(null);
              }} disabled={aiLoading}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black bg-violet-50 border border-violet-200 text-violet-600 hover:bg-violet-100 transition-colors disabled:opacity-60">
                {aiLoading&&aiField==='strategy'?<><Loader2 size={10} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={10}/>{t.aiSuggest}</>}
              </button>
            </div>
            <textarea value={data.strategy} onChange={e=>setData(p=>({...p,strategy:e.target.value}))}
              dir={t.dir} rows={3} placeholder={t.strategyPh}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all leading-relaxed"/>
          </div>
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt?`${t.autoSave} ${savedAt.toLocaleTimeString(lang==='ar'?'ar-SA':'en-US',{hour:'2-digit',minute:'2-digit'})}`:t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-slate-800 to-blue-900 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15}/>{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
