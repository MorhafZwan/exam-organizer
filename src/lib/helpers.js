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
  const buf = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buf }).promise;
  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((x) => x.str).join(' ') + '\n\n';
  }
  return text.trim();
}
