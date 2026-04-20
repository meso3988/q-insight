import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const specialtyPrompts: Record<string, string> = {
  accreditation: 'خبير في الاعتماد المؤسسي ومعايير CBAHI وJCI',
  risk_management: 'خبير في إدارة المخاطر السريرية والمؤسسية',
  patient_safety: 'خبير في سلامة المرضى والحوادث السريرية',
  committees: 'خبير في اللجان الطبية والحوكمة المؤسسية',
  charters_management: 'خبير في السياسات والمواثيق والإجراءات الصحية',
  charters: 'خبير في السياسات والمواثيق والإجراءات الصحية',
};

export async function POST(request: Request) {
  const { consultationId } = await request.json();

  // Use service role to bypass RLS
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );

  const { data: consultation, error } = await supabase
    .from('consultations')
    .select('id, subject, description, specialty')
    .eq('id', consultationId)
    .single();

  if (error || !consultation) {
    console.error('Consultation fetch error:', error?.message, 'ID:', consultationId);
    return NextResponse.json({ error: 'الاستشارة غير موجودة' }, { status: 404 });
  }

  const expertRole = specialtyPrompts[consultation.specialty] || 'خبير في الجودة الصحية';

  const openrouterKey = process.env.OPENROUTER_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  const prompt = `أنت ${expertRole} في المملكة العربية السعودية. أجب بشكل مهني ومنظم باللغة العربية. استخدم المعايير والأنظمة السعودية المعتمدة مثل معايير CBAHI وJCI ولوائح وزارة الصحة.\n\nالاستشارة:\nالعنوان: ${consultation.subject}\nالتفاصيل: ${consultation.description || 'لا توجد تفاصيل إضافية'}`;

  let aiAnswer: string;

  if (openrouterKey) {
    const freeModels = [
      'x-ai/grok-4-1-fast',
      'x-ai/grok-3-mini-beta:free',
      'x-ai/grok-3-mini-beta',
      'meta-llama/llama-3.3-70b-instruct:free',
      'mistralai/mistral-small-3.1-24b-instruct:free',
      'google/gemma-3-27b-it:free',
    ];
    let lastError = '';
    let answered = false;
    aiAnswer = '';

    for (const model of freeModels) {
      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${openrouterKey}`,
            'HTTP-Referer': 'https://q-insight.sa',
            'X-Title': 'Q-Insight',
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 1024,
          }),
        });
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (response.ok && content && !data.error) {
          aiAnswer = content;
          answered = true;
          console.log('OpenRouter success with model:', model);
          break;
        }
        lastError = data.error?.message || JSON.stringify(data.error) || 'فشل';
        console.warn(`OpenRouter model ${model} failed:`, lastError);
      } catch (e) {
        lastError = String(e);
        console.warn(`OpenRouter model ${model} exception:`, e);
      }
    }

    if (!answered) {
      return NextResponse.json({ error: `OpenRouter: جميع النماذج غير متاحة — ${lastError}` }, { status: 500 });
    }
  } else if (geminiKey) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
        }),
      }
    );
    const data = await response.json();
    if (!response.ok || data.error) {
      console.error('Gemini API error:', JSON.stringify(data));
      return NextResponse.json({ error: `Gemini: ${data.error?.message || 'فشل الاتصال'}` }, { status: 500 });
    }
    aiAnswer = data.candidates?.[0]?.content?.parts?.[0]?.text || 'تعذّر توليد الإجابة';
  } else if (openaiKey) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });
    const data = await response.json();
    aiAnswer = data.choices?.[0]?.message?.content || 'تعذّر توليد الإجابة';
  } else {
    aiAnswer = `بناءً على استفسارك حول "${consultation.subject}"، يمكن توضيح ما يلي:\n\nوفقاً للمعايير والأنظمة الصحية المعتمدة في المملكة العربية السعودية، يُنصح باتباع الإجراءات الموثقة المعتمدة من الجهات المختصة مثل وزارة الصحة وهيئة الاعتماد CBAHI.\n\nيرجى مراجعة المستشار المختص للحصول على الإجابة المعتمدة والمراجعة المهنية لهذه الحالة.`;
  }

  await supabase
    .from('consultations')
    .update({
      ai_answer: aiAnswer,
      status: 'under_review',
      updated_at: new Date().toISOString(),
    })
    .eq('id', consultationId);

  return NextResponse.json({ ai_answer: aiAnswer });
}
