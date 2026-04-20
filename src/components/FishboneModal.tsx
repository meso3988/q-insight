'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Loader2, Zap, Plus, Trash2, Save, CheckCircle2, Languages, AlertTriangle, Sparkles, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FishboneTarget { id: string; nameAr: string; category: string; }
interface Props { template: FishboneTarget; onClose: () => void; }
type Lang = 'ar' | 'en';
type CatKey = 'people'|'methods'|'materials'|'equipment'|'environment'|'measurement';

const SY = 240;
const BONES = [
  { id:'people'      as CatKey, ar:'الكادر البشري',     en:'People',      c:'#6366f1', top:true,  sx:185, tx:72,  ty:62  },
  { id:'methods'     as CatKey, ar:'الإجراءات والطرق',  en:'Methods',     c:'#10b981', top:true,  sx:385, tx:272, ty:62  },
  { id:'materials'   as CatKey, ar:'المواد والأدوية',    en:'Materials',   c:'#f59e0b', top:true,  sx:580, tx:467, ty:62  },
  { id:'equipment'   as CatKey, ar:'المعدات والأجهزة',  en:'Equipment',   c:'#0ea5e9', top:false, sx:185, tx:72,  ty:418 },
  { id:'environment' as CatKey, ar:'البيئة والمكان',     en:'Environment', c:'#ec4899', top:false, sx:385, tx:272, ty:418 },
  { id:'measurement' as CatKey, ar:'القياس والبيانات',  en:'Measurement', c:'#8b5cf6', top:false, sx:580, tx:467, ty:418 },
] as const;
type Bone = typeof BONES[number];

interface FBData { problem:string; people:string[]; methods:string[]; materials:string[]; equipment:string[]; environment:string[]; measurement:string[]; }
const blank = ():FBData => ({ problem:'', people:[], methods:[], materials:[], equipment:[], environment:[], measurement:[] });

const T = {
  ar:{ dir:'rtl' as const, title:'مخطط عظمة السمكة الذكي', badge:'مدعوم بالذكاء الاصطناعي', download:'تحميل', downloadFull:'تحميل التقرير', autoSave:'يُحفظ تلقائياً', savedAt:'حُفظ', aiError:'تعذّر الاتصال بالذكاء الاصطناعي', probLabel:'المشكلة / الحدث', probPh:'اكتب وصف المشكلة هنا…', addCause:'+ إضافة سبب', clickBone:'اضغط على أحد محاور المخطط لتعديل أسبابه', causePh:'اكتب السبب هنا…', aiSuggest:'اقتراح ذكي', reportTitle:'مخطط تحليل السبب الجذري — عظمة السمكة', org:'Q-Insight للجودة الصحية' },
  en:{ dir:'ltr' as const, title:'Smart Fishbone Diagram', badge:'AI-Powered', download:'Download', downloadFull:'Download Report', autoSave:'Auto-saved', savedAt:'Saved', aiError:'Could not connect to AI — try again', probLabel:'Problem / Event', probPh:'Describe the problem here…', addCause:'+ Add Cause', clickBone:'Click a bone on the diagram to edit its causes', causePh:'Type a cause…', aiSuggest:'AI Suggest', reportTitle:'Root Cause Analysis — Fishbone Diagram', org:'Q-Insight Healthcare Quality Platform' },
};

const bp = (b:Bone, t:number) => ({ x: b.sx+t*(b.tx-b.sx), y: SY+t*(b.ty-SY) });
const trunc = (s:string, n=13) => s.length>n ? s.slice(0,n)+'…' : s;
// Split text into max 2 lines of maxChars each
const wrapLine = (text:string, maxChars=22):[string,string?] => {
  if(text.length<=maxChars) return [text];
  const cut=text.lastIndexOf(' ', maxChars);
  const at=cut>0?cut:maxChars;
  const l2=text.slice(at+1).trim();
  return [text.slice(0,at), l2.length>maxChars ? l2.slice(0,maxChars-1)+'…' : l2||undefined] as [string,string?];
};

/* ── SVG Diagram ─────────────────────────────────────────── */
function FishboneSVG({ data, lang, selected, onSelect, onProblemChange }:{
  data:FBData; lang:Lang; selected:CatKey|null;
  onSelect:(k:CatKey)=>void; onProblemChange:(v:string)=>void;
}) {
  const prob = data.problem;
  return (
    <svg viewBox="-100 -40 1060 560" className="w-full select-none" style={{fontFamily:'Arial,sans-serif'}}>
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.5"/>
          <stop offset="100%" stopColor="#6366f1"/>
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* bg */}
      <rect x="-100" y="-40" width="1060" height="560" fill="#f8fafc" rx="16"/>

      {/* spine */}
      <line x1="60" y1={SY} x2="718" y2={SY} stroke="url(#sg)" strokeWidth="3" strokeLinecap="round"/>
      <polygon points={`718,${SY-8} 736,${SY} 718,${SY+8}`} fill="#6366f1"/>

      {/* problem box — editable via foreignObject */}
      <rect x="728" y={SY-45} width="130" height="90" rx="12" fill="white" stroke="#6366f1" strokeWidth="2.5"/>
      <rect x="728" y={SY-45} width="130" height="90" rx="12" fill="#6366f1" fillOpacity="0.06"/>
      {/* pencil icon hint */}
      <text x="850" y={SY-28} fontSize="10" fill="#a5b4fc">✎</text>
      <foreignObject x="730" y={SY-42} width="126" height="84">
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',width:'100%',height:'100%',gap:'2px'}}>
          <span style={{fontSize:'8px',fontWeight:'800',color:'#a5b4fc',fontFamily:'Arial,sans-serif',letterSpacing:'0.5px'}}>
            {lang==='ar'?'المشكلة / الحدث':'Problem / Effect'}
          </span>
          <textarea
            value={data.problem}
            onChange={e=>onProblemChange(e.target.value)}
            placeholder={lang==='ar'?'اكتب هنا…':'Type here…'}
            dir={lang==='ar'?'rtl':'ltr'}
            rows={2}
            style={{
              width:'100%',flex:1,border:'none',background:'transparent',
              resize:'none',textAlign:'center',fontSize:'9px',fontWeight:'800',
              color:'#3730a3',outline:'none',fontFamily:'Arial,sans-serif',
              padding:'2px 4px',lineHeight:'1.3',
            }}
          />
        </div>
      </foreignObject>

      {/* bones */}
      {BONES.map(b=>{
        const sel = selected===b.id;
        const causes = (data[b.id]||[]).filter(c=>c.trim()).slice(0,4);
        const label = lang==='ar'?b.ar:b.en;
        const words2 = label.split(' ');
        return (
          <g key={b.id} onClick={()=>onSelect(b.id)} style={{cursor:'pointer'}}>
            {/* wide click area */}
            <line x1={b.sx} y1={SY} x2={b.tx} y2={b.ty} stroke="transparent" strokeWidth="22"/>
            {/* bone line */}
            <line x1={b.sx} y1={SY} x2={b.tx} y2={b.ty}
              stroke={sel?b.c:'#cbd5e1'} strokeWidth={sel?3.5:2} strokeLinecap="round"
              filter={sel?'url(#glow)':undefined}/>
            {/* tip circle */}
            <circle cx={b.tx} cy={b.ty} r={sel?30:25} fill={sel?b.c:'white'} stroke={b.c} strokeWidth="2.5"/>
            {sel&&<circle cx={b.tx} cy={b.ty} r="36" fill={b.c} fillOpacity="0.12"/>}
            {words2.slice(0,2).map((w,i)=>(
              <text key={i} x={b.tx} y={b.ty-6+i*13} textAnchor="middle" dominantBaseline="middle"
                fontSize="8.5" fontWeight="800" fill={sel?'white':b.c}>{trunc(w,7)}</text>
            ))}
            {/* spine dot */}
            <circle cx={b.sx} cy={SY} r={sel?5:3.5} fill={b.c}/>
            {/* sub-causes — horizontal branches, 2-line wrapped text */}
            {causes.slice(0,4).map((cause,ci)=>{
              const n=Math.min(causes.length,4);
              const tVal=(ci+1)/(n+1);
              const pt=bp(b,tVal);
              const subLen=42;
              const midX=pt.x - subLen/2;
              const LH=11; // line height
              const [l1,l2]=wrapLine(cause,22);
              // For top bones: lines go UP from bone; for bottom: DOWN
              const y1=b.top ? pt.y-(l2?20:9) : pt.y+16;
              const y2=b.top ? pt.y-9         : pt.y+27;
              return (
                <g key={ci}>
                  <line x1={pt.x-subLen} y1={pt.y} x2={pt.x} y2={pt.y}
                    stroke={b.c} strokeWidth="1.5" strokeLinecap="round" opacity={sel?1:0.6}/>
                  <circle cx={pt.x} cy={pt.y} r="2.5" fill={b.c} opacity="0.85"/>
                  <text x={midX} y={y1} textAnchor="middle"
                    fontSize={sel?9:8.5} fontWeight={sel?'700':'500'}
                    fill={sel?'#1e293b':'#475569'}>
                    {l1}
                  </text>
                  {l2&&(
                    <text x={midX} y={y2} textAnchor="middle"
                      fontSize={sel?9:8.5} fontWeight={sel?'700':'500'}
                      fill={sel?'#1e293b':'#64748b'}>
                      {l2}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* center label */}
      <text x="390" y="232" textAnchor="middle" fontSize="9" fill="#94a3b8" fontWeight="600">
        {lang==='ar'?'← اتجاه الأثر / التأثير':'Effect direction →'}
      </text>
    </svg>
  );
}

/* ── Category Editor ─────────────────────────────────────── */
function CategoryEditor({ boneId, data, setData, lang, aiLoading, onAI, aiError }:{
  boneId:CatKey; data:FBData; setData:(d:FBData)=>void;
  lang:Lang; aiLoading:boolean; onAI:()=>void; aiError:string;
}) {
  const t=T[lang];
  const bone=BONES.find(b=>b.id===boneId)!;
  const causes=data[boneId]||[];
  const label=lang==='ar'?bone.ar:bone.en;
  const upd=(i:number,v:string)=>{ const n=[...causes]; n[i]=v; setData({...data,[boneId]:n}); };
  const add=()=>setData({...data,[boneId]:[...causes,'']});
  const del=(i:number)=>setData({...data,[boneId]:causes.filter((_,j)=>j!==i)});

  return (
    <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="space-y-3">
      <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
        <div className="w-3 h-3 rounded-full shrink-0" style={{background:bone.c}}/>
        <span className="font-black text-slate-700 text-sm">{label}</span>
        <span className="text-xs text-slate-400">{causes.filter(c=>c.trim()).length} {lang==='ar'?'سبب':'causes'}</span>
        <div className="flex-1"/>
        <button type="button" onClick={onAI} disabled={aiLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-violet-50 border border-violet-200 text-violet-600 hover:bg-violet-100 transition-colors disabled:opacity-60">
          {aiLoading?<><Loader2 size={11} className="animate-spin"/>{lang==='ar'?'يحلل…':'Analyzing…'}</>
                    :<><Sparkles size={11}/>{t.aiSuggest}</>}
        </button>
      </div>
      {aiError&&(
        <div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          <AlertTriangle size={11}/>{aiError}
        </div>
      )}
      <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
        {causes.map((cause,i)=>(
          <div key={i} className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0" style={{background:bone.c}}>{i+1}</div>
            <input value={cause} onChange={e=>upd(i,e.target.value)} placeholder={t.causePh} dir={t.dir}
              className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder:text-slate-300 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 text-sm transition-all"/>
            <button type="button" onClick={()=>del(i)}
              className="w-7 h-7 rounded-xl flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors">
              <Trash2 size={13}/>
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={add}
        className="w-full py-2 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 text-sm font-bold hover:border-indigo-300 hover:text-indigo-500 transition-colors">
        {t.addCause}
      </button>
    </motion.div>
  );
}

/* ── SVG string builder (for print) ───────────────────────── */
function buildSVGStr(data:FBData, lang:Lang):string {
  const isAr=lang==='ar';
  const prob=data.problem||(isAr?'المشكلة':'Problem');
  const probWords=prob.split(' ');
  const probTextLines=probWords.slice(0,3).map((w:string,i:number)=>
    `<text x="793" y="${SY-12+i*15}" text-anchor="middle" font-size="10" font-weight="800" fill="#3730a3">${w.slice(0,12)}</text>`
  ).join('');

  const bonesSVG=BONES.map(b=>{
    const causes=(data[b.id]||[]).filter((c:string)=>c.trim()).slice(0,5);
    const label=isAr?b.ar:b.en;
    const labelWords=label.split(' ');
    const labelLines=labelWords.slice(0,2).map((w:string,i:number)=>
      `<text x="${b.tx}" y="${b.ty-5+i*13}" text-anchor="middle" dominant-baseline="middle" font-size="9" font-weight="800" fill="${b.c}">${w.slice(0,7)}</text>`
    ).join('');

    const visCauses=causes.slice(0,4);
    const subCauses=visCauses.map((cause:string,ci:number)=>{
      const n=Math.min(causes.length,4);
      const tVal=(ci+1)/(n+1);
      const ptx=b.sx+tVal*(b.tx-b.sx);
      const pty=SY+tVal*(b.ty-SY);
      const subLen=42;
      const midX=ptx-subLen/2;
      const [l1,l2]=wrapLine(cause,22);
      const y1=b.top ? pty-(l2?20:9) : pty+16;
      const y2=b.top ? pty-9         : pty+27;
      const l2Line=l2?`<text x="${midX.toFixed(1)}" y="${y2.toFixed(1)}" text-anchor="middle" font-size="8.5" fill="#64748b">${l2}</text>`:'';
      return `<line x1="${(ptx-subLen).toFixed(1)}" y1="${pty.toFixed(1)}" x2="${ptx.toFixed(1)}" y2="${pty.toFixed(1)}" stroke="${b.c}" stroke-width="1.5" stroke-linecap="round"/>
              <circle cx="${ptx.toFixed(1)}" cy="${pty.toFixed(1)}" r="2.5" fill="${b.c}" opacity="0.85"/>
              <text x="${midX.toFixed(1)}" y="${y1.toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="500" fill="#475569">${l1}</text>${l2Line}`;
    }).join('');

    return `
      <line x1="${b.sx}" y1="${SY}" x2="${b.tx}" y2="${b.ty}" stroke="${b.c}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="${b.tx}" cy="${b.ty}" r="26" fill="white" stroke="${b.c}" stroke-width="2.5"/>
      ${labelLines}
      <circle cx="${b.sx}" cy="${SY}" r="4" fill="${b.c}"/>
      ${subCauses}
    `;
  }).join('');

  return `<svg viewBox="-100 -40 1060 560" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;">
    <rect x="-100" y="-40" width="1060" height="560" fill="#f8fafc" rx="12"/>
    <defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#cbd5e1" stop-opacity="0.5"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs>
    <line x1="60" y1="${SY}" x2="718" y2="${SY}" stroke="url(#sg)" stroke-width="3" stroke-linecap="round"/>
    <polygon points="718,${SY-8} 736,${SY} 718,${SY+8}" fill="#6366f1"/>
    <rect x="728" y="${SY-45}" width="130" height="90" rx="12" fill="white" stroke="#6366f1" stroke-width="2.5"/>
    <rect x="728" y="${SY-45}" width="130" height="90" rx="12" fill="#6366f1" fill-opacity="0.08"/>
    <text x="793" y="${SY-30}" text-anchor="middle" font-size="8" font-weight="800" fill="#a5b4fc">${isAr?'المشكلة / الحدث':'Problem / Effect'}</text>
    ${probTextLines}
    ${bonesSVG}
    <text x="390" y="232" text-anchor="middle" font-size="9" fill="#94a3b8" font-weight="600">${isAr?'← اتجاه الأثر':'Effect direction →'}</text>
  </svg>`;
}

/* ── Print HTML ──────────────────────────────────────────── */
function buildPrintHTML(data:FBData, lang:Lang):string {
  const t=T[lang]; const isAr=lang==='ar';
  const svgStr=buildSVGStr(data,lang);
  const catRow=(b:Bone)=>{
    const causes=(data[b.id]||[]).filter((c:string)=>c.trim());
    if(!causes.length) return '';
    const label=isAr?b.ar:b.en;
    return `<tr>
      <td style="font-weight:800;padding:8px 12px;background:${b.c}15;border:1px solid ${b.c}30;color:${b.c};white-space:nowrap;vertical-align:top">${label}</td>
      <td style="padding:8px 12px;border:1px solid #e2e8f0">${causes.map((c:string,i:number)=>`<span style="display:inline-block;background:#f1f5f9;border-radius:6px;padding:2px 8px;margin:2px 3px;font-size:11px">${i+1}. ${c}</span>`).join('')}</td>
    </tr>`;
  };
  return `<!DOCTYPE html>
<html dir="${t.dir}" lang="${lang}">
<head>
  <meta charset="UTF-8">
  <title>${t.reportTitle}</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, sans-serif; direction: ${t.dir}; background: #fff; color: #1e293b; margin: 0; padding: 20px; }
    .hdr { background: linear-gradient(135deg,#4f46e5,#7c3aed); color: #fff; padding: 16px 24px; border-radius: 10px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; }
    h1 { font-size: 18px; margin: 0; color: #fff; }
    .org { font-size: 10px; opacity: .7; margin-bottom: 3px; }
    .date { font-size: 10px; opacity: .7; }
    .prob { background:#f0f4ff; border:2px solid #c7d2fe; border-radius:10px; padding:10px 16px; margin-bottom:14px; font-size:13px; font-weight:800; color:#3730a3; }
    .diagram { margin: 0 0 14px; border-radius: 10px; overflow: hidden; border: 1px solid #e2e8f0; }
    h2 { color:#4f46e5; font-size:13px; font-weight:800; margin:14px 0 8px; padding-${isAr?'right':'left'}:10px; border-${isAr?'right':'left'}:3px solid #4f46e5; }
    table { width:100%; border-collapse:collapse; font-size:12px; }
    .footer { margin-top:20px; padding-top:12px; border-top:1px solid #e2e8f0; font-size:10px; color:#94a3b8; text-align:center; }
    @media print {
      .hdr { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="hdr">
    <div>
      <div class="org">${t.org}</div>
      <h1>${t.reportTitle}</h1>
    </div>
    <div class="date">${new Date().toLocaleDateString(isAr?'ar-SA':'en-US',{year:'numeric',month:'long',day:'numeric'})}</div>
  </div>
  ${data.problem?`<div class="prob">🎯 ${isAr?'المشكلة / الحدث':'Problem / Effect'}: ${data.problem}</div>`:''}
  <div class="diagram">${svgStr}</div>
  <h2>📊 ${isAr?'الأسباب حسب المحور':'Causes by Category'}</h2>
  <table>${BONES.map(catRow).join('')}</table>
  <div class="footer">${t.org} — ${t.reportTitle}</div>
  <script>window.onload=function(){setTimeout(function(){window.print();},400);}</script>
</body>
</html>`;
}

/* ════════════════════════════════════════════════════════════
   Main Component
════════════════════════════════════════════════════════════ */
export default function FishboneModal({ template, onClose }:Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `fishbone_${template.id}`;

  const [data, setData] = useState<FBData>(()=>{
    try { const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }
    catch { return blank(); }
  });
  const [selected, setSelected] = useState<CatKey|null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [savedAt, setSavedAt] = useState<Date|null>(null);

  const save = useCallback((d:FBData)=>{ localStorage.setItem(LS_KEY,JSON.stringify(d)); setSavedAt(new Date()); },[LS_KEY]);
  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const askAI = async () => {
    if(!selected) return;
    setAiLoading(true); setAiError('');
    const bone=BONES.find(b=>b.id===selected)!;
    const label=lang==='ar'?bone.ar:bone.en;
    try {
      const instrAr =
        `اذكر من 4 إلى 5 أسباب محتملة أو أمثلة على إخفاقات وضعف حقيقية في محور "${label}" والتي قد تؤدي إلى المشكلة: "${data.problem||'الحادثة المذكورة'}". ` +
        `اجعل كل سبب قصيراً ومباشراً (6-10 كلمات)، في سطر منفصل، بدون ترقيم ولا مقدمة، تبدأ مباشرةً بالأسباب.`;
      const instrEn =
        `List 4-5 specific root causes or real failure examples within the "${label}" category that could contribute to: "${data.problem||'the mentioned incident'}". ` +
        `Each cause short and direct (6-10 words), one per line, no numbering, no preamble—start directly with the causes.`;

      const res=await fetch('/api/smart-template',{
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          templateType:lang==='ar'?`مخطط عظمة السمكة — محور: ${label}`:`Fishbone Diagram — Category: ${label}`,
          fieldKey:selected, fieldLabel:label,
          formData:{ problem:data.problem, currentCauses:(data[selected]||[]).filter(c=>c.trim()) },
          language:lang,
          instruction: lang==='ar' ? instrAr : instrEn,
        }),
      });
      const json=await res.json();
      if(!res.ok) throw new Error(json.error);
      // Parse suggestion — could be multiple lines → split into causes
      const suggestion:string = json.suggestion||'';
      const newCauses = suggestion.split(/\n|،|,/).map((s:string)=>s.replace(/^[-•*\d.]+\s*/,'').trim()).filter((s:string)=>s.length>2).slice(0,5);
      const existing=(data[selected]||[]).filter(c=>c.trim());
      setData(prev=>({...prev,[selected]:[...existing,...newCauses]}));
    } catch { setAiError(t.aiError); }
    setAiLoading(false);
  };

  const download=()=>{
    save(data);
    const html=buildPrintHTML(data,lang);
    const win=window.open('','_blank');
    if(win){ win.document.write(html); win.document.close(); }
  };

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/40 backdrop-blur-sm"
      onClick={e=>{if(e.target===e.currentTarget)onClose();}}>

      <motion.div initial={{opacity:0,scale:0.95,y:16}} animate={{opacity:1,scale:1,y:0}}
        exit={{opacity:0,scale:0.95,y:16}} transition={{type:'spring',damping:28,stiffness:320}}
        dir={t.dir}
        className="w-full max-w-4xl max-h-[94vh] flex flex-col bg-white rounded-3xl shadow-2xl shadow-slate-900/20 border border-slate-200 overflow-hidden">

        {/* ── Header ── */}
        <div className="flex-none px-6 py-4 bg-gradient-to-l from-indigo-600 to-violet-600 relative overflow-hidden">
          <motion.div className="absolute inset-0 opacity-20"
            style={{background:'radial-gradient(ellipse at 70% 50%,rgba(255,255,255,0.3),transparent 70%)'}}/>
          <div className="relative flex items-center justify-between gap-3">
            {/* title */}
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center border border-white/30">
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
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-white/90 text-[10px] font-black">{t.badge}</span>
                </div>
                <p className="text-white/70 text-xs mt-0.5">{template.nameAr}</p>
              </div>
            </div>
            {/* controls */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex rounded-xl overflow-hidden border border-white/30 text-xs font-black">
                {(['ar','en'] as Lang[]).map(l=>(
                  <button type="button" key={l} onClick={()=>setLang(l)}
                    className={cn('px-3 py-1.5 flex items-center gap-1 transition-colors',lang===l?'bg-white text-indigo-600':'text-white/70 hover:bg-white/10')}>
                    <Languages size={10}/>{l==='ar'?'ع':'EN'}
                  </button>
                ))}
              </div>
              {savedAt&&(
                <div className="flex items-center gap-1 text-white/70 text-xs">
                  <CheckCircle2 size={11} className="text-emerald-300"/>
                  <span>{t.savedAt}</span>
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
          {/* problem input in header */}
          <div className="relative mt-3">
            <input value={data.problem} onChange={e=>setData({...data,problem:e.target.value})}
              placeholder={t.probPh} dir={t.dir}
              className="w-full px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none focus:bg-white/20 transition-all"/>
            <span className="absolute top-2.5 text-white/50 text-xs font-bold" style={lang==='ar'?{left:'12px'}:{right:'12px'}}>{t.probLabel}</span>
          </div>
        </div>

        {/* ── SVG Diagram ── */}
        <div className="flex-none bg-slate-50 border-b border-slate-200 p-3">
          <FishboneSVG data={data} lang={lang} selected={selected} onSelect={setSelected}
            onProblemChange={v=>setData(p=>({...p,problem:v}))}/>
        </div>

        {/* ── Editor panel ── */}
        <div className="flex-1 overflow-y-auto bg-white">
          {/* Category tabs */}
          <div className="flex gap-1.5 p-3 pb-0 flex-wrap">
            {BONES.map(b=>{
              const label=lang==='ar'?b.ar:b.en;
              const count=(data[b.id]||[]).filter(c=>c.trim()).length;
              return (
                <button type="button" key={b.id} onClick={()=>setSelected(b.id)}
                  className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black border transition-all',
                    selected===b.id
                      ?'text-white border-transparent shadow-sm'
                      :'bg-white border-slate-200 text-slate-500 hover:border-slate-300')}
                  style={selected===b.id?{background:b.c}:{}}>
                  <span>{trunc(label,8)}</span>
                  {count>0&&<span className={cn('w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black',selected===b.id?'bg-white/30 text-white':'bg-slate-100 text-slate-500')}>{count}</span>}
                </button>
              );
            })}
          </div>

          <div className="p-4">
            <AnimatePresence mode="wait">
              {selected ? (
                <CategoryEditor key={selected} boneId={selected} data={data} setData={setData}
                  lang={lang} aiLoading={aiLoading} onAI={askAI} aiError={aiError}/>
              ) : (
                <motion.div initial={{opacity:0}} animate={{opacity:1}}
                  className="flex flex-col items-center justify-center py-8 text-slate-400 text-sm gap-2">
                  <Brain size={28} className="text-slate-300"/>
                  <span>{t.clickBone}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="flex-none px-5 py-3.5 border-t border-slate-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-xs">
            <Save size={12}/><span>{t.autoSave}</span>
          </div>
          <button type="button" onClick={download}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black text-sm hover:from-indigo-500 hover:to-violet-500 transition-all shadow-md shadow-indigo-200">
            <Download size={15}/>{t.downloadFull}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
