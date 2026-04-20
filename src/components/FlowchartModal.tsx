'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2, ChevronUp, ChevronDown } from 'lucide-react';

type Lang = 'ar' | 'en';
type StepType = 'start' | 'end' | 'process' | 'decision' | 'connector';
interface FlowStep { id: string; type: StepType; text: string; note: string; }
interface FlowData { processName: string; objective: string; steps: FlowStep[]; }
export interface FlowchartTarget { id: string; nameAr: string; category: string; }
interface Props { template: FlowchartTarget; onClose: () => void; }

const STEP_TYPES: { id: StepType; ar: string; en: string; color: string; shape: string }[] = [
  { id:'start',    ar:'بداية',    en:'Start',     color:'#22c55e', shape:'oval' },
  { id:'process',  ar:'عملية',    en:'Process',   color:'#3b82f6', shape:'rect' },
  { id:'decision', ar:'قرار',     en:'Decision',  color:'#f59e0b', shape:'diamond' },
  { id:'connector',ar:'رابط',     en:'Connector', color:'#8b5cf6', shape:'circle' },
  { id:'end',      ar:'نهاية',    en:'End',       color:'#ef4444', shape:'oval' },
];

const T = {
  ar:{ dir:'rtl' as const, title:'خريطة التدفق الذكية', badge:'مدعوم بالذكاء الاصطناعي',
       procLabel:'اسم العملية / الإجراء', procPh:'مثال: عملية قبول المريض…',
       objLabel:'هدف الخريطة', objPh:'وصف الهدف من رسم هذه الخريطة…',
       stepText:'نص الخطوة', stepNote:'ملاحظة (اختياري)', addStep:'+ إضافة خطوة',
       aiSuggest:'اقتراح ذكي', analyzing:'يحلل…', download:'تحميل التقرير',
       autoSave:'يُحفظ تلقائياً', aiError:'تعذّر الاتصال بالذكاء الاصطناعي',
       org:'Q-Insight للجودة الصحية', reportTitle:'خريطة تدفق العملية',
  },
  en:{ dir:'ltr' as const, title:'Smart Process Flowchart', badge:'AI-Powered',
       procLabel:'Process / Procedure Name', procPh:'e.g. Patient admission process…',
       objLabel:'Chart Objective', objPh:'Describe the objective of this flowchart…',
       stepText:'Step Text', stepNote:'Note (optional)', addStep:'+ Add Step',
       aiSuggest:'AI Suggest', analyzing:'Analyzing…', download:'Download Report',
       autoSave:'Auto-saved', aiError:'Could not connect to AI — try again',
       org:'Q-Insight Healthcare Quality', reportTitle:'Process Flowchart',
  },
};

const blank = (): FlowData => ({
  processName:'', objective:'',
  steps:[
    { id:'s1', type:'start',   text:'', note:'' },
    { id:'s2', type:'process', text:'', note:'' },
    { id:'s3', type:'end',     text:'', note:'' },
  ],
});

/* ── Flowchart SVG ─────────────────────────────────────── */
function FlowSVG({ steps, lang }:{ steps:FlowStep[]; lang:Lang }) {
  const validSteps = steps.filter(s=>s.text.trim());
  if(validSteps.length === 0) return (
    <div className="flex items-center justify-center h-32 text-slate-400 text-sm font-bold">
      {lang==='ar'?'أضف نصوص الخطوات لرؤية المخطط':'Add step text to see the flowchart'}
    </div>
  );

  const BOX_W=160, BOX_H=40, GAP=30, CX=200;
  const totalH = validSteps.length*(BOX_H+GAP)+GAP;
  const W=400;

  const renderShape = (step:FlowStep, cx:number, cy:number) => {
    const cfg = STEP_TYPES.find(t=>t.id===step.type)!;
    const hw=BOX_W/2, hh=BOX_H/2;
    const txt = step.text.length>22?step.text.slice(0,21)+'…':step.text;
    switch(cfg.shape){
      case 'oval':
        return <g key={step.id}>
          <ellipse cx={cx} cy={cy} rx={hw} ry={hh} fill={cfg.color+'22'} stroke={cfg.color} strokeWidth="2"/>
          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="800" fill={cfg.color}>{txt}</text>
        </g>;
      case 'diamond': {
        const pts=`${cx},${cy-hh} ${cx+hw},${cy} ${cx},${cy+hh} ${cx-hw},${cy}`;
        return <g key={step.id}>
          <polygon points={pts} fill={cfg.color+'22'} stroke={cfg.color} strokeWidth="2"/>
          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fontSize="9" fontWeight="700" fill={cfg.color}>{txt}</text>
        </g>;}
      case 'circle':
        return <g key={step.id}>
          <circle cx={cx} cy={cy} r={hh} fill={cfg.color+'22'} stroke={cfg.color} strokeWidth="2"/>
          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="700" fill={cfg.color}>{txt}</text>
        </g>;
      default:
        return <g key={step.id}>
          <rect x={cx-hw} y={cy-hh} width={BOX_W} height={BOX_H} rx="6" fill={cfg.color+'22'} stroke={cfg.color} strokeWidth="2"/>
          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="600" fill={cfg.color}>{txt}</text>
        </g>;
    }
  };

  return (
    <svg viewBox={`0 0 ${W} ${totalH}`} className="w-full" style={{fontFamily:'Arial,sans-serif',maxHeight:'400px'}}>
      <rect x="0" y="0" width={W} height={totalH} fill="#f8fafc" rx="8"/>
      {validSteps.map((step,i)=>{
        const cy = GAP + i*(BOX_H+GAP) + BOX_H/2;
        const nextCy = GAP + (i+1)*(BOX_H+GAP) + BOX_H/2;
        return <g key={step.id}>
          {i < validSteps.length-1 && (
            <>
              <line x1={CX} y1={cy+BOX_H/2} x2={CX} y2={nextCy-BOX_H/2-6} stroke="#cbd5e1" strokeWidth="2"/>
              <polygon points={`${CX},${nextCy-BOX_H/2} ${CX-5},${nextCy-BOX_H/2-8} ${CX+5},${nextCy-BOX_H/2-8}`} fill="#94a3b8"/>
            </>
          )}
          {renderShape(step, CX, cy)}
        </g>;
      })}
    </svg>
  );
}

/* ── Step type badge ─────────────────────────────── */
function TypeBadge({ type, lang, onChange }:{ type:StepType; lang:Lang; onChange:(t:StepType)=>void }) {
  const [open, setOpen] = useState(false);
  const cfg = STEP_TYPES.find(t=>t.id===type)!;
  return (
    <div className="relative">
      <button type="button" onClick={()=>setOpen(o=>!o)}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black border transition-colors"
        style={{background:cfg.color+'18',borderColor:cfg.color+'40',color:cfg.color}}>
        {lang==='ar'?cfg.ar:cfg.en} ▾
      </button>
      <AnimatePresence>
        {open&&(
          <motion.div initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0}}
            className="absolute top-full mt-1 z-10 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden min-w-[110px]">
            {STEP_TYPES.map(st=>(
              <button key={st.id} type="button" onClick={()=>{onChange(st.id);setOpen(false);}}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-black hover:bg-slate-50 transition-colors"
                style={{color:st.color}}>
                <span className="w-2 h-2 rounded-full shrink-0" style={{background:st.color}}/>
                {lang==='ar'?st.ar:st.en}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FlowchartModal({ template, onClose }:Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `flow_${template.id}`;
  const [data, setData] = useState<FlowData>(()=>{ try{ const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }catch{ return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError,   setAiError]   = useState('');
  const [savedAt,   setSavedAt]   = useState<Date|null>(null);

  const save = useCallback((d:FlowData)=>{ localStorage.setItem(LS_KEY,JSON.stringify(d)); setSavedAt(new Date()); },[LS_KEY]);
  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const updStep = (id:string, field:keyof FlowStep, val:string) =>
    setData(p=>({...p, steps:p.steps.map(s=>s.id===id?{...s,[field]:val}:s)}));
  const addStep = () => setData(p=>({...p, steps:[...p.steps.slice(0,-1), {id:Date.now().toString(),type:'process',text:'',note:''}, p.steps[p.steps.length-1]]}));
  const delStep = (id:string) => setData(p=>({...p, steps:p.steps.filter(s=>s.id!==id)}));
  const moveStep = (id:string, dir:-1|1) => {
    setData(p=>{
      const idx=p.steps.findIndex(s=>s.id===id);
      if(idx<0||(dir===-1&&idx===0)||(dir===1&&idx===p.steps.length-1)) return p;
      const arr=[...p.steps]; [arr[idx],arr[idx+dir]]=[arr[idx+dir],arr[idx]]; return {...p,steps:arr};
    });
  };

  const askAI = async () => {
    setAiLoading(true); setAiError('');
    const instr = lang==='ar'
      ? `لعملية "${data.processName||'العملية الصحية'}" في منشأة صحية: اذكر خطوات العملية بالترتيب (6-8 خطوات)، محدداً لكل خطوة نوعها (بداية/عملية/قرار/نهاية). الصيغة: النوع|نص الخطوة — النوع يكون: start أو process أو decision أو end. بدون مقدمة.`
      : `For process "${data.processName||'Healthcare Process'}": List process steps in order (6-8 steps), specifying type for each. Format: type|Step text — types: start, process, decision, end. No preamble.`;
    try {
      const res = await fetch('/api/smart-template',{ method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ templateType:`Flowchart — ${data.processName}`, fieldKey:'flow-steps', fieldLabel:data.processName||'Process Steps',
          language:lang, formData:{ processName:data.processName, objective:data.objective }, instruction:instr }) });
      const json = await res.json();
      if(!res.ok) throw new Error(json.error);
      const lines = (json.suggestion||'').split('\n').filter((l:string)=>l.includes('|'));
      if(lines.length>0){
        const newSteps = lines.slice(0,8).map((line:string,i:number)=>{
          const [typeStr, text] = line.split('|');
          const t2 = typeStr?.trim().toLowerCase() as StepType;
          const validType = STEP_TYPES.some(s=>s.id===t2) ? t2 : 'process';
          return { id:`ai-${i}-${Date.now()}`, type:validType, text:text?.trim()||'', note:'' };
        });
        setData(p=>({...p, steps:newSteps}));
      }
    } catch { setAiError(t.aiError); }
    setAiLoading(false);
  };

  const buildFlowSVG = (steps: FlowStep[]): string => {
    const valid = steps.filter(s=>s.text.trim());
    if(valid.length===0) return '';
    const BOX_W=180, BOX_H=44, GAP=32, CX=220, W=440;
    const totalH = valid.length*(BOX_H+GAP)+GAP;
    const shapes = valid.map((step,i)=>{
      const cfg = STEP_TYPES.find(st=>st.id===step.type)!;
      const cy = GAP + i*(BOX_H+GAP) + BOX_H/2;
      const nextCy = GAP + (i+1)*(BOX_H+GAP) + BOX_H/2;
      const txt = step.text.length>24?step.text.slice(0,23)+'…':step.text;
      const hw=BOX_W/2, hh=BOX_H/2;
      let shapeEl='';
      if(cfg.shape==='oval'){
        shapeEl=`<ellipse cx="${CX}" cy="${cy}" rx="${hw}" ry="${hh}" fill="${cfg.color}22" stroke="${cfg.color}" stroke-width="2"/>`;
      } else if(cfg.shape==='diamond'){
        shapeEl=`<polygon points="${CX},${cy-hh} ${CX+hw},${cy} ${CX},${cy+hh} ${CX-hw},${cy}" fill="${cfg.color}22" stroke="${cfg.color}" stroke-width="2"/>`;
      } else {
        shapeEl=`<rect x="${CX-hw}" y="${cy-hh}" width="${BOX_W}" height="${BOX_H}" rx="6" fill="${cfg.color}22" stroke="${cfg.color}" stroke-width="2"/>`;
      }
      const arrow = i<valid.length-1
        ? `<line x1="${CX}" y1="${cy+hh}" x2="${CX}" y2="${nextCy-hh-6}" stroke="#cbd5e1" stroke-width="2"/><polygon points="${CX},${nextCy-hh} ${CX-5},${nextCy-hh-8} ${CX+5},${nextCy-hh-8}" fill="#94a3b8"/>` : '';
      const stepNum = `<text x="${CX-hw+8}" y="${cy}" dominant-baseline="middle" font-size="8" font-weight="800" fill="${cfg.color}" opacity="0.8">${i+1}</text>`;
      return `${arrow}${shapeEl}${stepNum}<text x="${CX+4}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-size="10" font-weight="600" fill="${cfg.color}">${txt}</text>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${totalH}" width="${W}" height="${Math.min(totalH,600)}" style="font-family:Arial,sans-serif;background:#f8fafc;border-radius:8px">
<rect x="0" y="0" width="${W}" height="${totalH}" fill="#f8fafc" rx="8"/>
${shapes}
</svg>`;
  };

  const download = () => {
    save(data);
    const flowSVG = buildFlowSVG(data.steps);
    const stepRows = data.steps.map((s,i)=>{
      const cfg = STEP_TYPES.find(st=>st.id===s.type)!;
      return `<tr>
        <td style="padding:7px 10px;border:1px solid #e2e8f0;text-align:center;font-weight:800">${i+1}</td>
        <td style="padding:7px 10px;border:1px solid #e2e8f0;font-weight:700;color:${cfg.color}">${lang==='ar'?cfg.ar:cfg.en}</td>
        <td style="padding:7px 10px;border:1px solid #e2e8f0">${s.text}</td>
        <td style="padding:7px 10px;border:1px solid #e2e8f0;color:#64748b">${s.note||'—'}</td>
      </tr>`;
    }).join('');
    const html=`<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4;margin:15mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:16px;color:#1e293b}
.hdr{background:linear-gradient(135deg,#8b5cf6,#ec4899);color:#fff;padding:14px 20px;border-radius:8px;margin-bottom:14px;display:flex;justify-content:space-between}
h1{margin:0;font-size:16px;color:#fff}.org{font-size:9px;opacity:.8}
.proc{background:#faf5ff;border:2px solid #e9d5ff;border-radius:8px;padding:8px 12px;margin-bottom:12px;font-weight:800;font-size:13px;color:#7c3aed}
th{background:#f1f5f9;padding:7px 10px;border:1px solid #cbd5e1;font-weight:800;font-size:11px}
.layout{display:flex;gap:20px;align-items:flex-start}
.chart-col{flex-shrink:0;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden}
.table-col{flex:1}
.footer{margin-top:20px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.chart-col{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}</h1></div><div style="font-size:9px;opacity:.8">${new Date().toLocaleDateString(lang==='ar'?'ar-SA':'en-US',{year:'numeric',month:'long',day:'numeric'})}</div></div>
${data.processName?`<div class="proc">🔄 ${t.procLabel}: ${data.processName}</div>`:''}
${data.objective?`<p style="font-size:12px;color:#475569;margin-bottom:12px"><strong>${t.objLabel}:</strong> ${data.objective}</p>`:''}
<div class="layout">
${flowSVG?`<div class="chart-col">${flowSVG}</div>`:''}
<div class="table-col">
<table style="width:100%;border-collapse:collapse;font-size:12px">
  <thead><tr><th>#</th><th>${lang==='ar'?'النوع':'Type'}</th><th>${lang==='ar'?'نص الخطوة':'Step Text'}</th><th>${lang==='ar'?'ملاحظة':'Note'}</th></tr></thead>
  <tbody>${stepRows}</tbody>
</table>
</div></div>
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
        dir={t.dir} className="relative w-full max-w-5xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex-none p-5 bg-gradient-to-r from-violet-600 to-pink-600 text-white">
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
          <div className="grid grid-cols-2 gap-3 mt-3">
            <input value={data.processName} onChange={e=>setData(p=>({...p,processName:e.target.value}))}
              placeholder={t.procPh} dir={t.dir}
              className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none focus:bg-white/20"/>
            <input value={data.objective} onChange={e=>setData(p=>({...p,objective:e.target.value}))}
              placeholder={t.objPh} dir={t.dir}
              className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none focus:bg-white/20"/>
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Steps editor */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2 border-l border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-black text-slate-700">{lang==='ar'?'الخطوات':'Steps'}</h3>
              <button type="button" onClick={askAI} disabled={aiLoading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-black bg-violet-50 border border-violet-200 text-violet-600 hover:bg-violet-100 transition-colors disabled:opacity-60">
                {aiLoading?<><Loader2 size={13} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={13}/>{t.aiSuggest}</>}
              </button>
            </div>
            {aiError&&<div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12}/>{aiError}</div>}
            {data.steps.map((step,i)=>{
              const cfg=STEP_TYPES.find(s=>s.id===step.type)!;
              return (
                <div key={step.id} className="flex items-start gap-2 bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
                  <div className="flex flex-col items-center gap-0.5 shrink-0">
                    <span className="w-6 h-6 rounded-full text-white text-xs font-black flex items-center justify-center" style={{background:cfg.color}}>{i+1}</span>
                    <button type="button" onClick={()=>moveStep(step.id,-1)} disabled={i===0} className="p-0.5 text-slate-300 hover:text-slate-500 disabled:opacity-20"><ChevronUp size={12}/></button>
                    <button type="button" onClick={()=>moveStep(step.id,1)} disabled={i===data.steps.length-1} className="p-0.5 text-slate-300 hover:text-slate-500 disabled:opacity-20"><ChevronDown size={12}/></button>
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <TypeBadge type={step.type} lang={lang} onChange={v=>updStep(step.id,'type',v)}/>
                      <input value={step.text} onChange={e=>updStep(step.id,'text',e.target.value)}
                        dir={t.dir} placeholder={t.stepText}
                        className="flex-1 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all"/>
                    </div>
                    <input value={step.note} onChange={e=>updStep(step.id,'note',e.target.value)}
                      dir={t.dir} placeholder={t.stepNote}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-xs focus:outline-none focus:border-violet-300 transition-all"/>
                  </div>
                  {data.steps.length>2&&<button type="button" onClick={()=>delStep(step.id)} className="p-1.5 rounded-lg text-red-300 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"><Trash2 size={13}/></button>}
                </div>
              );
            })}
            <button type="button" onClick={addStep}
              className="w-full py-2.5 rounded-2xl border-2 border-dashed border-violet-200 text-violet-500 font-black text-sm hover:border-violet-400 hover:bg-violet-50 transition-all flex items-center justify-center gap-2">
              <Plus size={14}/>{t.addStep}
            </button>
          </div>

          {/* Flowchart preview */}
          <div className="w-64 flex-none border-s border-slate-100 bg-slate-50 overflow-y-auto p-3">
            <p className="text-xs font-black text-slate-400 mb-2 text-center">{lang==='ar'?'معاينة المخطط':'Chart Preview'}</p>
            <FlowSVG steps={data.steps} lang={lang}/>
          </div>
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt?`${t.autoSave} ${savedAt.toLocaleTimeString(lang==='ar'?'ar-SA':'en-US',{hour:'2-digit',minute:'2-digit'})}`:t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15}/>{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
