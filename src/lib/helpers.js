export const STORE = 'exam-assistant-v1';
export const THEME_KEY = 'exam-assistant-theme';

export const colors = ['#D4AF37', '#86C06C', '#5B8DEF', '#B47ADB', '#D98565', '#36A6A0'];

export const uid = () =>
  crypto.randomUUID?.() || String(Date.now() + Math.random());

export const emptyMaterial = {
  name: '',
  code: '',
  theoryExamDate: '',
  practicalExamDate: '',
  plannedLectures: 0,
  plannedPracticals: 0,
  color: colors[0],
  notes: '',
  practicalMax: 20,
  practicalType: 'lectures',
  finalGrade: '',
  year: 1,
  semester: 1,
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

export const theoryProgress = (m) => {
  const lectures = m.lectures || [];
  const practicals = m.practicals || [];
  const total = lectures.length + practicals.length;
  if (!total) return 0;
  const done =
    lectures.filter((x) => x.status === 'منتهية').length +
    practicals.filter((x) => x.status === 'منتهية').length;
  return Math.round((done / total) * 100);
};

export const practicalProgress = (m) => {
  const practicals = m.practicals || [];
  if (!practicals.length) return 0;
  return Math.round(
    (practicals.filter((x) => x.status === 'منتهية').length / practicals.length) * 100
  );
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

export const getTheoryDate = (m) => m.theoryExamDate || m.examDate || '';
export const getPracticalDate = (m) => m.practicalExamDate || '';

export const getNextExam = (m) => {
  const t = getTheoryDate(m);
  const p = getPracticalDate(m);
  const candidates = [];
  if (t) candidates.push({ type: 'theory', date: t, days: daysDiff(t) });
  if (p) candidates.push({ type: 'practical', date: p, days: daysDiff(p) });
  candidates.sort((a, b) => a.days - b.days);
  return candidates[0] || null;
};

export const PRACTICAL_THRESHOLD = 0.3;

export const getPracticalStatus = (m) => {
  const type = m.practicalType || 'lectures';

  if (type === 'none') {
    return { status: 'no-practical', allowed: true, type };
  }

  if (m.practicalGrade === '' || m.practicalGrade === undefined || m.practicalGrade === null) {
    return { status: 'pending', allowed: false, type };
  }

  const max = m.practicalMax || 20;
  const min = Math.ceil(max * PRACTICAL_THRESHOLD);
  const grade = Number(m.practicalGrade);
  const allowed = grade >= min;

  return {
    status: allowed ? 'allowed' : 'blocked',
    allowed,
    min,
    max,
    grade,
    percent: Math.round((grade / max) * 100),
    type,
  };
};

export const LETTER_GRADES = [
  { min: 90, label: 'ممتاز' },
  { min: 80, label: 'جيد جدًا' },
  { min: 70, label: 'جيد' },
  { min: 60, label: 'مقبول' },
  { min: 0, label: 'راسب' },
];

export const calcLetterGrade = (grade) => {
  const g = Number(grade);
  if (!Number.isFinite(g)) return null;
  return LETTER_GRADES.find((x) => g >= x.min)?.label || 'راسب';
};

export const calcFinalStatus = (m) => {
  const ps = getPracticalStatus(m);

  if (ps.status === 'blocked') {
    return { status: 'failed', label: 'راسب', blocked: true };
  }

  const g = Number(m.finalGrade);
  if (!Number.isFinite(g) || m.finalGrade === '' || m.finalGrade === undefined) {
    return { status: 'pending', label: 'قيد الانتظار' };
  }

  if (g >= 60) {
    return { status: 'passed', label: 'ناجح', letter: calcLetterGrade(g) };
  }
  return { status: 'failed', label: 'راسب' };
};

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
  } catch {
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
    throw new Error('لم يتم العثور على نص قابل للاستخراج. الملف قد يكون صورة ممسوحة. اكتب النص يدويًا.');
  }
  return text;
}

export const YEAR_SETTINGS_KEY = 'exam-assistant-year-settings';

export const readYearSettings = () => {
  try {
    const x = JSON.parse(localStorage.getItem(YEAR_SETTINGS_KEY) || '{}');
    return typeof x === 'object' && x ? x : {};
  } catch {
    return {};
  }
};

export const saveYearSettings = (settings) => {
  localStorage.setItem(YEAR_SETTINGS_KEY, JSON.stringify(settings));
};

export const isFailedSubject = (m) => {
  const g = Number(m.finalGrade);
  return Number.isFinite(g) && m.finalGrade !== '' && m.finalGrade !== undefined && g < 60;
};

export const getFailedCount = (materials) =>
  materials.filter(isFailedSubject).length;

export const calcSemesterAverage = (materials) => {
  if (!materials.length) return null;
  const graded = materials.filter(
    (m) => Number.isFinite(Number(m.finalGrade)) && m.finalGrade !== '' && m.finalGrade !== undefined
  );
  if (!graded.length) return null;
  const total = graded.reduce((s, m) => {
    const g = Number(m.finalGrade);
    return s + (isFailedSubject(m) ? 60 : g);
  }, 0);
  return Math.round((total / graded.length) * 100) / 100;
};

export const calcYearAverage = (materials) => {
  if (!materials.length) return null;
  const graded = materials.filter(
    (m) => Number.isFinite(Number(m.finalGrade)) && m.finalGrade !== '' && m.finalGrade !== undefined
  );
  if (!graded.length) return null;
  const total = graded.reduce((s, m) => {
    const g = Number(m.finalGrade);
    return s + (isFailedSubject(m) ? 60 : g);
  }, 0);
  return Math.round((total / graded.length) * 100) / 100;
};

export const getYearStatus = (materials, yearNumber, settings) => {
  if (!materials.length) return { status: 'empty', failedCount: 0 };

  const graded = materials.filter(
    (m) => Number.isFinite(Number(m.finalGrade)) && m.finalGrade !== '' && m.finalGrade !== undefined
  );

  if (!graded.length) {
    return { status: 'pending', failedCount: 0, message: 'أدخل العلامات النهائية' };
  }

  const failedCount = getFailedCount(materials);
  const totalGraded = graded.length;
  const yearSettings = settings?.[yearNumber] || {};
  const maxFailed = yearSettings.maxFailed ?? 4;
  const adminPromote = yearSettings.adminPromote ?? 0;

  // إذا كل المواد راسبة → راسب
  if (failedCount === totalGraded && totalGraded > 0) {
    return { status: 'failed', failedCount, reason: 'all-failed' };
  }

  // إذا > 4 مواد راسبة → راسب (إلا بترفع إداري)
  if (failedCount > maxFailed) {
    if (adminPromote && failedCount <= adminPromote) {
      return {
        status: 'passed_admin',
        failedCount,
        adminPromote,
        average: calcYearAverage(materials),
      };
    }
    return { status: 'failed', failedCount, reason: 'too-many-failed' };
  }

  // ناجح (مع حمل المواد إن وُجدت)
  return {
    status: 'passed',
    failedCount,
    average: calcYearAverage(materials),
  };
};

export const groupByYear = (materials) => {
  const map = {};
  materials.forEach((m) => {
    const y = m.year || 1;
    if (!map[y]) map[y] = [];
    map[y].push(m);
  });
  return map;
};

export const groupBySemester = (materials) => {
  const map = {};
  materials.forEach((m) => {
    const s = m.semester || 1;
    if (!map[s]) map[s] = [];
    map[s].push(m);
  });
  return map;
};
