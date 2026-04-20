'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Loader2, Download, AlertTriangle, Languages, Plus, Trash2 } from 'lucide-react';

type Lang = 'ar' | 'en';
interface DataPoint { id: string; label: string; value: number; }
interface ControlData { processName: string; measureLabel: string; unit: string; usl: number; lsl: number; points: DataPoint[]; interpretation: string; action: string; }
export interface ControlChartTarget { id: string; nameAr: string; category: string; }
interface Props { template: ControlChartTarget; onClose: () => void; }

interface NelsonViolation { rule: number; descAr: string; descEn: string; indices: number[]; color: string; }

const T = {
  ar:{ dir:'rtl' as const, title:'مخطط التحكم الإحصائي الذكي', badge:'مدعوم بالذكاء الاصطناعي',
       procLabel:'اسم العملية / المؤشر', procPh:'مثال: وقت الانتظار في الطوارئ…',
       measureLabel:'ما يتم قياسه', measurePh:'مثال: الدقائق، الحالات، نسبة…',
       unitLabel:'وحدة القياس', unitPh:'مثال: دقيقة، %…',
       uslLabel:'حد المواصفة الأعلى (USL)', lslLabel:'حد المواصفة الأدنى (LSL)', specPh:'اختياري',
       pointLabel:'نقطة القياس', valueLabel:'القيمة',
       addPoint:'+ إضافة قراءة', aiSuggest:'اقتراح ذكي', analyzing:'يحلل…',
       download:'تحميل التقرير', autoSave:'يُحفظ تلقائياً', aiError:'تعذّر الاتصال بالذكاء الاصطناعي',
       interpLabel:'تفسير المخطط والنتائج', interpPh:'فسّر النتائج واذكر الانحرافات الملاحظة…',
       actionLabel:'الإجراءات المقترحة', actionPh:'ما الإجراءات اللازمة بناءً على التحليل؟',
       violationsTitle:'انتهاكات قواعد Nelson', noViolations:'لا توجد انتهاكات — العملية مستقرة',
       capTitle:'قدرة العملية', cpLabel:'Cp', cpkLabel:'Cpk',
       capExcellent:'ممتاز', capGood:'جيد', capAdequate:'مقبول', capPoor:'ضعيف',
       zoneA:'منطقة A (3σ)', zoneB:'منطقة B (2σ)', zoneC:'منطقة C (1σ)',
       org:'Q-Insight للجودة الصحية', reportTitle:'مخطط التحكم الإحصائي SPC' },
  en:{ dir:'ltr' as const, title:'Smart Statistical Control Chart', badge:'AI-Powered',
       procLabel:'Process / Indicator Name', procPh:'e.g. Emergency waiting time…',
       measureLabel:'What is being measured', measurePh:'e.g. Minutes, cases, rate…',
       unitLabel:'Unit of Measurement', unitPh:'e.g. minutes, %…',
       uslLabel:'Upper Spec Limit (USL)', lslLabel:'Lower Spec Limit (LSL)', specPh:'Optional',
       pointLabel:'Measurement Point', valueLabel:'Value',
       addPoint:'+ Add Reading', aiSuggest:'AI Suggest', analyzing:'Analyzing…',
       download:'Download Report', autoSave:'Auto-saved', aiError:'Could not connect to AI — try again',
       interpLabel:'Chart Interpretation & Findings', interpPh:'Interpret results and note observed deviations…',
       actionLabel:'Suggested Actions', actionPh:'What actions are needed based on the analysis?',
       violationsTitle:'Nelson Rule Violations', noViolations:'No violations — process is stable',
       capTitle:'Process Capability', cpLabel:'Cp', cpkLabel:'Cpk',
       capExcellent:'Excellent', capGood:'Good', capAdequate:'Adequate', capPoor:'Poor',
       zoneA:'Zone A (3σ)', zoneB:'Zone B (2σ)', zoneC:'Zone C (1σ)',
       org:'Q-Insight Healthcare Quality', reportTitle:'Statistical Process Control (SPC) Chart' },
};

const blank = (): ControlData => ({
  processName:'', measureLabel:'', unit:'', usl:0, lsl:0, interpretation:'', action:'',
  points: Array.from({length:10},(_,i)=>({id:`p${i}`,label:`${i+1}`,value:0})),
});

function calcLimits(pts: DataPoint[]) {
  const vals = pts.map(p=>p.value).filter(v=>v>0);
  if(vals.length<2) return {mean:0,ucl:0,lcl:0,sd:0,s1u:0,s1l:0,s2u:0,s2l:0};
  const mean = vals.reduce((a,b)=>a+b,0)/vals.length;
  const sd   = Math.sqrt(vals.reduce((a,b)=>a+(b-mean)**2,0)/vals.length);
  return { mean, sd,
    ucl:mean+3*sd, lcl:Math.max(0,mean-3*sd),
    s2u:mean+2*sd, s2l:Math.max(0,mean-2*sd),
    s1u:mean+1*sd, s1l:Math.max(0,mean-1*sd) };
}

function detectNelson(pts: DataPoint[], mean: number, sd: number): NelsonViolation[] {
  const valid = pts.filter(p=>p.value>0);
  if(valid.length<2||sd===0) return [];
  const violations: NelsonViolation[] = [];
  const v=(i:number)=>valid[i].value;
  const above=(i:number)=>v(i)>mean;
  // Rule 1: beyond 3σ
  const r1=valid.map((pt,i)=>({pt,i})).filter(({pt})=>Math.abs(pt.value-mean)>3*sd);
  if(r1.length>0) violations.push({rule:1,descAr:'نقطة خارج حدود ±3σ',descEn:'Point beyond ±3σ',indices:r1.map(x=>x.i),color:'#ef4444'});
  // Rule 2: 9+ same side
  for(let i=0;i<=valid.length-9;i++){
    const side=above(i);
    if(Array.from({length:9},(_,j)=>above(i+j)).every(s=>s===side))
      violations.push({rule:2,descAr:'9 نقاط متتالية على جانب واحد من الوسط',descEn:'9 consecutive points on same side of CL',indices:Array.from({length:9},(_,j)=>i+j),color:'#8b5cf6'});
  }
  // Rule 3: 6 consecutive trend
  for(let i=0;i<=valid.length-6;i++){
    const up=Array.from({length:5},(_,j)=>v(i+j+1)>v(i+j)).every(Boolean);
    const dn=Array.from({length:5},(_,j)=>v(i+j+1)<v(i+j)).every(Boolean);
    if(up||dn) violations.push({rule:3,descAr:`6 نقاط متتالية ${up?'تصاعدية':'تنازلية'}`,descEn:`6 consecutive points ${up?'increasing':'decreasing'}`,indices:Array.from({length:6},(_,j)=>i+j),color:'#f59e0b'});
  }
  // Rule 5: 2/3 beyond 2σ same side
  for(let i=0;i<=valid.length-3;i++){
    const seg=[v(i),v(i+1),v(i+2)];
    const above2=seg.filter(x=>x>mean+2*sd).length;
    const below2=seg.filter(x=>x<mean-2*sd).length;
    if(above2>=2||below2>=2) violations.push({rule:5,descAr:'2 من 3 نقاط متتالية خارج ±2σ',descEn:'2 of 3 consecutive points beyond ±2σ',indices:[i,i+1,i+2],color:'#ec4899'});
  }
  // Rule 6: 4/5 beyond 1σ same side
  for(let i=0;i<=valid.length-5;i++){
    const seg=[v(i),v(i+1),v(i+2),v(i+3),v(i+4)];
    const above1=seg.filter(x=>x>mean+sd).length;
    const below1=seg.filter(x=>x<mean-sd).length;
    if(above1>=4||below1>=4) violations.push({rule:6,descAr:'4 من 5 نقاط متتالية خارج ±1σ',descEn:'4 of 5 consecutive points beyond ±1σ',indices:[i,i+1,i+2,i+3,i+4],color:'#06b6d4'});
  }
  // Rule 7: 15 within 1σ
  for(let i=0;i<=valid.length-15;i++){
    if(Array.from({length:15},(_,j)=>Math.abs(v(i+j)-mean)<=sd).every(Boolean))
      violations.push({rule:7,descAr:'15 نقطة متتالية داخل ±1σ (تجانس مصطنع)',descEn:'15 consecutive points within ±1σ (stratification)',indices:Array.from({length:15},(_,j)=>i+j),color:'#10b981'});
  }
  // Deduplicate by rule number (keep first)
  const seen=new Set<number>();
  return violations.filter(v=>{ if(seen.has(v.rule)) return false; seen.add(v.rule); return true; });
}

function calcCapability(mean:number,sd:number,usl:number,lsl:number){
  if(sd===0) return null;
  const hasBoth=usl>0&&lsl>0;
  const cp = hasBoth ? (usl-lsl)/(6*sd) : null;
  const cpkU = usl>0 ? (usl-mean)/(3*sd) : Infinity;
  const cpkL = lsl>0 ? (mean-lsl)/(3*sd) : Infinity;
  const cpk  = Math.min(cpkU,cpkL);
  return {cp,cpk,cpkU,cpkL};
}

function buildChartSVG(points: DataPoint[], lang: Lang, usl:number, lsl:number): string {
  const valid = points.filter(p=>p.value>0);
  if(valid.length<2) return '';
  const {mean,ucl,lcl,sd,s1u,s1l,s2u,s2l} = calcLimits(points);
  const violations = detectNelson(valid,mean,sd);
  const violatedIdx = new Set(violations.flatMap(v=>v.indices));
  const W=720, H=240, padL=52, padR=36, padT=20, padB=40;
  const cW=W-padL-padR, cH=H-padT-padB;
  const extras=[usl>0?usl:null,lsl>0?lsl:null].filter(Boolean) as number[];
  const allVals=[...valid.map(p=>p.value),ucl,lcl,...extras];
  const maxV=Math.max(...allVals)*1.08, minV=Math.max(0,Math.min(...allVals)*0.92);
  const range=maxV-minV||1;
  const xStep=cW/(valid.length-1||1);
  const toY=(v:number)=>padT+cH-((v-minV)/range)*cH;
  // Sigma zones (drawn first, behind everything)
  const zoneA_top=toY(Math.min(ucl,maxV)), zoneA_bot=toY(s2u);
  const zoneB_top=toY(s2u), zoneB_bot=toY(s1u);
  const zoneC_top=toY(s1u), zoneC_bot=toY(mean);
  const zoneA_bot2=toY(s2l), zoneA_top2=toY(Math.max(lcl,minV));
  const zoneB_bot2=toY(s1l), zoneB_top2=toY(s2l);
  const zoneC_bot2=toY(mean), zoneC_top2=toY(s1l);
  const zones=[
    `<rect x="${padL}" y="${zoneA_top.toFixed(1)}" width="${cW}" height="${(zoneA_bot-zoneA_top).toFixed(1)}" fill="#fecaca" opacity="0.35"/>`,
    `<rect x="${padL}" y="${zoneB_top.toFixed(1)}" width="${cW}" height="${(zoneB_bot-zoneB_top).toFixed(1)}" fill="#fde68a" opacity="0.35"/>`,
    `<rect x="${padL}" y="${zoneC_top.toFixed(1)}" width="${cW}" height="${(zoneC_bot-zoneC_top).toFixed(1)}" fill="#bbf7d0" opacity="0.4"/>`,
    `<rect x="${padL}" y="${zoneC_bot2.toFixed(1)}" width="${cW}" height="${(zoneC_top2-zoneC_bot2).toFixed(1)}" fill="#bbf7d0" opacity="0.4"/>`,
    `<rect x="${padL}" y="${zoneB_bot2.toFixed(1)}" width="${cW}" height="${(zoneB_top2-zoneB_bot2).toFixed(1)}" fill="#fde68a" opacity="0.35"/>`,
    `<rect x="${padL}" y="${zoneA_bot2.toFixed(1)}" width="${cW}" height="${(zoneA_top2-zoneA_bot2).toFixed(1)}" fill="#fecaca" opacity="0.35"/>`,
  ].join('');
  const grid=[0,25,50,75,100].map(pct=>{
    const v=minV+(range*pct/100);
    const gy=padT+cH-((v-minV)/range)*cH;
    return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W-padR}" y2="${gy.toFixed(1)}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="4,3"/><text x="${padL-4}" y="${gy.toFixed(1)}" text-anchor="end" dominant-baseline="middle" font-size="8" fill="#94a3b8">${v.toFixed(1)}</text>`;
  }).join('');
  const clY=toY(mean), uclY=toY(ucl), lclY=toY(lcl);
  const sigma2Lines=`
<line x1="${padL}" y1="${toY(s2u).toFixed(1)}" x2="${W-padR}" y2="${toY(s2u).toFixed(1)}" stroke="#f59e0b" stroke-width="1" stroke-dasharray="4,4" opacity="0.7"/>
<text x="${W-padR+3}" y="${toY(s2u).toFixed(1)}" font-size="7" fill="#f59e0b" dominant-baseline="middle">+2σ</text>
<line x1="${padL}" y1="${toY(s2l).toFixed(1)}" x2="${W-padR}" y2="${toY(s2l).toFixed(1)}" stroke="#f59e0b" stroke-width="1" stroke-dasharray="4,4" opacity="0.7"/>
<text x="${W-padR+3}" y="${toY(s2l).toFixed(1)}" font-size="7" fill="#f59e0b" dominant-baseline="middle">-2σ</text>
<line x1="${padL}" y1="${toY(s1u).toFixed(1)}" x2="${W-padR}" y2="${toY(s1u).toFixed(1)}" stroke="#22c55e" stroke-width="1" stroke-dasharray="3,5" opacity="0.6"/>
<text x="${W-padR+3}" y="${toY(s1u).toFixed(1)}" font-size="7" fill="#22c55e" dominant-baseline="middle">+1σ</text>
<line x1="${padL}" y1="${toY(s1l).toFixed(1)}" x2="${W-padR}" y2="${toY(s1l).toFixed(1)}" stroke="#22c55e" stroke-width="1" stroke-dasharray="3,5" opacity="0.6"/>
<text x="${W-padR+3}" y="${toY(s1l).toFixed(1)}" font-size="7" fill="#22c55e" dominant-baseline="middle">-1σ</text>`;
  const specLines=[
    usl>0?`<line x1="${padL}" y1="${toY(usl).toFixed(1)}" x2="${W-padR}" y2="${toY(usl).toFixed(1)}" stroke="#7c3aed" stroke-width="2" stroke-dasharray="8,4"/><text x="${W-padR+3}" y="${toY(usl).toFixed(1)}" font-size="8" font-weight="700" fill="#7c3aed" dominant-baseline="middle">USL</text>`:'' ,
    lsl>0?`<line x1="${padL}" y1="${toY(lsl).toFixed(1)}" x2="${W-padR}" y2="${toY(lsl).toFixed(1)}" stroke="#7c3aed" stroke-width="2" stroke-dasharray="8,4"/><text x="${W-padR+3}" y="${toY(lsl).toFixed(1)}" font-size="8" font-weight="700" fill="#7c3aed" dominant-baseline="middle">LSL</text>`:'' ,
  ].join('');
  const lineData=valid.map((p,i)=>`${(padL+i*xStep).toFixed(1)},${toY(p.value).toFixed(1)}`).join(' ');
  const dots=valid.map((p,i)=>{
    const cx=padL+i*xStep, cy=toY(p.value);
    const isOut=p.value>ucl||p.value<lcl;
    const isViol=violatedIdx.has(i)&&!isOut;
    const fillColor=isOut?'#ef4444':isViol?'#f59e0b':'#3b82f6';
    const r=isOut||isViol?6:5;
    return `${isOut?`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="9" fill="#ef444420"/>`:''}${isViol?`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="9" fill="#f59e0b20"/>`:''}<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${fillColor}" stroke="white" stroke-width="1.5"/><text x="${cx.toFixed(1)}" y="${(padT+cH+14).toFixed(1)}" text-anchor="middle" font-size="7.5" fill="#64748b">${p.label.slice(0,5)}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="font-family:Arial,sans-serif;background:#f8fafc">
<rect x="0" y="0" width="${W}" height="${H}" fill="#f8fafc"/>
${zones}${grid}${sigma2Lines}${specLines}
<line x1="${padL}" y1="${uclY.toFixed(1)}" x2="${W-padR}" y2="${uclY.toFixed(1)}" stroke="#ef4444" stroke-width="2" stroke-dasharray="6,3"/>
<text x="${W-padR+3}" y="${uclY.toFixed(1)}" font-size="8" font-weight="800" fill="#ef4444" dominant-baseline="middle">UCL</text>
<line x1="${padL}" y1="${lclY.toFixed(1)}" x2="${W-padR}" y2="${lclY.toFixed(1)}" stroke="#ef4444" stroke-width="2" stroke-dasharray="6,3"/>
<text x="${W-padR+3}" y="${lclY.toFixed(1)}" font-size="8" font-weight="800" fill="#ef4444" dominant-baseline="middle">LCL</text>
<line x1="${padL}" y1="${clY.toFixed(1)}" x2="${W-padR}" y2="${clY.toFixed(1)}" stroke="#22c55e" stroke-width="2"/>
<text x="${W-padR+3}" y="${clY.toFixed(1)}" font-size="8" font-weight="800" fill="#22c55e" dominant-baseline="middle">CL</text>
${valid.length>1?`<polyline points="${lineData}" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linejoin="round"/>`:''}
${dots}
</svg>`;
  void lang;
}

export default function ControlChartModal({ template, onClose }:Props) {
  const [lang, setLang] = useState<Lang>('ar');
  const t = T[lang];
  const LS_KEY = `ctrl_${template.id}`;
  const [data, setData] = useState<ControlData>(()=>{ try{ const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):blank(); }catch{ return blank(); } });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiField,   setAiField]   = useState<string|null>(null);
  const [aiError,   setAiError]   = useState('');
  const [savedAt,   setSavedAt]   = useState<Date|null>(null);

  const save = useCallback((d:ControlData)=>{ localStorage.setItem(LS_KEY,JSON.stringify(d)); setSavedAt(new Date()); },[LS_KEY]);
  useEffect(()=>{ const id=setTimeout(()=>save(data),800); return()=>clearTimeout(id); },[data,save]);

  const updPoint=(id:string,field:keyof DataPoint,val:string|number)=>
    setData(p=>({...p,points:p.points.map(pt=>pt.id===id?{...pt,[field]:val}:pt)}));
  const addPoint=()=>setData(p=>({...p,points:[...p.points,{id:Date.now().toString(),label:`${p.points.length+1}`,value:0}]}));
  const delPoint=(id:string)=>setData(p=>({...p,points:p.points.filter(pt=>pt.id!==id)}));

  const {mean,ucl,lcl,sd} = calcLimits(data.points);
  const validPts = data.points.filter(p=>p.value>0);
  const violations = validPts.length>=2 ? detectNelson(validPts,mean,sd) : [];
  const capability = calcCapability(mean,sd,data.usl,data.lsl);
  const outCount = validPts.filter(p=>p.value>ucl||p.value<lcl).length;

  const cpkRating = (cpk:number) => {
    if(cpk>=1.67) return {label:t.capExcellent, color:'#22c55e'};
    if(cpk>=1.33) return {label:t.capGood, color:'#84cc16'};
    if(cpk>=1.00) return {label:t.capAdequate, color:'#f59e0b'};
    return {label:t.capPoor, color:'#ef4444'};
  };

  const askAI=async(field:'interpretation'|'action')=>{
    setAiLoading(true); setAiError(''); setAiField(field);
    const vals=validPts.map(p=>p.value).join(', ');
    const violDesc=violations.map(v=>lang==='ar'?v.descAr:v.descEn).join(' | ');
    const capStr=capability?`Cp=${capability.cp?.toFixed(2)||'N/A'}, Cpk=${capability.cpk.toFixed(2)}`:'N/A';
    const instr = lang==='ar'
      ? field==='interpretation'
        ? `لمخطط التحكم الإحصائي للعملية "${data.processName||'العملية الصحية'}":\nالقراءات: [${vals}]\nالوسط: ${mean.toFixed(2)}, UCL: ${ucl.toFixed(2)}, LCL: ${lcl.toFixed(2)}, σ: ${sd.toFixed(2)}\nانتهاكات Nelson: ${violDesc||'لا توجد'}\nقدرة العملية: ${capStr}\nفسّر المخطط بشكل مفصّل مع الإشارة للانتهاكات والقدرة. 4-5 جمل تحليلية مباشرة.`
        : `بناءً على مخطط التحكم لـ "${data.processName}" مع ${outCount} نقاط خارج السيطرة و${violations.length} انتهاكات Nelson وقدرة العملية ${capStr}: اقترح 4-5 إجراءات تصحيحية محددة وعملية في السياق الصحي. جمل مباشرة بلا مقدمة.`
      : field==='interpretation'
        ? `For SPC chart of "${data.processName||'healthcare process'}":\nReadings: [${vals}]\nMean: ${mean.toFixed(2)}, UCL: ${ucl.toFixed(2)}, LCL: ${lcl.toFixed(2)}, SD: ${sd.toFixed(2)}\nNelson violations: ${violDesc||'None'}\nProcess capability: ${capStr}\nInterpret the chart with details on violations and capability. 4-5 analytical sentences.`
        : `Based on control chart for "${data.processName}" with ${outCount} out-of-control points, ${violations.length} Nelson violations, capability ${capStr}: Suggest 4-5 specific practical corrective actions. Direct sentences, no preamble.`;
    try{
      const res=await fetch('/api/smart-template',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({templateType:`SPC Control Chart`,fieldKey:field,fieldLabel:field,language:lang,formData:{processName:data.processName,mean:mean.toFixed(2),ucl:ucl.toFixed(2),lcl:lcl.toFixed(2)},instruction:instr})});
      const json=await res.json(); if(!res.ok)throw new Error(); setData(p=>({...p,[field]:json.suggestion||''}));
    }catch{setAiError(t.aiError);}
    setAiLoading(false); setAiField(null);
  };

  const download=()=>{
    save(data);
    const chartSVG=buildChartSVG(data.points,lang,data.usl,data.lsl);
    const cap=capability;
    const rows=validPts.map(p=>{
      const isOut=p.value>ucl||p.value<lcl;
      return `<tr style="background:${isOut?'#fef2f2':'white'}"><td style="padding:6px 10px;border:1px solid #e2e8f0">${p.label}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center;font-weight:800;color:${isOut?'#ef4444':'#1e293b'}">${p.value}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center">${isOut?'⚠️ '+(lang==='ar'?'خارج السيطرة':'Out of Control'):'✅ '+(lang==='ar'?'ضمن السيطرة':'In Control')}</td></tr>`;
    }).join('');
    const violRows=violations.map(v=>`<tr><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:800;color:${v.color}">${lang==='ar'?'قاعدة':'Rule'} ${v.rule}</td><td style="padding:6px 10px;border:1px solid #e2e8f0">${lang==='ar'?v.descAr:v.descEn}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:center">${v.indices.map(i=>i+1).join(', ')}</td></tr>`).join('');
    const capRating=cap?cpkRating(cap.cpk):null;
    const html=`<!DOCTYPE html><html dir="${t.dir}" lang="${lang}"><head><meta charset="UTF-8"><title>${t.reportTitle}</title>
<style>@page{size:A4 landscape;margin:11mm}body{font-family:Arial,sans-serif;direction:${t.dir};padding:14px;color:#1e293b;font-size:11px}
.hdr{background:linear-gradient(135deg,#0369a1,#0891b2);color:#fff;padding:12px 18px;border-radius:8px;margin-bottom:12px;display:flex;justify-content:space-between}
h1{margin:0;font-size:15px;color:#fff}.org{font-size:9px;opacity:.8}
.limits{display:flex;gap:10px;margin-bottom:10px}
.lim-box{flex:1;padding:7px 10px;border-radius:8px;text-align:center;font-size:10px;font-weight:800}
.chart-wrap{margin-bottom:10px;border-radius:8px;overflow:hidden;border:1px solid #e2e8f0}
th{background:#f1f5f9;padding:5px 8px;border:1px solid #cbd5e1;font-weight:800;font-size:9.5px}
.layout2{display:flex;gap:12px;margin-bottom:10px}
.footer{margin-top:12px;font-size:9px;color:#94a3b8;text-align:center}
.zone-legend{display:flex;gap:8px;margin-bottom:8px}
.zone-box{flex:1;padding:5px 8px;border-radius:6px;font-size:9.5px;font-weight:700;text-align:center}
@media print{.hdr,.chart-wrap,.lim-box,.zone-box{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<div class="hdr"><div><div class="org">${t.org}</div><h1>${t.reportTitle}: ${data.processName}</h1></div><div style="font-size:9px;opacity:.8">${new Date().toLocaleDateString(lang==='ar'?'ar-SA':'en-US',{year:'numeric',month:'long',day:'numeric'})}</div></div>
<div class="limits">
<div class="lim-box" style="background:#fef2f2;color:#ef4444">UCL = ${ucl.toFixed(2)} ${data.unit}</div>
<div class="lim-box" style="background:#f0fdf4;color:#22c55e">CL = ${mean.toFixed(2)} ${data.unit}</div>
<div class="lim-box" style="background:#fffbeb;color:#f59e0b">LCL = ${lcl.toFixed(2)} ${data.unit}</div>
<div class="lim-box" style="background:#f0f9ff;color:#0369a1">σ = ${sd.toFixed(2)} ${data.unit}</div>
${cap?`<div class="lim-box" style="background:${capRating?.color}18;color:${capRating?.color}">Cpk = ${cap.cpk.toFixed(2)}<br>${capRating?.label}</div>`:''}${cap?.cp!=null?`<div class="lim-box" style="background:#f5f3ff;color:#7c3aed">Cp = ${cap.cp.toFixed(2)}</div>`:''}
</div>
<div class="zone-legend"><div class="zone-box" style="background:#bbf7d0;color:#166534">${lang==='ar'?'المنطقة C — ±1σ (طبيعي)':'Zone C — ±1σ (Normal)'}</div><div class="zone-box" style="background:#fde68a;color:#92400e">${lang==='ar'?'المنطقة B — ±2σ (تحذير)':'Zone B — ±2σ (Warning)'}</div><div class="zone-box" style="background:#fecaca;color:#991b1b">${lang==='ar'?'المنطقة A — ±3σ (خطر)':'Zone A — ±3σ (Danger)'}</div></div>
${chartSVG?`<div class="chart-wrap">${chartSVG}</div>`:''}
<div class="layout2">
<div style="flex:1"><table style="width:100%;border-collapse:collapse"><thead><tr><th>${t.pointLabel}</th><th>${t.valueLabel}</th><th>${lang==='ar'?'الحالة':'Status'}</th></tr></thead><tbody>${rows}</tbody></table></div>
${violations.length>0?`<div style="flex:1">
<div style="font-weight:800;color:#ef4444;margin-bottom:6px;font-size:11px">⚠️ ${t.violationsTitle}</div>
<table style="width:100%;border-collapse:collapse"><thead><tr><th>${lang==='ar'?'القاعدة':'Rule'}</th><th>${lang==='ar'?'الوصف':'Description'}</th><th>${lang==='ar'?'النقاط':'Points'}</th></tr></thead><tbody>${violRows}</tbody></table>
</div>`:`<div style="flex:1;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:10px;font-size:11px;color:#166534;font-weight:700">✅ ${t.noViolations}</div>`}
</div>
${data.interpretation||data.action?`<div style="display:flex;gap:12px">${data.interpretation?`<div style="flex:1;background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:9px;font-size:10.5px"><strong>${t.interpLabel}:</strong><br>${data.interpretation}</div>`:''} ${data.action?`<div style="flex:1;background:#fff7ed;border:2px solid #fed7aa;border-radius:8px;padding:9px;font-size:10.5px"><strong>⚡ ${t.actionLabel}:</strong><br>${data.action}</div>`:''}</div>`:''}
<div class="footer">${t.org} — ${t.reportTitle}</div>
<script>window.onload=function(){setTimeout(function(){window.print();},400);}</script></body></html>`;
    const win=window.open('','_blank'); if(win){win.document.write(html);win.document.close();}
  };

  const chartSVG=buildChartSVG(data.points,lang,data.usl,data.lsl);

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/40 backdrop-blur-sm"
      onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <motion.div initial={{opacity:0,scale:0.95,y:16}} animate={{opacity:1,scale:1,y:0}}
        exit={{opacity:0,scale:0.95}} transition={{type:'spring',damping:28,stiffness:320}}
        dir={t.dir} className="relative w-full max-w-5xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex-none p-5 bg-gradient-to-r from-cyan-700 to-blue-700 text-white">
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
          <div className="grid grid-cols-4 gap-2 mt-3">
            <input value={data.processName} onChange={e=>setData(p=>({...p,processName:e.target.value}))} placeholder={t.procPh} dir={t.dir} className="col-span-2 px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none"/>
            <input value={data.unit} onChange={e=>setData(p=>({...p,unit:e.target.value}))} placeholder={t.unitPh} dir={t.dir} className="px-3 py-2 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/50 text-sm font-bold focus:outline-none"/>
            <div/>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-1.5 border border-white/20">
              <span className="text-xs font-bold text-white/70 shrink-0">{t.uslLabel}</span>
              <input type="number" value={data.usl||''} onChange={e=>setData(p=>({...p,usl:parseFloat(e.target.value)||0}))} placeholder={t.specPh} className="flex-1 bg-transparent text-white placeholder:text-white/40 text-sm font-black focus:outline-none text-right w-20"/>
            </div>
            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-1.5 border border-white/20">
              <span className="text-xs font-bold text-white/70 shrink-0">{t.lslLabel}</span>
              <input type="number" value={data.lsl||''} onChange={e=>setData(p=>({...p,lsl:parseFloat(e.target.value)||0}))} placeholder={t.specPh} className="flex-1 bg-transparent text-white placeholder:text-white/40 text-sm font-black focus:outline-none text-right w-20"/>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Data entry */}
          <div className="w-64 flex-none border-l border-slate-100 overflow-y-auto p-3 bg-slate-50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black text-slate-600">{lang==='ar'?'القراءات':'Readings'}</span>
              <button type="button" onClick={addPoint} className="p-1 rounded-lg bg-cyan-100 text-cyan-600 hover:bg-cyan-200 transition-colors"><Plus size={13}/></button>
            </div>
            {mean>0&&<>
              <div className="grid grid-cols-3 gap-1 mb-2 text-center text-xs font-black">
                <div className="py-1 rounded-lg bg-red-100 text-red-600">UCL<br/>{ucl.toFixed(1)}</div>
                <div className="py-1 rounded-lg bg-green-100 text-green-600">CL<br/>{mean.toFixed(1)}</div>
                <div className="py-1 rounded-lg bg-amber-100 text-amber-600">LCL<br/>{lcl.toFixed(1)}</div>
              </div>
              <div className="grid grid-cols-3 gap-1 mb-2 text-center text-xs font-black">
                <div className="py-1 rounded-lg bg-slate-100 text-slate-500">+1σ<br/>{(mean+sd).toFixed(1)}</div>
                <div className="py-1 rounded-lg bg-slate-100 text-slate-500">+2σ<br/>{(mean+2*sd).toFixed(1)}</div>
                <div className="py-1 rounded-lg bg-slate-100 text-slate-500">σ<br/>{sd.toFixed(2)}</div>
              </div>
            </>}
            {outCount>0&&<div className="mb-2 px-2 py-1 rounded-lg bg-red-100 text-red-600 text-xs font-black text-center">⚠️ {outCount} {lang==='ar'?'خارج السيطرة':'out of control'}</div>}
            {violations.length>0&&<div className="mb-2 px-2 py-1.5 rounded-lg bg-orange-100 text-orange-700 text-xs font-black">
              🚨 {violations.length} {lang==='ar'?'انتهاك Nelson':'Nelson violation(s)'}
              <div className="mt-1 space-y-0.5">{violations.map(v=>(
                <div key={v.rule} className="flex items-center gap-1" style={{color:v.color}}>
                  <span className="font-black">R{v.rule}:</span>
                  <span className="font-normal text-slate-600 text-xs">{lang==='ar'?v.descAr:v.descEn}</span>
                </div>
              ))}</div>
            </div>}
            {capability&&mean>0&&<div className="mb-2 rounded-lg overflow-hidden border border-slate-200">
              {[{label:'Cpk', val:capability.cpk},{label:'Cp', val:capability.cp}].filter(x=>x.val!=null).map(x=>{
                const r=cpkRating(x.val!);
                return <div key={x.label} className="flex items-center justify-between px-2 py-1.5 bg-white">
                  <span className="text-xs font-black text-slate-500">{x.label}</span>
                  <span className="text-xs font-black" style={{color:r.color}}>{(x.val!).toFixed(2)} — {r.label}</span>
                </div>;
              })}
            </div>}
            <div className="space-y-1.5">
              {data.points.map((pt,i)=>{
                const isOut=pt.value>0&&(pt.value>ucl||pt.value<lcl);
                return (
                  <div key={pt.id} className={`flex items-center gap-1.5 p-2 rounded-xl border ${isOut?'border-red-200 bg-red-50':'border-slate-200 bg-white'}`}>
                    <span className="text-xs font-black text-slate-400 w-4">{i+1}</span>
                    <input value={pt.label} onChange={e=>updPoint(pt.id,'label',e.target.value)} className="w-14 text-xs px-1 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:border-cyan-400" placeholder={lang==='ar'?'الفترة':'Period'}/>
                    <input type="number" value={pt.value||''} onChange={e=>updPoint(pt.id,'value',parseFloat(e.target.value)||0)}
                      className={`flex-1 text-xs text-center px-1 py-1 rounded-lg border focus:outline-none font-black ${isOut?'border-red-300 bg-red-50 text-red-600 focus:border-red-400':'border-slate-200 bg-slate-50 focus:border-cyan-400'}`}/>
                    {data.points.length>3&&<button type="button" onClick={()=>delPoint(pt.id)} className="p-0.5 text-red-300 hover:text-red-500"><Trash2 size={11}/></button>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart + analysis */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {aiError&&<div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle size={12}/>{aiError}</div>}
            {/* Zone legend */}
            {mean>0&&<div className="grid grid-cols-3 gap-2 text-center text-xs font-black">
              <div className="py-1.5 rounded-xl bg-green-100 text-green-700">🟢 {t.zoneC}<br/><span className="font-normal text-green-600">{lang==='ar'?'طبيعي':'Normal'}</span></div>
              <div className="py-1.5 rounded-xl bg-yellow-100 text-yellow-700">🟡 {t.zoneB}<br/><span className="font-normal text-yellow-600">{lang==='ar'?'تحذير':'Warning'}</span></div>
              <div className="py-1.5 rounded-xl bg-red-100 text-red-700">🔴 {t.zoneA}<br/><span className="font-normal text-red-600">{lang==='ar'?'خطر':'Danger'}</span></div>
            </div>}
            {chartSVG
              ? <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"><div dangerouslySetInnerHTML={{__html:chartSVG}}/></div>
              : <div className="bg-slate-100 rounded-2xl h-36 flex items-center justify-center text-slate-400 text-sm font-bold">{lang==='ar'?'أدخل قراءتين على الأقل لعرض المخطط':'Enter at least 2 readings to view chart'}</div>}
            {/* Cp/Cpk panel */}
            {capability&&mean>0&&<div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
              <div className="text-sm font-black text-slate-700 mb-2">📊 {t.capTitle}</div>
              <div className="grid grid-cols-2 gap-3">
                {[{label:t.cpkLabel,val:capability.cpk},{label:t.cpLabel,val:capability.cp}].filter(x=>x.val!=null).map(x=>{
                  const r=cpkRating(x.val!);
                  return <div key={x.label} className="rounded-xl p-3 text-center border-2" style={{borderColor:r.color+'40',background:r.color+'10'}}>
                    <div className="text-2xl font-black" style={{color:r.color}}>{(x.val!).toFixed(3)}</div>
                    <div className="text-xs font-black" style={{color:r.color}}>{x.label}</div>
                    <div className="text-xs mt-0.5 font-bold" style={{color:r.color}}>{r.label}</div>
                  </div>;
                })}
              </div>
              {capability.cpk<1&&<div className="mt-2 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold">⚠️ {lang==='ar'?'قدرة العملية غير كافية (Cpk < 1) — يتجاوز المنتج حدود المواصفات':'Process not capable (Cpk < 1) — output exceeds specification limits'}</div>}
            </div>}
            {/* Interpretation */}
            {[{k:'interpretation' as const, label:t.interpLabel, color:'#0369a1'},{k:'action' as const, label:t.actionLabel, color:'#d97706'}].map(f=>(
              <div key={f.k} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-black text-slate-700">{f.label}</label>
                  <button type="button" onClick={()=>askAI(f.k)} disabled={aiLoading||data.points.filter(p=>p.value>0).length<2}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black border transition-colors disabled:opacity-50"
                    style={{background:f.color+'10',borderColor:f.color+'40',color:f.color}}>
                    {aiLoading&&aiField===f.k?<><Loader2 size={10} className="animate-spin"/>{t.analyzing}</>:<><Sparkles size={10}/>{t.aiSuggest}</>}
                  </button>
                </div>
                <textarea value={data[f.k]} onChange={e=>setData(p=>({...p,[f.k]:e.target.value}))} dir={t.dir} rows={3}
                  placeholder={f.k==='interpretation'?t.interpPh:t.actionPh}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm resize-none focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 transition-all"/>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex-none flex items-center justify-between gap-3 p-4 bg-white border-t border-slate-100">
          <span className="text-xs text-slate-400">{savedAt?`${t.autoSave} ${savedAt.toLocaleTimeString(lang==='ar'?'ar-SA':'en-US',{hour:'2-digit',minute:'2-digit'})}`:t.autoSave}</span>
          <button type="button" onClick={download} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-700 to-blue-700 text-white font-black text-sm hover:opacity-90 transition-all shadow-md">
            <Download size={15}/>{t.download}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
