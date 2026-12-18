export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return json({ error: 'طريقة الطلب غير مدعومة.' }, 405);
    }

    const key = env.GEMINI_API_KEY;
    if (!key) {
      return json({ error: 'لم يتم إعداد GEMINI_API_KEY في إعدادات Cloudflare.' }, 503);
    }

    let b;
    try {
      b = await request.json();
    } catch {
      return json({ error: 'بيانات الطلب غير صالحة.' }, 400);
    }

    const action = ['explain', 'quiz', 'ask', 'ocr'].includes(b.action) ? b.action : null;
    const content = typeof b.content === 'string' ? b.content.slice(0, 30000) : '';
    const question = typeof b.question === 'string' ? b.question.slice(0, 3000) : '';
    const pdfBase64 = typeof b.pdfBase64 === 'string' ? b.pdfBase64 : '';

    if (!action) return json({ error: 'نوع العملية غير صحيح.' }, 400);

    if (action === 'ocr') {
      if (!pdfBase64) return json({ error: 'لم يتم إرسال ملف PDF.' }, 400);
      return handleOcr(key, pdfBase64);
    }

    if (action !== 'ask' && !content.trim()) {
      return json({ error: 'أضف نص المحاضرة أولاً.' }, 400);
    }
    if (action === 'ask' && !question.trim()) {
      return json({ error: 'اكتب سؤالك للمساعد.' }, 400);
    }

    const prompts = {
      explain: `اشرح بالعربية شرحاً تعليمياً منظماً النص التالي، والتزم بمحتواه:\n${content}`,
      quiz: `أنشئ 8 أسئلة عربية متنوعة من النص حصراً، وأخرج JSON صالحاً فقط بالشكل {"questions":[{"type":"mcq","question":"...","options":["...","...","...","..."],"answer":0,"explanation":"..."},{"type":"tf","question":"...","options":["صح","خطأ"],"answer":0,"explanation":"..."},{"type":"short","question":"...","answerText":"...","explanation":"..."}]}. answer رقم الفهرس.\n${content}`,
      ask: `أجب بالعربية اعتماداً حصراً على المحاضرات. إذا لم تجد الإجابة قل ذلك بوضوح.\nالمواد:\n${content}\nالسؤال:\n${question}`,
    };

    try {
      const r = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' +
          encodeURIComponent(key),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompts[action] }] }],
            generationConfig: { temperature: 0.35, maxOutputTokens: 4500 },
          }),
        }
      );

      const d = await r.json();
      if (!r.ok) {
        return json({ error: d?.error?.message || 'تعذر الاتصال بخدمة Gemini.' }, 502);
      }

      const text = d?.candidates?.[0]?.content?.parts?.map((x) => x.text || '').join('').trim();
      return text
        ? json({ text }, 200)
        : json({ error: 'وصل رد فارغ من Gemini.' }, 502);
    } catch {
      return json(
        { error: 'تعذر الاتصال بالذكاء الاصطناعي. تحقق من الإنترنت وحاول مجدداً.' },
        502
      );
    }
  },
};

async function handleOcr(key, pdfBase64) {
  try {
    const prompt = `استخرج كل النص الموجود في هذا الملف، واشرح الرسومات/المخططات إن وُجدت، واكتب النتيجة بالعربية بشكل منظم. إذا كان الملف يحتوي على صور، فصف محتواها بدقة.`;

    const r = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' +
        encodeURIComponent(key),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType: 'application/pdf',
                    data: pdfBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 8000 },
        }),
      }
    );

    const d = await r.json();
    if (!r.ok) {
      return json({ error: d?.error?.message || 'تعذر تحليل ملف PDF.' }, 502);
    }

    const text = d?.candidates?.[0]?.content?.parts?.map((x) => x.text || '').join('').trim();
    return text
      ? json({ text }, 200)
      : json({ error: 'لم يتم استخراج نص من الملف.' }, 502);
  } catch {
    return json({ error: 'تعذر تحليل ملف PDF.' }, 502);
  }
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
