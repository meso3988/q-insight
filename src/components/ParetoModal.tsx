'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2 } from 'lucide-react';

type Lang = 'ar' | 'en';
interface ParetoItem { id: string; label: string; count: number; }
interface ParetoData { topic: string; unit: string; items: ParetoItem[]; notes: string; }
export interface ParetoTarget { id: string; nameAr: string; category: string; }
interface Props { template: ParetoTarget; onClose: () => void; }

const T = {
  ar:{ dir:'rtl' as const, title:'مخطط باريتو الذكي (80/20)', badge:'مدعوم بالذكاء الاصطناعي',
       topicLabel:'موضوع التحليل / المشكلة', topicPh:'مثال: أسباب شكاوى المرضى…',
       unitLabel:'وحدة القياس', unitPh:'مثال: عدد الحالات، نسبة مئوية…',
       catLabel:'الفئة / السبب', countLabel:'التكرار / العدد',
       addItem:'+ إضافة فئة', aiSuggest:'اقتراح ذكي', analyzing:'يحلل…',
       download:'تحميل التقرير', autoSave:'يُحفظ تلقائياً', aiError:'تعذّر الاتصال بالذكاء الاصطناعي',
       notesLabel:'ملاحظات وتوصيات', notesPh:'أضف ملاحظاتك وتوصياتك بناءً على المخطط…',
       org:'Q-Insight للجودة الصحية', reportTitle:'مخطط باريتو — تحليل 80/20',
       vital:'الأسباب الحيوية القليلة (80%)', trivial:'الأسباب الثانوية الكثيرة',
       cumulative:'التراكمي %', threshold:'حد 80%' },
  en:{ dir:'ltr' as const, title:'Smart Pareto Chart (80/20)', badge:'AI-Powered',
       topicLabel:'Analysis Topic / Problem', topicPh:'e.g. Patient complaint causes…',
       unitLabel:'Unit of Measurement', unitPh:'e.g. Number of cases, percentage…',
       catLabel:'Category / Cause', countLabel:'Frequency / Count',
       addItem:'+ Add Category', aiSuggest:'AI Suggest', analyzing:'Analyzing…',
       download:'Download Report', autoSave:'Auto-saved', aiError:'Could not connect to AI — try again',
       notesLabel:'Notes & Recommendations', notesPh:'Add your observations and recommendations based on the chart…',
       org:'Q-Insight Healthcare Quality', reportTitle:'Pareto Chart — 80/20 Analysis',
       vital:'Vital Few (80%)', trivial:'Trivial Many',
       cumulative:'Cumulative %', threshold:'80% threshold' },
};

const blank = (): ParetoData => ({
  topic:'', unit:'', notes:'',
  items:[{ id:'1', label:'', count:0 },{ id:'2', label:'', count:0 },{ id:'3', label:'', count:0 }],
});

/* ── Pareto SVG Chart ─────────────────────────────────────── */
function ParetoChart({ items, lang }:{ items:ParetoItem[]; lang:Lang }) {
  const sorted = [...items].filter(i=>i.label.trim()&&i.count>0).sort((a,b)=>b.count-a.count);
  if(sorted.length === 0) return (
    <div className="flex items-center justify-center h-48 text-slate-400 text-sm font-bold">
      {lang==='ar'?'أضف فئات وأعداداً لرؤية المخطط':'Add categories and counts to see the chart'}
    </div>
  );

  const total = sorted.reduce((s,i)=>s+i.count, 0);
  const W=560, H=220, padL=40, padR=20, padT=20, padB=60;
  const chartW = W-padL-padR;
  const chartH = H-padT-padB;
  const barW   = Math.max(16, (chartW / sorted.length) - 4);
  const maxVal = sorted[0].count;

  let cumSum = 0;
  const cumPoints: string[] = [];
  const bars = sorted.map((item, i) => {
    cumSum += item.count;
    const cumPct = (cumSum / total) * 100;
    const bh = (item.count / maxVal) * chartH;
    const bx = padL + i * (chartW / sorted.length) + (chartW / sorted.length - barW) / 2;
    const by = padT + chartH - bh;
    const lineX = bx + barW / 2;
    const lineY = padT + chartH - (cumPct / 100) * chartH;
    cumPoints.push(`${lineX},${lineY}`);
    const isPrimary = cumPct <= 82;
    return { item, bx, by, bh, barW, lineX, lineY, cumPct, isPrimary };
  });

  // 80% line Y
  const line80Y = padT + chartH - (80 / 100) * chartH;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{fontFamily:'Arial,sans-serif'}}>
      {/* Background */}
      <rect x="0" y="0" width={W} height={H} fill="#f8fafc" rx="8"/>
      {/* Grid lines */}
      {[0,25,50,75,100].map(pct=>{
        const gy = padT + chartH - (pct/100)*chartH;
        return <g key={pct}>
          <line x1={padL} y1={gy} x2={W-padR} y2={gy} stroke="#e2e8f0" strokeWidth="1" strokeDasharray={pct===0?'':'3,3'}/>
          <text x={padL-4} y={gy} textAnchor="end" dominantBaseline="middle" fontSize="9" fill="#94a3b8">{pct}%</text>
        </g>;
      })}
      {/* 80% threshold line */}
      <line x1={padL} y1={line80Y} x2={W-padR} y2={line80Y} stroke="#ef4444" strokeWidth="1.5" strokeDasharray="5,3"/>
      <text x={W-padR+2} y={line80Y} dominantBaseline="middle" fontSize="9" fontWeight="700" fill="#ef4444">80%</text>
      {/* Bars */}
      {bars.map(({item,bx,by,bh,isPrimary},i)=>(
        <g key={i}>
          <rect x={bx} y={by} width={barW} height={bh} rx="3"
            fill={isPrimary?'#6366f1':'#94a3b8'} opacity={isPrimary?1:0.6}/>
          <text x={bx+barW/2} y={by-4} textAnchor="middle" fontSize="9" fontWeight="700" fill={isPrimary?'#4338ca':'#64748b'}>{item.count}</text>
          <text x={bx+barW/2} y={padT+chartH+12} textAnchor="middle" fontSize="8" fill="#475569"
            transform={`rotate(-30,${bx+barW/2},${padT+chartH+12})`}>
            {item.label.length>10?item.label.slice(0,9)+'…':item.label}
          </text>
        </g>
      ))}
      {/* Cumulative line */}
      {cumPoints.length > 1 && (
        <polyline points={cumPoints.join(' ')} fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round"/>
      )}
      {/* Cumulative dots */}
      {bars.map(({lineX,lineY,cumPct},i)=>(
        <g key={i}>
          <circle cx={lineX} cy={lineY} r="4" fill="white" stroke="#f59e0b" strokeWidth="2"/>
          <text x={lineX} y={lineY-8} textAnchor="middle" fontSize="8" fontWeight="700" fill="#d97706">{Math.round(cumPct)}%</text>
        </g>
      ))}
    </svg>
  );
}

export default function ParetoModal({ template, onClose }:Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `pareto_${template.id}`;
  const [data, setData] = useState<ParetoData>(()=>{ try{ const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }catch{ return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError,   setAiError]   = useState('');
  const [savedAt,   setSavedAt]   = useState<Date|null>(null);

  const save = useCallback((d:ParetoData)=>{ localStorage.setItem(LS_KEY,JSON.stringify(d)); setSavedAt(new Date()); },[LS_KEY]);
  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const updItem = (id:string, field:keyof ParetoItem, val:string|number) =>
    setData(p=>({...p, items:p.items.map(i=>i.id===id?{...i,[field]:val}:i)}));
  const addItem = () => setData(p=>({...p, items:[...p.items, {id:Date.now().toString(),label:'',count:0}]}));
  const delItem = (id:string) => setData(p=>({...p, items:p.items.filter(i=>i.id!==id)}));

  const askAI = async () => {
    setAiLoading(true); setAiError('');
    const instr = lang==='ar'
      ? `للموضوع "${data.topic||'المشكلة الصحية'}" في منشأة صحية: اذكر 6 إلى 8 أسباب أو فئات شائعة مرتبة من الأعلى تكراراً للأدنى، مع تقدير نسبي لكل منها (عدد من 100). أجب بصيغة: السبب|العدد في كل سطر، بدون مقدمة.`
      : `For topic "${data.topic||'Healthcare Issue'}" in a healthcare facility: List 6-8 common causes/categories sorted highest to lowest frequency, with relative estimate (count out of 100). Format: Category|Count per line, no preamble.`;
    try {
      const res = await fetch('/api/smart-template',{ method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ templateType:`Pareto Chart — ${data.topic}`, fieldKey:'pareto-items', fieldLabel:data.topic||'Causes',
          language:lang, formData:{ topic:data.topic }, instruction:instr }) });
      const json = await res.json();
      if(!res.ok) throw new Error(json.error);
      const lines = (json.suggestion||'').split('\n').filter((l:string)=>l.includes('|'));
      if(lines.length > 0){
        const newItems = lines.slice(0,8).map((line:string, i:number)=>{
          const [label, countStr] = line.split('|');
          return { id: `ai-${i}-${Date.now()}`, label: label?.trim()||'', count: parseInt(countStr?.trim()||'0')||0 };
        });
        setData(p=>({...p, items:newItems}));
      }
    } catch { setAiError(t.aiError); }
    setAiLoading(false);
  };

  const buildParetoSVG = (sortedItems: ParetoItem[], total: number): string => {
    if(sortedItems.length===0) return '';
    const W=700, H=260, padL=44, padR=28, padT=24, padB=72;
    const cW=W-padL-padR, cH=H-padT-padB;
    const barW=Math.max(18, cW/sortedItems.length - 6);
    const maxVal=sortedItems[0].count;
    let cumSum=0;
    const cumPts:string[]=[];
    const bars = sortedItems.map((item,i)=>{
      cumSum+=item.count;
      const cumPct=(cumSum/total)*100;
      const bh=(item.count/maxVal)*cH;
      const bx=padL+i*(cW/sortedItems.length)+(cW/sortedItems.length-barW)/2;
      const by=padT+cH-bh;
      const lx=bx+barW/2;
      const ly=padT+cH-(cumPct/100)*cH;
      cumPts.push(`${lx.toFixed(1)},${ly.toFixed(1)}`);
      const isV=cumPct<=82;
      const lbl=item.label.length>10?item.label.slice(0,9)+'…':item.label;
      return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW}" height="${bh.toFixed(1)}" rx="3" fill="${isV?'#6366f1':'#94a3b8'}" opacity="${isV?1:0.6}"/>
<text x="${lx.toFixed(1)}" y="${(by-4).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="${isV?'#4338ca':'#64748b'}">${item.count}</text>
<text x="${lx.toFixed(1)}" y="${(padT+cH+14).toFixed(1)}" text-anchor="middle" font-size="8" fill="#475569" transform="rotate(-35,${lx.toFixed(1)},${(padT+cH+14).toFixed(1)})">${lbl}</text>`;
    });
    const line80Y=padT+cH-(0.8*cH);
    const grid=[0,25,50,75,100].map(p=>{
      const gy=padT+cH-(p/100)*cH;
      return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W-padR}" y2="${gy.toFixed(1)}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="${p===0?'':'4,3'}"/><text x="${padL-4}" y="${gy.toFixed(1)}" text-anchor="end" dominant-baseline="middle" font-size="8" fill="#94a3b8">${p}%</text>`;
    }).join('');
    const dots = sortedItems.map((_,i)=>{
      const bx=padL+i*(cW/sortedItems.length)+(cW/sortedItems.length-barW)/2+barW/2;
      let c2=0; for(let j=0;j<=i;j++) c2+=sortedItems[j].count;
      const cp=(c2/total)*100;
      const ly=padT+cH-(cp/100)*cH;
      return `<circle cx="${bx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4" fill="white" stroke="#f59e0b" stroke-width="2"/><text x="${bx.toFixed(1)}" y="${(ly-8).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="700" fill="#d97706">${Math.round(cp)}%</text>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="font-family:Arial,sans-serif;background:#f8fafc;border-radius:8px">
${grid}
<line x1="${padL}" y1="${line80Y.toFixed(1)}" x2="${W-padR}" y2="${line80Y.toFixed(1)}" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="5,3"/>
<text x="${(W-padR+3).toFixed(1)}" y="${line80Y.toFixed(1)}" dominant-baseline="middle" font-size="9" font-weight="700" fill="#ef4444">80%</text>
${bars.join('')}
${cumPts.length>1?`<polyline points="${cumPts.join(' ')}" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linejoin="round"/>`:''}
${dots}
</svg>`;
  };

  const download = () => {
    save(data);
    const sorted = [...data.items].filter(i=>i.label.trim()&&i.count>0).sort((a,b)=>b.count-a.count);
    const total  = sorted.reduce((s,i)=>s+i.count,0);
    const svgStr = buildParetoSVG(sorted, total);
    let cum=0;
    const tableRows = sorted.map(item=>{
      cum += item.count;
      const pct = total>0?((item.count/total)*100).toFixed(1):'0';
      const cumPct = total>0?((cum/total)*100).toFixed(1):'0';
      const isVital = parseFloat(cumPct)<=82;
      return `<tr style="background:${isVital?'#eef2ff':'white'}">
        <td style="padding:7px 10px;border:1px solid #e2e8f0;font-weight:${isVital?'700':'400'}">${item.label}</td>
        <td style="padding:7px 10px;border:1px solid #e2e8f0;text-align:center;font-weight:800">${item.count}</td>
        <td style="padding:7px 10px;border:1px solid #e2e8f0;text-align:center">${pct}%</td>
        <td style="padding:7px 10px;border:1px solid #e2e8f0;text-align:center;font-weight:700;color:${parseFloat(cumPct)<=82?'#4f46e5':'#94a3b8'}">${cumPct}%</td>
        <td style="padding:7px 10px;border:1px solid #e2e8f0;text-align:center">${isVital?'⭐ '+( lang==='ar'?'حيوي':'Vital'):( lang==='ar'?'ثانوي':'Trivial')}</td>
      </tr>`;
    }).join('');
    const html=`<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4 landscape;margin:12mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:16px;color:#1e293b}
.hdr{background:linear-gradient(135deg,#6366f1,#a855f7);color:#fff;padding:14px 20px;border-radius:8px;margin-bottom:14px;display:flex;justify-content:space-between}
h1{margin:0;font-size:16px;color:#fff}.org{font-size:9px;opacity:.8}
.topic{background:#f0f4ff;border:2px solid #c7d2fe;border-radius:8px;padding:8px 12px;margin-bottom:12px;font-weight:800;font-size:13px;color:#4338ca}
th{background:#f1f5f9;padding:7px 10px;border:1px solid #cbd5e1;font-weight:800;font-size:11px}
.chart-wrap{margin-bottom:16px;background:#f8fafc;border-radius:8px;overflow:hidden;border:1px solid #e2e8f0}
.footer{margin-top:20px;font-size:9px;color:#94a3b8;text-align:center}
@media print{.hdr,.chart-wrap{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}</h1></div><div style="font-size:9px;opacity:.8">${new Date().toLocaleDateString(lang==='ar'?'ar-SA':'en-US',{year:'numeric',month:'long',day:'numeric'})}</div></div>
${data.topic?`<div class="topic">📊 ${t.topicLabel}: ${data.topic}</div>`:''}
${svgStr?`<div class="chart-wrap">${svgStr}</div>`:''}
<table style="width:100%;border-collapse:collapse;font-size:12px">
  <thead><tr><th>${lang==='ar'?'الفئة / السبب':'Category / Cause'}</th><th>${lang==='ar'?'العدد':'Count'}</th><th>${lang==='ar'?'النسبة %':'%'}</th><th>${lang==='ar'?'التراكمي %':'Cumulative %'}</th><th>${lang==='ar'?'التصنيف':'Classification'}</th></tr></thead>
  <tbody>${tableRows}</tbody>
</table>
${data.notes?`<div style="margin-top:14px;padding:10px 14px;background:#fffbeb;border:2px solid #fde68a;border-radius:8px;font-size:12px"><strong>${t.notesLabel}:</strong><br>${data.notes}</div>`:''}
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
        <div className="flex-none p-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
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
            <input value={data.topic} onChange={e=>setData(p=>({...p,topic:e.target.value}))}
              placeholder={t.topicPh} dir={t.dir}
              className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none focus:bg-white/20"/>
            <input value={data.unit} onChange={e=>setData(p=>({...p,unit:e.target.value}))}
              placeholder={t.unitPh} dir={t.dir}
              className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none focus:bg-white/20"/>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50">
          {/* Chart */}
          <div className="bg-white border-b border-slate-100 p-4">
            <ParetoChart items={data.items} lang={lang}/>
          </div>

          {/* Items table */}
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-700">{lang==='ar'?'البيانات':'Data'}</h3>
              <button type="button" onClick={askAI} disabled={aiLoading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-black bg-indigo-50 border border-indigo-200 text-indigo-600 hover:bg-indigo-100 transition-colors disabled:opacity-60">
                {aiLoading?<><Loader2 size={13} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={13}/>{t.aiSuggest}</>}
              </button>
            </div>
            {aiError&&<div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12}/>{aiError}</div>}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="grid grid-cols-12 gap-0 px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs font-black text-slate-500">
                <div className="col-span-7">{t.catLabel}</div>
                <div className="col-span-4 text-center">{t.countLabel}</div>
                <div className="col-span-1"/>
              </div>
              {data.items.map((item,i)=>(
                <div key={item.id} className="grid grid-cols-12 gap-0 px-4 py-2.5 border-b border-slate-100 items-center last:border-0">
                  <div className="col-span-7 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 text-xs font-black flex items-center justify-center shrink-0">{i+1}</span>
                    <input value={item.label} onChange={e=>updItem(item.id,'label',e.target.value)}
                      dir={t.dir} placeholder={lang==='ar'?'اسم الفئة أو السبب…':'Category or cause name…'}
                      className="flex-1 px-2 py-1 bg-transparent border-0 text-sm text-slate-800 focus:outline-none focus:bg-indigo-50 rounded-lg transition-colors"/>
                  </div>
                  <div className="col-span-4 flex justify-center">
                    <input type="number" min="0" value={item.count||''} onChange={e=>updItem(item.id,'count',parseInt(e.target.value)||0)}
                      className="w-20 px-2 py-1 text-center rounded-xl bg-slate-50 border border-slate-200 text-sm font-black text-indigo-700 focus:outline-none focus:border-indigo-400"/>
                  </div>
                  <div className="col-span-1 flex justify-end">
                    {data.items.length>1&&<button type="button" onClick={()=>delItem(item.id)} className="p-1 rounded-lg text-red-300 hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 size={13}/></button>}
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={addItem}
              className="w-full py-2.5 rounded-2xl border-2 border-dashed border-indigo-200 text-indigo-500 font-black text-sm hover:border-indigo-400 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2">
              <Plus size={14}/>{t.addItem}
            </button>

            {/* Notes */}
            <div className="bg-white rounded-2xl border border-slate-100 p-4">
              <label className="text-sm font-black text-slate-600 mb-2 block">{t.notesLabel}</label>
              <textarea value={data.notes} onChange={e=>setData(p=>({...p,notes:e.target.value}))}
                dir={t.dir} rows={3} placeholder={t.notesPh}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"/>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt?`${t.autoSave} ${savedAt.toLocaleTimeString(lang==='ar'?'ar-SA':'en-US',{hour:'2-digit',minute:'2-digit'})}`:t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15}/>{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
