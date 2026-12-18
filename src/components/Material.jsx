import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen, FlaskConical, Plus, Pencil, Trash2, Sparkles,
  BrainCircuit, ArrowRight, FileText, X, Trophy, AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { Modal, ConfirmModal, Progress, Field } from './ui';
import {
  countdownLabel, materialStats, tipForProgress, uid, pdfToText,
  getTheoryDate, getPracticalDate, getPracticalStatus, calcFinalStatus,
  theoryProgress, practicalProgress
} from '../lib/helpers';

export default function Material({ materials, update, ai, toast }) {
  const { id } = useParams();
  const nav = useNavigate();
  const m = materials.find((x) => x.id === id);

  const [tab, setTab] = useState('lectures');
  const [editing, setEditing] = useState(null);
  const [explain, setExplain] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [showResults, setShowResults] = useState(false);

  if (!m) {
    return (
      <div className="card p-8 rounded-2xl text-center">
        المادة غير موجودة <Link className="gold" to="/">الرئيسية</Link>
      </div>
    );
  }

  const list = m[tab];
  const stats = materialStats(m);
  const theory = getTheoryDate(m);
  const practical = getPracticalDate(m);
  const practicalStatus = getPracticalStatus(m);
  const finalStatus = calcFinalStatus(m);
  const tProg = theoryProgress(m);
  const pProg = practicalProgress(m);
  const practicalType = m.practicalType || 'lectures';

  const saveLesson = (l) => {
    update(id, (x) => ({
      ...x,
      [tab]: x[tab].some((y) => y.id === l.id)
        ? x[tab].map((y) => (y.id === l.id ? l : y))
        : [...x[tab], l],
    }));
    setEditing(null);
  };

  const removeLesson = (lid) => {
    update(id, (x) => ({ ...x, [tab]: x[tab].filter((y) => y.id !== lid) }));
    setConfirmDelete(null);
  };

  const updateField = (k, v) => update(id, (x) => ({ ...x, [k]: v }));

  const runAI = async (action, l) => {
    setBusy(true);
    try {
      const text = await ai(action, l.content);
      if (action === 'quiz') {
        const clean = text.replace(/^```json/i, '').replace(/```$/i, '').trim();
        const j = JSON.parse(clean);
        nav('/quiz', { state: { questions: j.questions || [], lessonId: l.id } });
      } else {
        setExplain({ title: l.title, text });
      }
    } catch (err) {
      toast({ message: err.message || 'تعذر قراءة الاختبار.', type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <button className="btn ghost" onClick={() => nav('/')}>
        <ArrowRight size={17} /> العودة للمواد
      </button>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card rounded-3xl p-6"
      >
        <div className="flex justify-between items-start gap-3">
          <div>
            <h1 className="text-2xl font-extrabold font-display">{m.name}</h1>
            <p className="muted text-xs mt-2 font-mono">{m.code}</p>
          </div>
          <button
            className={`btn text-xs ${finalStatus.status === 'passed' ? 'primary' : 'ghost'}`}
            onClick={() => setShowResults(true)}
          >
            <Trophy size={15} /> النتائج
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
          <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
            <span className="muted">النظري</span>
            <b className="block mt-1 font-mono text-[11px]">{theory || 'غير محدد'}</b>
            {theory && <small className="block muted text-[10px] mt-1">{countdownLabel(theory)}</small>}
          </div>
          <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
            <span className="muted">العملي</span>
            <b className="block mt-1 font-mono text-[11px]">{practical || 'غير محدد'}</b>
            {practical && <small className="block muted text-[10px] mt-1">{countdownLabel(practical)}</small>}
          </div>
        </div>

        {practicalStatus.status === 'blocked' && (
          <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-start gap-2">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <div>
              <b>أنت محروم من الامتحان النظري</b>
              <p className="mt-1 text-[11px]">
                علامة العملي: {practicalStatus.grade}/{practicalStatus.max} ({practicalStatus.percent}%)
                — الحد الأدنى {practicalStatus.min}/{practicalStatus.max} (30%).
              </p>
            </div>
          </div>
        )}
        {practicalStatus.status === 'allowed' && (
          <div className="mt-4 p-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-500 text-xs flex items-center gap-2">
            <CheckCircle2 size={16} />
            <b>مسموح بالتقدم للامتحان النظري ({practicalStatus.grade}/{practicalStatus.max})</b>
          </div>
        )}

        <div className="mt-6 space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="muted">تقدم النظري (المحاضرات + الجلسات)</span>
              <b className="gold">{tProg}%</b>
            </div>
            <Progress value={tProg} />
          </div>
          {m.practicals.length > 0 && (
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="muted">تقدم العملي (الجلسات)</span>
                <b className="gold">{pProg}%</b>
              </div>
              <Progress value={pProg} />
            </div>
          )}
        </div>

        <div className="muted text-xs mt-3">
          المتبقي {stats.remaining} عنصر · الوقت المتوقع {stats.estimatedHours} ساعة
        </div>
        <p className="mt-4 p-3 rounded-xl bg-[var(--grass-soft)] text-sm text-[var(--grass)]">
          {tipForProgress(stats.progress)}
        </p>
      </motion.section>

      <div className="flex gap-2">
        <button
          className={`btn ${tab === 'lectures' ? 'primary' : 'ghost'}`}
          onClick={() => setTab('lectures')}
        >
          <BookOpen size={17} /> المحاضرات
        </button>
        {practicalType === 'lectures' && (
          <button
            className={`btn ${tab === 'practicals' ? 'primary' : 'ghost'}`}
            onClick={() => setTab('practicals')}
          >
            <FlaskConical size={17} /> جلسات العملي
          </button>
        )}
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-bold font-display">
          {tab === 'lectures' ? 'قائمة المحاضرات' : 'جلسات العملي'}
        </h2>
        <button
          className="btn primary"
          onClick={() => setEditing({
            id: uid(), title: '', date: '', status: 'لم تبدأ',
            link: '', notes: '', content: '', number: m.practicals.length + 1,
          })}
        >
          <Plus size={17} /> إضافة
        </button>
      </div>

      {!list.length ? (
        <div className="card rounded-2xl p-8 text-center muted text-sm">
          لا توجد عناصر بعد. أضف أول عنصر.
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((l, i) => (
            <motion.article
              key={l.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="card rounded-2xl p-4"
            >
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <span className="gold text-xs font-bold">
                    {tab === 'lectures' ? `محاضرة ${i + 1}` : `جلسة ${l.number || i + 1}`}
                  </span>
                  <h3 className="font-bold mt-1 font-display">{l.title}</h3>
                  <small className="muted font-mono">{l.date || 'بلا تاريخ'} · {l.status}</small>
                </div>
                <div className="flex gap-1">
                  <button className="btn ghost !p-2 !min-h-0" onClick={() => setEditing(l)} aria-label="تعديل">
                    <Pencil size={15} />
                  </button>
                  <button className="btn ghost !p-2 !min-h-0" onClick={() => setConfirmDelete(l)} aria-label="حذف">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <select
                  className="field !w-auto text-xs"
                  value={l.status}
                  onChange={(e) => saveLesson({ ...l, status: e.target.value })}
                >
                  <option>لم تبدأ</option>
                  <option>قيد الدراسة</option>
                  <option>منتهية</option>
                </select>
                <button
                  className="btn ghost text-xs"
                  disabled={!l.content || busy}
                  onClick={() => runAI('explain', l)}
                >
                  <Sparkles size={15} /> اشرح لي
                </button>
                <button
                  className="btn ghost text-xs"
                  disabled={!l.content || busy}
                  onClick={() => runAI('quiz', l)}
                >
                  <BrainCircuit size={15} /> ولّد اختباراً
                </button>
                {l.link && (
                  <a
                    className="btn ghost text-xs"
                    href={l.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    فتح الرابط
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <Modal open={showResults} onClose={() => setShowResults(false)} title={`نتائج ${m.name}`} maxWidth="32rem">
        <div className="space-y-4">
          {practicalStatus.status === 'blocked' ? (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-sm">
              <AlertTriangle size={18} className="inline mr-2" />
              <b>راسب — محروم من الامتحان النظري</b>
              <p className="mt-2 text-xs">
                علامة العملي: {practicalStatus.grade}/{practicalStatus.max}
                {' '}({practicalStatus.percent}%) — الحد الأدنى {practicalStatus.min}/{practicalStatus.max} (30%).
              </p>
              <p className="mt-2 text-xs">لا يمكنك إدخال علامة النهائي. أعِد المادة في السنة التالية.</p>
            </div>
          ) : practicalStatus.status === 'pending' && practicalType !== 'none' ? (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500 text-sm">
              <b>أدخل علامة العملي أولًا</b>
              <p className="mt-1 text-xs">سيتم تحديد ما إذا كنت مسموحًا بالتقدم للنظري.</p>
              <input
                type="number"
                className="field mt-3"
                value={m.practicalGrade ?? ''}
                onChange={(e) => updateField('practicalGrade', e.target.value)}
                placeholder={`من ${m.practicalMax || 20}`}
              />
            </div>
          ) : (
            <>
              {practicalType !== 'none' && (
                <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5">
                  <h4 className="text-sm font-bold mb-2">علامة العملي</h4>
                  <input
                    type="number"
                    className="field"
                    value={m.practicalGrade ?? ''}
                    onChange={(e) => updateField('practicalGrade', e.target.value)}
                    placeholder={`من ${m.practicalMax || 20}`}
                  />
                  {practicalStatus.status === 'allowed' && (
                    <p className="text-xs text-green-500 mt-2 flex items-center gap-1">
                      <CheckCircle2 size={14} /> مسموح بالتقدم للنظري
                    </p>
                  )}
                </div>
              )}

              <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5">
                <h4 className="text-sm font-bold mb-2">العلامة النهائية (0–100)</h4>
                <input
                  type="number"
                  className="field"
                  value={m.finalGrade ?? ''}
                  onChange={(e) => updateField('finalGrade', e.target.value)}
                  placeholder="العلامة النهائية"
                  min="0"
                  max="100"
                />
                {m.finalGrade !== '' && m.finalGrade !== undefined && (
                  <p className={`text-xs mt-2 flex items-center gap-1 ${finalStatus.status === 'passed' ? 'text-green-500' : 'text-red-500'}`}>
                    {finalStatus.status === 'passed' ? (
                      <><CheckCircle2 size={14} /> ناجح — {finalStatus.letter}</>
                    ) : (
                      <><AlertTriangle size={14} /> راسب</>
                    )}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </Modal>

      {editing && (
        <LessonForm
          item={editing}
          practical={tab === 'practicals'}
          onClose={() => setEditing(null)}
          onSave={saveLesson}
          ai={ai}
        />
      )}

      <Modal open={!!explain} onClose={() => setExplain(null)} title={`شرح: ${explain?.title || ''}`}>
        <div className="whitespace-pre-wrap text-sm leading-8">{explain?.text}</div>
      </Modal>

      <ConfirmModal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => removeLesson(confirmDelete.id)}
        title="حذف العنصر"
        message={`سيتم حذف "${confirmDelete?.title}" نهائيًا. هل أنت متأكد؟`}
      />
    </div>
  );
}

function LessonForm({ item, practical, onClose, onSave, ai }) {
  const [v, setV] = useState(item);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const f = (k, x) => setV((p) => ({ ...p, [k]: x }));

  async function onPdf(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      setMsg('حجم الملف كبير جدًا. الحد الأقصى: 20 ميجابايت.');
      e.target.value = '';
      return;
    }
    setBusy(true);
    setMsg('جارٍ تحليل ملف PDF...');
    try {
      const { extractPdfContent } = await import('../lib/pdf');
      const result = await extractPdfContent(file, ai);
      if (!result.text) throw new Error('لم يتم استخراج نص.');
      f('content', (v.content ? v.content + '\n\n' : '') + result.text);
      setMsg(
        result.source === 'gemini'
          ? 'تم استخراج النص عبر الذكاء الاصطناعي ✅'
          : 'تم استخراج النص بنجاح ✅'
      );
    } catch (err) {
      setMsg('تعذر قراءة الملف: ' + err.message);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  }

  return (
    <Modal open={true} onClose={onClose} title={item.title ? 'تعديل المحتوى' : 'إضافة محتوى'}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!v.title.trim()) return;
          if (v.link && !/^https?:\/\//i.test(v.link)) return;
          onSave({ ...v, title: v.title.trim() });
        }}
      >
        {practical && (
          <Field label="رقم الجلسة" type="number" value={v.number} change={(x) => f('number', +x)} />
        )}
        <Field label="العنوان *" value={v.title} change={(x) => f('title', x)} required />
        <Field label="التاريخ" type="date" value={v.date} change={(x) => f('date', x)} />
        <label className="block text-xs muted space-y-2">
          الحالة
          <select className="field" value={v.status} onChange={(e) => f('status', e.target.value)}>
            <option>لم تبدأ</option>
            <option>قيد الدراسة</option>
            <option>منتهية</option>
          </select>
        </label>
        <Field label="الرابط" value={v.link} change={(x) => f('link', x)} />
        <Field label="ملاحظات" area value={v.notes} change={(x) => f('notes', x)} />

        <label className="block text-xs muted space-y-2">
          نص المحاضرة / المحتوى
          <textarea
            className="field min-h-36"
            value={v.content}
            onChange={(e) => f('content', e.target.value)}
            placeholder="الصق نص المحاضرة هنا، أو ارفع ملف PDF..."
          />
        </label>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <label className="btn ghost text-xs cursor-pointer">
              <FileText size={15} /> رفع ملف PDF
              <input
                type="file"
                accept="application/pdf,.pdf"
                hidden
                onChange={onPdf}
                disabled={busy}
              />
            </label>
            {msg && <span className="text-xs muted">{msg}</span>}
          </div>
          <p className="text-[10px] muted">الحد الأقصى: 20 ميجابايت</p>
        </div>

        <button className="btn primary w-full" disabled={busy}>حفظ</button>
      </form>
    </Modal>
  );
}
