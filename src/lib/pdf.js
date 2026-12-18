export async function extractPdfContent(file, ai) {
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('حجم الملف كبير جدًا. الحد الأقصى: 20 ميجابايت.');
  }

  // أولًا: نجرب استخراج النص محليًا (سريع)
  try {
    const pdfjs = await import('pdfjs-dist');
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

    const buf = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: buf, useSystemFonts: true }).promise;

    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const items = content.items || [];
      let pageText = '';
      for (const item of items) {
        if (item.str && item.str.trim()) pageText += item.str + ' ';
      }
      text += pageText.trim() + '\n\n';
    }

    text = text.trim();

    // إذا كان النص كافيًا → نعيده
    if (text && text.length >= 50) {
      return { text, source: 'local' };
    }
  } catch (err) {
    // إذا فشل الاستخراج المحلي → ننتقل إلى Gemini
  }

  // ثانيًا: نرسل PDF إلى Gemini (للملفات الممسوحة/الرسومات)
  const base64 = await fileToBase64(file);
  const response = await ai('ocr', '', '', base64);

  return { text: response, source: 'gemini' };
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        const base64 = result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error('تعذر تحويل الملف.'));
      }
    };
    reader.onerror = () => reject(new Error('تعذر قراءة الملف.'));
    reader.readAsDataURL(file);
  });
}
