import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BrainCircuit, RotateCcw, CheckCircle2, XCircle, Trophy } from 'lucide-react';
import { readQuizLog, saveQuizAttempt } from '../lib/helpers';

export default function Quiz() {
  const loc = useLocation();
  const nav = useNavigate();
  const qs = loc.state?.questions || [];
  const lessonId = loc.state?.lessonId || null;
  const [ans, setAns] = useState({});
  const [sent, setSent] = useState(false);

  if (!qs.length) {
    return (
      <div className="card rounded-2xl p-8 text-center max-w-lg mx-auto">
        <BrainCircuit className="gold mx-auto mb-3" size={38} />
        <h2 className="font-bold text-xl font-display">لا يوجد اختبار مفتوح</h2>
        <p className="muted my-3 text-sm">أنشئ اختباراً من صفحة إحدى المحاضرات.</p>
        <button className="btn primary mx-auto" onClick={() => nav('/')}>
          الرئيسية
        </button>
      </div>
    );
  }

  const score = qs.reduce((s, q, i) => {
    if (q.type === 'short') {
      const user = String(ans[i] || '').trim().toLowerCase();
      const correct = String(q.answerText || '').trim().toLowerCase();
      return s + (user === correct ? 1 : 0);
    }
    return s + (Number(ans[i]) === Number(q.answer) ? 1 : 0);
  }, 0);

  const submit = () => {
    setSent(true);
    if (lessonId) {
      const log = readQuizLog();
      const newLog = saveQuizAttempt(log, lessonId, score, qs.length);
      localStorage.setItem('exam-assistant-quiz-log', JSON.stringify(newLog));
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold font-display">اختبر فهمك</h1>
        <p className="muted text-sm">{qs.length} سؤال · التصحيح بعد الإرسال</p>
      </div>

      {qs.map((q, i) => {
        const userAns = ans[i];
        const isCorrect =
          q.type === 'short'
            ? String(userAns || '').trim().toLowerCase() === String(q.answerText || '').trim().toLowerCase()
            : Number(userAns) === Number(q.answer);

        return (
          <motion.section
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="card rounded-2xl p-5"
          >
            <small className="gold font-bold text-xs">
              السؤال {i + 1} ·{' '}
              {q.type === 'mcq' ? 'اختيار من متعدد' : q.type === 'tf' ? 'صح أو خطأ' : 'إجابة قصيرة'}
            </small>
            <h3 className="font-bold my-3 font-display">{q.question}</h3>

            {q.type === 'short' ? (
              <input
                className="field"
                disabled={sent}
                value={ans[i] || ''}
                onChange={(e) => setAns((p) => ({ ...p, [i]: e.target.value }))}
                placeholder="اكتب إجابتك"
              />
            ) : (
              <div className="space-y-2">
                {(q.options || []).map((o, j) => (
                  <label
                    key={j}
                    className={`flex gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      sent && j === Number(q.answer)
                        ? 'border-green-500/50 bg-green-500/10'
                        : sent && Number(userAns) === j
                        ? 'border-red-500/50 bg-red-500/10'
                        : 'border-white/10 hover:border-[var(--gold)]/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name={'q' + i}
                      disabled={sent}
                      checked={Number(userAns) === j}
                      onChange={() => setAns((p) => ({ ...p, [i]: j }))}
                    />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
            )}

            {sent && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 rounded-xl bg-black/20 text-sm"
              >
                <div className="flex items-center gap-2 mb-2">
                  {isCorrect ? (
                    <CheckCircle2 className="text-green-400" size={18} />
                  ) : (
                    <XCircle className="text-red-400" size={18} />
                  )}
                  <b className={isCorrect ? 'text-green-400' : 'text-red-400'}>
                    {isCorrect ? 'إجابة صحيحة' : 'إجابة خاطئة'}
                  </b>
                </div>
                {q.type === 'short' ? (
                  <p>
                    <b className="gold">الإجابة النموذجية: </b>
                    {q.answerText || '—'}
                  </p>
                ) : (
                  !isCorrect && (
                    <p>
                      <b className="gold">الإجابة الصحيحة: </b>
                      {(q.options || [])[q.answer]}
                    </p>
                  )
                )}
                {q.explanation && <p className="muted mt-2 leading-7">{q.explanation}</p>}
              </motion.div>
            )}
          </motion.section>
        );
      })}

      {sent ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card rounded-2xl p-6 text-center"
        >
          <Trophy className="gold mx-auto mb-2" size={36} />
          <b className="text-4xl gold font-display">{score} / {qs.length}</b>
          <p className="muted my-3">نتيجتك</p>
          <button
            className="btn primary mx-auto"
            onClick={() => {
              setAns({});
              setSent(false);
            }}
          >
            <RotateCcw size={16} /> إعادة الاختبار
          </button>
        </motion.div>
      ) : (
        <button
          className="btn primary w-full"
          onClick={submit}
          disabled={Object.keys(ans).length < qs.length}
        >
          {Object.keys(ans).length < qs.length
            ? `أجب على جميع الأسئلة (${Object.keys(ans).length}/${qs.length})`
            : 'تصحيح الاختبار وعرض النتيجة'}
        </button>
      )}
    </div>
  );
}
