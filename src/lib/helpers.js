export const STORE = 'exam-assistant-v1';
export const THEME_KEY = 'exam-assistant-theme';

export const colors = ['#D4AF37', '#86C06C', '#5B8DEF', '#B47ADB', '#D98565', '#36A6A0'];

export const uid = () =>
  crypto.randomUUID?.() || String(Date.now() + Math.random());

export const emptyMaterial = {
  name: '',
  code: '',
  examDate: '',
  plannedLectures: 0,
  plannedPracticals: 0,
  color: colors[0],
  notes: '',
};

export const readMaterials = () => {
  try {
    const x = JSON.parse(localStorage.getItem(STORE) || '[]');
    return Array.isArray(x) ? x : [];
  } catch {
    return [];
  }
};

export const daysDiff = (d) => {
  if (!d) return null;
  const [y, m, day] = d.split('-').map(Number);
  const target = Date.UTC(y, m - 1, day);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.ceil((target - today) / 86400000);
};

export const countdownLabel = (d) => {
  const n = daysDiff(d);
  if (n === null) return 'غير محدد';
  if (n < 0) return 'انتهى';
  if (n === 0) return 'اليوم الامتحان';
  if (n === 1) return 'غدًا الامتحان';
  return `باقي ${n} يوم`;
};

export const materialProgress = (m) => {
  const all = [...(m.lectures || []), ...(m.practicals || [])];
  if (!all.length) return 0;
  return Math.round((all.filter((x) => x.status === 'منتهية').length / all.length) * 100);
};

export const materialStats = (m) => {
  const all = [...(m.lectures || []), ...(m.practicals || [])];
  const done = all.filter((x) => x.status === 'منتهية').length;
  const remaining = all.length - done;
  const inProgress = all.filter((x) => x.status === 'قيد الدراسة').length;
  return {
    total: all.length,
    done,
    remaining,
    inProgress,
    progress: materialProgress(m),
    estimatedHours: Math.round(remaining * 1.5 * 10) / 10,
  };
};

export const tipForProgress = (p) => {
  if (p === 100) return 'ممتاز! أنهيت المحتوى المسجّل. انتقل للمراجعة وحل الأسئلة.';
  if (p >= 60) return 'تقدم جيد. أكمل العناصر المتبقية ثم اختبر فهمك.';
  if (p > 0) return 'استمر بوتيرة ثابتة، وراجع العناصر قيد الدراسة.';
  return 'ابدأ بإضافة أول محاضرة وسجّل تقدمك بعد كل جلسة.';
};

// استخراج نص من PDF
export async function pdfToText(file) {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

  if (file.size > 20 * 1024 * 1024) {
    throw new Error('حجم الملف كبير جدًا (الحد 20MB).');
  }

  const buf = await file.arrayBuffer();
  let pdf;
  try {
    pdf = await pdfjs.getDocument({ data: buf, useSystemFonts: true }).promise;
  } catch (e) {
    throw new Error('تعذر فتح ملف PDF. قد يكون مشفّرًا أو تالفًا.');
  }

  if (pdf.numPages > 150) {
    throw new Error('عدد الصفحات كبير جدًا (الحد 150 صفحة).');
  }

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
  if (!text || text.length < 20) {
    throw new Error('لم يتم العثور على نص قابل للاستخراج. الملف قد يكون صورة ممسوحة (Scan). اكتب النص يدويًا.');
  }
  return text;
}


// سجل محاولات الاختبارات
export const QUIZ_LOG_KEY = 'exam-assistant-quiz-log';

export const readQuizLog = () => {
  try {
    const x = JSON.parse(localStorage.getItem(QUIZ_LOG_KEY) || '{}');
    return typeof x === 'object' && x ? x : {};
  } catch {
    return {};
  }
};

export const saveQuizAttempt = (log, lessonId, score, total) => {
  const prev = log[lessonId] || { attempts: 0, best: 0, last: 0 };
  return {
    ...log,
    [lessonId]: {
      attempts: prev.attempts + 1,
      best: Math.max(prev.best, score),
      last: score,
      total,
      date: new Date().toISOString(),
    },
  };
};

export const getLessonLog = (log, lessonId) => log[lessonId] || null;
