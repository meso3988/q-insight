'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2 } from 'lucide-react';

type Lang = 'ar' | 'en';
type Quadrant = 'q1' | 'q2' | 'q3' | 'q4';
interface MatrixItem { id: string; text: string; }
interface MatrixData { projectName: string; q1: MatrixItem[]; q2: MatrixItem[]; q3: MatrixItem[]; q4: MatrixItem[]; notes: string; }
export interface PriorityMatrixTarget { id: string; nameAr: string; category: string; }
interface Props { template: PriorityMatrixTarget; onClose: () => void; }

const QUADS = [
  { id:'q1' as Quadrant, ar:'عاجل + مهم', en:'Urgent + Important', sub:{ar:'افعل الآن',en:'Do First'}, color:'#ef4444', bg:'#fef2f2', border:'#fecaca', emoji:'🔴' },
  { id:'q2' as Quadrant, ar:'غير عاجل + مهم', en:'Not Urgent + Important', sub:{ar:'جدوله',en:'Schedule'}, color:'#3b82f6', bg:'#eff6ff', border:'#bfdbfe', emoji:'🔵' },
  { id:'q3' as Quadrant, ar:'عاجل + غير مهم', en:'Urgent + Not Important', sub:{ar:'فوّضه',en:'Delegate'}, color:'#f59e0b', bg:'#fffbeb', border:'#fde68a', emoji:'🟡' },
  { id:'q4' as Quadrant, ar:'غير عاجل + غير مهم', en:'Not Urgent + Not Important', sub:{ar:'تخلص منه',en:'Eliminate'}, color:'#94a3b8', bg:'#f8fafc', border:'#e2e8f0', emoji:'⚪' },
];

const T = {
  ar:{ dir:'rtl' as const, title:'مصفوفة الأولويات الذكية (أيزنهاور)', badge:'مدعوم بالذكاء الاصطناعي',
       projLabel:'اسم المشروع / القسم', projPh:'مثال: قسم الجودة…',
       itemPh:'أضف مهمة أو قراراً…', addItem:'+ إضافة', aiSuggest:'اقتراح ذكي', analyzing:'يحلل…',
       download:'تحميل التقرير', autoSave:'يُحفظ تلقائياً', aiError:'تعذّر الاتصال بالذكاء الاصطناعي',
       notesLabel:'ملاحظات وأولويات تنفيذية', notesPh:'أضف ملاحظاتك…',
       org:'Q-Insight للجودة الصحية', reportTitle:'مصفوفة الأولويات — مصفوفة أيزنهاور' },
  en:{ dir:'ltr' as const, title:'Smart Priority Matrix (Eisenhower)', badge:'AI-Powered',
       projLabel:'Project / Department Name', projPh:'e.g. Quality Department…',
       itemPh:'Add a task or decision…', addItem:'+ Add', aiSuggest:'AI Suggest', analyzing:'Analyzing…',
       download:'Download Report', autoSave:'Auto-saved', aiError:'Could not connect to AI — try again',
       notesLabel:'Notes & Executive Priorities', notesPh:'Add your notes…',
       org:'Q-Insight Healthcare Quality', reportTitle:'Priority Matrix — Eisenhower Matrix' },
};

const newItem = (): MatrixItem => ({ id: Date.now().toString(), text: '' });
const blank = (): MatrixData => ({ projectName:'', notes:'', q1:[newItem()], q2:[newItem()], q3:[newItem()], q4:[newItem()] });

export default function PriorityMatrixModal({ template, onClose }:Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `pmatrix_${template.id}`;
  const [data, setData] = useState<MatrixData>(()=>{ try{ const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }catch{ return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiQuad,   setAiQuad]   = useState<string|null>(null);
  const [aiError,   setAiError]   = useState('');
  const [savedAt,   setSavedAt]   = useState<Date|null>(null);

  const save = useCallback((d:MatrixData)=>{ localStorage.setItem(LS_KEY,JSON.stringify(d)); setSavedAt(new Date()); },[LS_KEY]);
  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const updItem=(q:Quadrant,id:string,text:string)=>setData(p=>({...p,[q]:p[q].map((i:MatrixItem)=>i.id===id?{...i,text}:i)}));
  const addItem=(q:Quadrant)=>setData(p=>({...p,[q]:[...p[q],newItem()]}));
  const delItem=(q:Quadrant,id:string)=>setData(p=>({...p,[q]:p[q].filter((i:MatrixItem)=>i.id!==id)}));

  const askAI=async(q:Quadrant)=>{
    const qcfg=QUADS.find(x=>x.id===q)!;
    setAiLoading(true); setAiError(''); setAiQuad(q);
    const qLabel=lang==='ar'?qcfg.ar:qcfg.en;
    const subLabel=lang==='ar'?qcfg.sub.ar:qcfg.sub.en;
    const instr=lang==='ar'
      ?`لمشروع "${data.projectName||'المشروع الصحي'}" في منشأة صحية: اذكر 4-5 مهام أو قرارات تنتمي لربع "${qLabel}" (${subLabel}) في مصفوفة أيزنهاور. كل مهمة في سطر، جمل قصيرة مباشرة، بدون ترقيم.`
      :`For project "${data.projectName||'healthcare project'}": List 4-5 tasks or decisions belonging to "${qLabel}" (${subLabel}) quadrant of the Eisenhower matrix. One per line, short direct phrases, no numbering.`;
    try{
      const res=await fetch('/api/smart-template',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({templateType:'Priority Matrix',fieldKey:q,fieldLabel:qLabel,language:lang,formData:{projectName:data.projectName},instruction:instr})});
      const json=await res.json(); if(!res.ok)throw new Error();
      const lines=(json.suggestion||'').split('\n').filter((l:string)=>l.trim());
      if(lines.length>0) setData(p=>({...p,[q]:lines.slice(0,6).map((text:string,i:number)=>({id:`ai-${i}-${Date.now()}`,text:text.replace(/^[-•*]\s*/,'').trim()}))}));
    }catch{setAiError(t.aiError);}
    setAiLoading(false); setAiQuad(null);
  };

  const buildMatrixSVG=():string=>{
    const W=600,H=340,CX=W/2,CY=H/2,PAD=6;
    const quadSVG=QUADS.map(q=>{
      const isLeft=q.id==='q1'||q.id==='q3',isTop=q.id==='q1'||q.id==='q2';
      const x=isLeft?0:CX+1, y=isTop?0:CY+1, qW=CX-1, qH=CY-1;
      const items=(data[q.id] as MatrixItem[]).filter(i=>i.text.trim()).slice(0,4);
      const texts=items.map((item,i)=>{
        const txt=item.text.length>32?item.text.slice(0,31)+'…':item.text;
        return `<text x="${x+qW/2}" y="${y+36+(i*13)}" text-anchor="middle" font-size="9" fill="${q.color}" opacity="0.85">${txt}</text>`;
      }).join('');
      return `<rect x="${x}" y="${y}" width="${qW}" height="${qH}" fill="${q.bg}" stroke="white" stroke-width="3"/>
<text x="${x+qW/2}" y="${y+16}" text-anchor="middle" font-size="10" font-weight="900" fill="${q.color}">${q.emoji} ${lang==='ar'?q.ar:q.en}</text>
<text x="${x+qW/2}" y="${y+27}" text-anchor="middle" font-size="8.5" font-weight="700" fill="${q.color}" opacity="0.7">${lang==='ar'?q.sub.ar:q.sub.en}</text>
<line x1="${x+PAD}" y1="${y+31}" x2="${x+qW-PAD}" y2="${y+31}" stroke="${q.color}" stroke-width="0.8" opacity="0.4"/>
${texts}`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="font-family:Arial,sans-serif">
<rect x="0" y="0" width="${W}" height="${H}" fill="#f8fafc"/>
${quadSVG}
<line x1="${CX}" y1="0" x2="${CX}" y2="${H}" stroke="white" stroke-width="4"/>
<line x1="0" y1="${CY}" x2="${W}" y2="${CY}" stroke="white" stroke-width="4"/>
<text x="${CX/2}" y="${H+16}" text-anchor="middle" font-size="9" fill="#94a3b8">${lang==='ar'?'عاجل ←':'← Urgent'}</text>
<text x="${CX+CX/2}" y="${H+16}" text-anchor="middle" font-size="9" fill="#94a3b8">${lang==='ar'?'→ غير عاجل':'Not Urgent →'}</text>
</svg>`;
  };

  const download=()=>{
    save(data);
    const svgStr=buildMatrixSVG();
    const quadRows=QUADS.map(q=>{
      const items=(data[q.id] as MatrixItem[]).filter(i=>i.text.trim());
      const rows=items.map(i=>`<li>${i.text}</li>`).join('');
      return `<td style="padding:10px 12px;border:1px solid ${q.border};background:${q.bg};vertical-align:top">
<div style="font-weight:900;color:${q.color};margin-bottom:6px">${q.emoji} ${lang==='ar'?q.ar:q.en}</div>
<div style="font-size:10px;color:${q.color};margin-bottom:8px;opacity:.8">${lang==='ar'?q.sub.ar:q.sub.en}</div>
<ul style="margin:0;padding-right:14px;font-size:11px;color:#475569">${rows||'<li style="color:#94a3b8">—</li>'}</ul></td>`;
    }).join('');
    const html=`<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4;margin:14mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:16px;color:#1e293b}
.hdr{background:linear-gradient(135deg,#1e293b,#334155);color:#fff;padding:14px 20px;border-radius:8px;margin-bottom:14px;display:flex;justify-content:space-between}
h1{margin:0;font-size:16px;color:#fff}.org{font-size:9px;opacity:.8}
.proj{background:#f0f9ff;border:2px solid #bae6fd;border-radius:8px;padding:9px 12px;margin-bottom:12px;font-weight:800;font-size:13px;color:#0369a1}
.chart-wrap{margin-bottom:14px;border-radius:8px;overflow:hidden;border:1px solid #e2e8f0}
.footer{margin-top:18px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.chart-wrap{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}</h1></div><div style="font-size:9px;opacity:.8">${new Date().toLocaleDateString(lang==='ar'?'ar-SA':'en-US',{year:'numeric',month:'long',day:'numeric'})}</div></div>
${data.projectName?`<div class="proj">🎯 ${t.projLabel}: ${data.projectName}</div>`:''}
<div class="chart-wrap">${svgStr}</div>
<table style="width:100%;border-collapse:collapse;table-layout:fixed"><tr>${quadRows}</tr></table>
${data.notes?`<div style="margin-top:12px;padding:10px 14px;background:#fffbeb;border:2px solid #fde68a;border-radius:8px;font-size:11px"><strong>📝 ${t.notesLabel}:</strong><br>${data.notes}</div>`:''}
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

        <div className="flex-none p-5 bg-gradient-to-r from-slate-800 to-slate-600 text-white">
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
          <input value={data.projectName} onChange={e=>setData(p=>({...p,projectName:e.target.value}))}
            placeholder={t.projPh} dir={t.dir}
            className="mt-3 w-full px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none"/>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 p-4">
          {aiError&&<div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2 mb-3"><AlertTriangle size={12}/>{aiError}</div>}
          <div className="grid grid-cols-2 gap-3 mb-3">
            {QUADS.map(q=>{
              const loading=aiLoading&&aiQuad===q.id;
              const items=data[q.id] as MatrixItem[];
              return (
                <div key={q.id} className="rounded-2xl border-2 p-3 flex flex-col gap-2" style={{background:q.bg,borderColor:q.border}}>
                  <div className="flex items-center justify-between">
                    <div className="font-black text-sm flex items-center gap-1.5" style={{color:q.color}}>
                      {q.emoji} {lang==='ar'?q.ar:q.en}
                      <span className="text-xs font-bold opacity-70">({lang==='ar'?q.sub.ar:q.sub.en})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={()=>askAI(q.id)} disabled={aiLoading}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-black border disabled:opacity-60 transition-colors"
                        style={{background:'white',borderColor:q.color+'40',color:q.color}}>
                        {loading?<><Loader2 size={9} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={9}/>{t.aiSuggest}</>}
                      </button>
                      <button type="button" onClick={()=>addItem(q.id)} className="p-1 rounded-lg hover:bg-white/60 transition-colors" style={{color:q.color}}><Plus size={14}/></button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {items.map(item=>(
                      <div key={item.id} className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{background:q.color}}/>
                        <input value={item.text} onChange={e=>updItem(q.id,item.id,e.target.value)} dir={t.dir}
                          placeholder={t.itemPh}
                          className="flex-1 px-2 py-1.5 rounded-xl bg-white border text-sm text-slate-800 focus:outline-none transition-all focus:ring-1"
                          style={{borderColor:q.border}}/>
                        {items.length>1&&<button type="button" onClick={()=>delItem(q.id,item.id)} className="p-0.5 text-slate-300 hover:text-red-400"><Trash2 size={11}/></button>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 p-4">
            <label className="text-sm font-black text-slate-600 mb-2 block">📝 {t.notesLabel}</label>
            <textarea value={data.notes} onChange={e=>setData(p=>({...p,notes:e.target.value}))} dir={t.dir} rows={2} placeholder={t.notesPh}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-slate-400 transition-all"/>
          </div>
        </div>

        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt?`${t.autoSave} ${savedAt.toLocaleTimeString(lang==='ar'?'ar-SA':'en-US',{hour:'2-digit',minute:'2-digit'})}`:t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-slate-800 to-slate-600 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15}/>{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
