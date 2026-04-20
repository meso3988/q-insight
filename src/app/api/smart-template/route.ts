import { NextRequest, NextResponse } from 'next/server';

const OPENROUTER_MODELS = [
  'x-ai/grok-3-mini-beta:free',
  'x-ai/grok-3-mini-beta',
  'meta-llama/llama-3.3-70b-instruct:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
  'google/gemma-3-27b-it:free',
];

export async function POST(req: NextRequest) {
  try {
    const { templateType, fieldKey, fieldLabel, formData, language = 'ar', instruction } = await req.json();

    const contextSummary = Object.entries(formData as Record<string, unknown>)
      .filter(([, v]) => {
        if (Array.isArray(v)) return v.length > 0;
        return v && String(v).trim();
      })
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' / ') : v}`)
      .join('\n');

    const isAr = language === 'ar';

    const systemPrompt = isAr
      ? `أنت خبير في إدارة الجودة وسلامة المرضى في المنشآت الصحية بالمملكة العربية السعودية. تساعد في تعبئة نماذج تحليل السبب الجذري (RCA) بشكل احترافي وفق معايير CBAHI وJCI. أجب دائماً باللغة العربية بشكل مختصر ومهني ومنظم.`
      : `You are a healthcare quality and patient safety expert specializing in Saudi Arabian health facilities. You help fill Root Cause Analysis (RCA) forms professionally according to CBAHI, JCI, and international standards. Always respond in English concisely and professionally.`;

    const defaultInstructionAr = 'اكتب محتوى مقترح ومهني لهذا الحقل فقط، بدون مقدمات، بأسلوب مؤسسي رسمي (2-5 جمل).';
    const defaultInstructionEn = 'Write a professional suggested content for this field only, no preamble, in formal institutional style (2-5 sentences).';
    const finalInstruction = instruction || (isAr ? defaultInstructionAr : defaultInstructionEn);

    const userPrompt = isAr
      ? `قم بمساعدتي في تعبئة الحقل التالي من نموذج "${templateType}":\nالحقل: ${fieldLabel}\n\nالسياق المتوفر:\n${contextSummary || 'لا يوجد سياق بعد'}\n\n${finalInstruction}`
      : `Help me fill in the following field from a "${templateType}" form:\nField: ${fieldLabel}\n\nContext already filled in the form:\n${contextSummary || 'No context yet'}\n\n${finalInstruction}`;

    const openrouterKey = process.env.OPENROUTER_API_KEY;
    const geminiKey     = process.env.GEMINI_API_KEY;

    let result = '';

    const TIMEOUT_MS = 25_000;

    const fetchWithTimeout = (url: string, options: RequestInit): Promise<Response> => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
    };

    const maxTokens = instruction && instruction.length > 200 ? 1200 : 600;

    if (openrouterKey) {
      for (const model of OPENROUTER_MODELS) {
        try {
          const res = await fetchWithTimeout('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${openrouterKey}`,
              'HTTP-Referer': 'https://q-insight.sa',
              'X-Title': 'Q-Insight Smart Template',
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
              ],
              max_tokens: maxTokens,
              temperature: 0.7,
            }),
          });
          const data = await res.json();
          const content = data.choices?.[0]?.message?.content;
          if (res.ok && content && !data.error) {
            console.log('[smart-template] OpenRouter success:', model);
            result = content;
            break;
          }
          console.warn('[smart-template] OpenRouter model failed:', model, data.error?.message || res.status);
        } catch (e) {
          console.warn('[smart-template] OpenRouter exception:', model, e);
          continue;
        }
      }
    }

    if (!result && geminiKey) {
      try {
        const res = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
              generationConfig: { temperature: 0.7, maxOutputTokens: maxTokens },
            }),
          }
        );
        const data = await res.json();
        if (res.ok && !data.error) {
          result = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
          if (result) console.log('[smart-template] Gemini success');
        } else {
          console.warn('[smart-template] Gemini failed:', data.error?.message || res.status);
        }
      } catch (e) {
        console.warn('[smart-template] Gemini exception:', e);
      }
    }

    if (!result) {
      return NextResponse.json({ error: 'تعذّر الاتصال بالذكاء الاصطناعي — يرجى المحاولة مرة أخرى' }, { status: 500 });
    }

    return NextResponse.json({ suggestion: result.trim() });
  } catch (e) {
    console.error('Smart template AI error:', e);
    return NextResponse.json({ error: 'خطأ داخلي' }, { status: 500 });
  }
}
