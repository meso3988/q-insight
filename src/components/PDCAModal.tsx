'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages } from 'lucide-react';

type Lang = 'ar' | 'en';
type Phase = 'plan' | 'do' | 'check' | 'act';
interface PhaseData { [key: string]: string }
interface PDCAData { processName: string; plan: PhaseData; do: PhaseData; check: PhaseData; act: PhaseData; }
export interface PDCATarget { id: string; nameAr: string; category: string; }
interface Props { template: PDCATarget; onClose: () => void; }

const PHASES = [
  { id:'plan'  as Phase, letter:'P', color:'#3b82f6', ar:'خطط',   en:'Plan',
    fields:[{key:'problem',ar:'وصف المشكلة الحالية',en:'Problem description'},{key:'goal',ar:'الهدف المطلوب تحقيقه',en:'Goal to achieve'},{key:'causes',ar:'الأسباب الجذرية المحددة',en:'Root causes identified'},{key:'actions',ar:'الإجراءات والتدخلات المخططة',en:'Planned actions'}]},
  { id:'do'    as Phase, letter:'D', color:'#10b981', ar:'نفّذ',  en:'Do',
    fields:[{key:'steps',ar:'خطوات التنفيذ التفصيلية',en:'Implementation steps'},{key:'responsible',ar:'المسؤولون عن التنفيذ',en:'Responsible persons'},{key:'timeline',ar:'الجدول الزمني والمراحل',en:'Timeline & milestones'},{key:'resources',ar:'الموارد والمتطلبات',en:'Resources required'}]},
  { id:'check' as Phase, letter:'C', color:'#f59e0b', ar:'تحقق', en:'Check',
    fields:[{key:'results',ar:'النتائج الفعلية بعد التنفيذ',en:'Actual results'},{key:'comparison',ar:'مقارنة النتائج بالأهداف',en:'Results vs. goals'},{key:'gaps',ar:'الفجوات والانحرافات',en:'Gaps and deviations'},{key:'metrics',ar:'مؤشرات الأداء المستخدمة',en:'KPIs used'}]},
  { id:'act'   as Phase, letter:'A', color:'#ef4444', ar:'تصرف', en:'Act',
    fields:[{key:'lessons',ar:'الدروس المستفادة',en:'Lessons learned'},{key:'standardize',ar:'إجراءات التوحيد والتثبيت',en:'Standardization actions'},{key:'nextCycle',ar:'ما يُرفع للدورة القادمة',en:'Input for next cycle'},{key:'decisions',ar:'القرارات المتخذة',en:'Decisions made'}]},
];

const T = {
  ar:{ dir:'rtl' as const, title:'نموذج دورة PDCA الذكي', badge:'مدعوم بالذكاء الاصطناعي',
       procLabel:'اسم العملية / المشروع', procPh:'أدخل اسم العملية أو المشروع هنا…',
       aiSuggest:'اقتراح ذكي', analyzing:'يحلل…', download:'تحميل التقرير',
       autoSave:'يُحفظ تلقائياً', aiError:'تعذّر الاتصال بالذكاء الاصطناعي',
       org:'Q-Insight للجودة الصحية', reportTitle:'نموذج دورة PDCA للتحسين المستمر' },
  en:{ dir:'ltr' as const, title:'Smart PDCA Cycle Form', badge:'AI-Powered',
       procLabel:'Process / Project Name', procPh:'Enter process or project name…',
       aiSuggest:'AI Suggest', analyzing:'Analyzing…', download:'Download Report',
       autoSave:'Auto-saved', aiError:'Could not connect to AI — try again',
       org:'Q-Insight Healthcare Quality', reportTitle:'PDCA Cycle — Continuous Improvement Form' },
};

const blank = (): PDCAData => ({ processName:'', plan:{}, do:{}, check:{}, act:{} });

function PDCAWheel({ active, onSelect }:{ active:Phase; onSelect:(p:Phase)=>void }) {
  const R=78, cx=100, cy=100;
  const quads = [
    { id:'plan'  as Phase, path:`M${cx},${cy} L${cx},${cy-R} A${R},${R},0,0,1,${cx+R},${cy} Z`, lx:cx+30, ly:cy-30, color:'#3b82f6', letter:'P' },
    { id:'do'    as Phase, path:`M${cx},${cy} L${cx+R},${cy} A${R},${R},0,0,1,${cx},${cy+R} Z`, lx:cx+30, ly:cy+30, color:'#10b981', letter:'D' },
    { id:'check' as Phase, path:`M${cx},${cy} L${cx},${cy+R} A${R},${R},0,0,1,${cx-R},${cy} Z`, lx:cx-30, ly:cy+30, color:'#f59e0b', letter:'C' },
    { id:'act'   as Phase, path:`M${cx},${cy} L${cx-R},${cy} A${R},${R},0,0,1,${cx},${cy-R} Z`, lx:cx-30, ly:cy-30, color:'#ef4444', letter:'A' },
  ];
  return (
    <svg viewBox="0 0 200 200" className="w-full max-w-[148px] mx-auto cursor-pointer select-none">
      {quads.map(q=>(
        <g key={q.id} onClick={()=>onSelect(q.id)}>
          <path d={q.path} fill={active===q.id ? q.color : q.color+'44'} stroke="white" strokeWidth="3" style={{transition:'fill .2s'}}/>
          <text x={q.lx} y={q.ly} textAnchor="middle" dominantBaseline="middle" fontSize="26" fontWeight="900" fill={active===q.id?'white':q.color}>{q.letter}</text>
        </g>
      ))}
      <circle cx={cx} cy={cy} r="22" fill="white" stroke="#e2e8f0" strokeWidth="2"/>
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fontSize="9" fontWeight="800" fill="#475569">PDCA</text>
    </svg>
  );
}

export default function PDCAModal({ template, onClose }:Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `pdca_${template.id}`;
  const [data, setData] = useState<PDCAData>(()=>{ try{ const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }catch{ return blank(); } });
  const [active, setActive] = useState<Phase>('plan');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiField,   setAiField]   = useState<string|null>(null);
  const [aiError,   setAiError]   = useState('');
  const [savedAt,   setSavedAt]   = useState<Date|null>(null);

  const save = useCallback((d:PDCAData)=>{ localStorage.setItem(LS_KEY,JSON.stringify(d)); setSavedAt(new Date()); },[LS_KEY]);
  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const upd = (phase:Phase, key:string, val:string) =>
    setData(p=>({...p, [phase]:{...p[phase],[key]:val}}));

  const askAI = async (phase:Phase, key:string, ar:string, en:string) => {
    setAiLoading(true); setAiError(''); setAiField(`${phase}-${key}`);
    const ph = PHASES.find(p=>p.id===phase)!;
    const phLabel = lang==='ar' ? ph.ar : ph.en;
    const fLabel  = lang==='ar' ? ar : en;
    const instr = lang==='ar'
      ? `في مرحلة "${phLabel}" من دورة PDCA لعملية "${data.processName||'التحسين المستمر'}": اكتب محتوى مهنياً ومختصراً لحقل "${fLabel}" في منشأة صحية، 3-4 جمل عملية مباشرة بدون مقدمة.`
      : `In PDCA phase "${phLabel}" for process "${data.processName||'Continuous Improvement'}": Write professional concise content for "${fLabel}" in a healthcare facility, 3-4 practical sentences, no preamble.`;
    try {
      const ctx:Record<string,string> = { processName:data.processName };
      Object.entries(data[phase]).forEach(([k,v])=>{ if(v) ctx[k]=v; });
      const res = await fetch('/api/smart-template',{ method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ templateType:`PDCA — ${phLabel}`, fieldKey:key, fieldLabel:fLabel, language:lang, formData:ctx, instruction:instr }) });
      const json = await res.json();
      if(!res.ok) throw new Error(json.error);
      upd(phase, key, json.suggestion||'');
    } catch { setAiError(t.aiError); }
    setAiLoading(false); setAiField(null);
  };

  const buildWheelSVG = (): string => {
    const R=88, cx=120, cy=120;
    const quads=[
      {id:'plan',path:`M${cx},${cy} L${cx},${cy-R} A${R},${R},0,0,1,${cx+R},${cy} Z`,lx:cx+30,ly:cy-32,c:'#3b82f6',l:'P'},
      {id:'do',  path:`M${cx},${cy} L${cx+R},${cy} A${R},${R},0,0,1,${cx},${cy+R} Z`,lx:cx+32,ly:cy+32,c:'#10b981',l:'D'},
      {id:'check',path:`M${cx},${cy} L${cx},${cy+R} A${R},${R},0,0,1,${cx-R},${cy} Z`,lx:cx-30,ly:cy+32,c:'#f59e0b',l:'C'},
      {id:'act', path:`M${cx},${cy} L${cx-R},${cy} A${R},${R},0,0,1,${cx},${cy-R} Z`,lx:cx-30,ly:cy-32,c:'#ef4444',l:'A'},
    ];
    const qs=quads.map(q=>`<path d="${q.path}" fill="${q.c}33" stroke="white" stroke-width="3"/><text x="${q.lx}" y="${q.ly}" text-anchor="middle" dominant-baseline="middle" font-size="28" font-weight="900" fill="${q.c}">${q.l}</text>`).join('');
    const labels=quads.map(q=>{
      const ph=PHASES.find(p=>p.id===q.id)!;
      const filled=Object.values(data[ph.id]).some((v:unknown)=>(v as string)?.trim());
      return `<circle cx="${q.lx}" cy="${q.ly+24}" r="5" fill="${filled?q.c:q.c+'44'}"/>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240" style="font-family:Arial,sans-serif">
<circle cx="${cx}" cy="${cy}" r="${R+4}" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>${qs}
<circle cx="${cx}" cy="${cy}" r="26" fill="white" stroke="#e2e8f0" stroke-width="2"/>
<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-size="10" font-weight="800" fill="#475569">PDCA</text>
${labels}</svg>`;
  };

  const download = () => {
    save(data);
    const wheelSVG = buildWheelSVG();
    const phaseRows = PHASES.map(ph=>{
      const phLabel = lang==='ar'?ph.ar:ph.en;
      const rows = ph.fields.map(f=>{
        const val = (data[ph.id] as Record<string,string>)[f.key]||'';
        const fl  = lang==='ar'?f.ar:f.en;
        return `<tr><td style="padding:8px 12px;font-weight:700;background:${ph.color}15;border:1px solid ${ph.color}30;color:${ph.color};white-space:nowrap">${fl}</td><td style="padding:8px 12px;border:1px solid #e2e8f0;white-space:pre-wrap">${val||'—'}</td></tr>`;
      }).join('');
      return `<h3 style="color:${ph.color};margin:16px 0 6px;padding-right:10px;border-right:4px solid ${ph.color}">${ph.letter}. ${phLabel}</h3><table style="width:100%;border-collapse:collapse;font-size:12px">${rows}</table>`;
    }).join('');
    const html=`<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4;margin:15mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:20px;color:#1e293b}
.hdr{background:linear-gradient(135deg,#3b82f6,#8b5cf6);color:#fff;padding:18px 24px;border-radius:10px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center}
h1{margin:0;font-size:18px;color:#fff}.org{font-size:10px;opacity:.7}
.proc{background:#eff6ff;border:2px solid #bfdbfe;border-radius:8px;padding:10px 14px;margin-bottom:14px;font-weight:800;font-size:13px;color:#1d4ed8}
.footer{margin-top:28px;padding-top:10px;border-top:1px solid #e2e8f0;font-size:10px;color:#94a3b8;text-align:center}
@media print{.hdr{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}</h1></div><div style="display:flex;align-items:center;gap:16px">${wheelSVG}<div style="font-size:10px;opacity:.7">${new Date().toLocaleDateString(lang==='ar'?'ar-SA':'en-US',{year:'numeric',month:'long',day:'numeric'})}</div></div></div>
${data.processName?`<div class="proc">🔄 ${t.procLabel}: ${data.processName}</div>`:''}
${phaseRows}<div class="footer">${t.org} — ${t.reportTitle}</div>
<script>window.onload=function(){setTimeout(function(){window.print();},400);}</script></body></html>`;
    const win=window.open('','_blank'); if(win){win.document.write(html);win.document.close();}
  };

  const phase = PHASES.find(p=>p.id===active)!;

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/40 backdrop-blur-sm"
      onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <motion.div initial={{opacity:0,scale:0.95,y:16}} animate={{opacity:1,scale:1,y:0}}
        exit={{opacity:0,scale:0.95}} transition={{type:'spring',damping:28,stiffness:320}}
        dir={t.dir} className="relative w-full max-w-3xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex-none p-5 bg-gradient-to-r from-blue-600 to-violet-600 text-white">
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
          <input value={data.processName} onChange={e=>setData(p=>({...p,processName:e.target.value}))}
            placeholder={t.procPh} dir={t.dir}
            className="mt-3 w-full px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none focus:bg-white/20"/>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50">
          {/* Wheel + Phase tabs */}
          <div className="flex items-center gap-4 p-4 bg-white border-b border-slate-100">
            <PDCAWheel active={active} onSelect={p=>{setActive(p);setAiError('');}}/>
            <div className="flex-1 space-y-1.5">
              {PHASES.map(p=>(
                <button key={p.id} type="button" onClick={()=>{setActive(p.id);setAiError('');}}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-black"
                  style={{background:active===p.id?p.color+'18':'transparent', color:active===p.id?p.color:'#64748b', border:`2px solid ${active===p.id?p.color+'60':'#f1f5f9'}`}}>
                  <span className="w-7 h-7 rounded-full flex items-center justify-center text-white text-sm font-black shrink-0"
                    style={{background:active===p.id?p.color:p.color+'55'}}>{p.letter}</span>
                  {lang==='ar'?p.ar:p.en}
                  {Object.values(data[p.id]).some((v:unknown)=>(v as string)?.trim()) &&
                    <span className="w-2 h-2 rounded-full ms-auto shrink-0" style={{background:p.color}}/>}
                </button>
              ))}
            </div>
          </div>

          {/* Fields */}
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="p-4 space-y-3">
              {phase.fields.map(f=>{
                const val=(data[active] as Record<string,string>)[f.key]||'';
                const fLabel=lang==='ar'?f.ar:f.en;
                const loading=aiLoading&&aiField===`${active}-${f.key}`;
                return (
                  <div key={f.key} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-black text-slate-700 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{background:phase.color}}/>
                        {fLabel}
                      </label>
                      <button type="button" onClick={()=>askAI(active,f.key,f.ar,f.en)} disabled={aiLoading}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black border transition-colors disabled:opacity-60"
                        style={{background:phase.color+'12',borderColor:phase.color+'40',color:phase.color}}>
                        {loading?<><Loader2 size={11} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={11}/>{t.aiSuggest}</>}
                      </button>
                    </div>
                    <textarea value={val} onChange={e=>upd(active,f.key,e.target.value)} dir={t.dir} rows={3}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all leading-relaxed"
                      placeholder={lang==='ar'?`اكتب ${fLabel} هنا…`:`Enter ${fLabel} here…`}/>
                  </div>
                );
              })}
              {aiError&&<div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12}/>{aiError}</div>}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt?`${t.autoSave} ${savedAt.toLocaleTimeString(lang==='ar'?'ar-SA':'en-US',{hour:'2-digit',minute:'2-digit'})}`:t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15}/>{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
