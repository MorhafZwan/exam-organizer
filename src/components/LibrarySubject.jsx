import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen, FlaskConical, Download, Plus, ArrowRight, FileText,
  CheckCircle2, AlertCircle, Calendar
} from 'lucide-react';
import { getSubject, getLectures, getPdfPublicUrl } from '../lib/library';
import { uid } from '../lib/helpers';

export default function LibrarySubject({ materials, addMaterial }) {
  const { subjectId } = useParams();
  const nav = useNavigate();
  const [subject, setSubject] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('lecture');
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([getSubject(subjectId), getLectures(subjectId)])
      .then(([sub, lecs]) => {
        setSubject(sub);
        setLectures(lecs);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [subjectId]);

  const theoretical = lectures.filter((l) => l.type === 'lecture');
  const practicals = lectures.filter((l) => l.type === 'practical');
  const currentList = tab === 'lecture' ? theoretical : practicals;

  const handleAddToAssistant = async () => {
    if (!subject) return;
    setAdding(true);
    try {
      const newMaterial = {
        id: uid(),
        name: subject.name,
        code: subject.code || '',
        theoryExamDate: subject.exam_date || '',
        practicalExamDate: '',
        plannedLectures: theoretical.length,
        plannedPracticals: practicals.length,
        color: '#D4AF37',
        notes: subject.notes || '',
        practicalMax: 20,
        practicalType: practicals.length > 0 ? 'lectures' : 'none',
        finalGrade: '',
        year: 1,
        semester: 1,
        lectures: theoretical.map((l) => ({
          id: uid(),
          title: l.title,
          date: l.date || '',
          status: 'لم تبدأ',
          link: l.pdf_url ? getPdfPublicUrl(l.pdf_url) : '',
          notes: '',
          content: l.content || '',
        })),
        practicals: practicals.map((l) => ({
          id: uid(),
          title: l.title,
          date: l.date || '',
          status: 'لم تبدأ',
          link: l.pdf_url ? getPdfPublicUrl(l.pdf_url) : '',
          notes: '',
          content: l.content || '',
          number: l.order || 0,
        })),
      };
      addMaterial(newMaterial);
      setAdded(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="card rounded-2xl p-8 text-center muted text-sm">
        جارٍ التحميل...
      </div>
    );
  }

  if (error) {
    return (
      <div className="card rounded-2xl p-8 text-center text-red-500 text-sm">
        <AlertCircle size={18} className="mx-auto mb-2" /> {error}
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="card p-8 rounded-2xl text-center">
        المادة غير موجودة <Link className="gold" to="/library">المكتبة</Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <button className="btn ghost" onClick={() => nav('/library')}>
        <ArrowRight size={17} /> العودة للمكتبة
      </button>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card rounded-3xl p-6"
      >
        <div className="flex justify-between items-start gap-3 flex-wrap">
          <div>
            <h1 className="text-2xl font-extrabold font-display">{subject.name}</h1>
            {subject.code && (
              <p className="muted text-xs mt-1 font-mono">{subject.code}</p>
            )}
          </div>
          <button
            className="btn primary"
            onClick={handleAddToAssistant}
            disabled={adding || added}
          >
            {added ? (
              <>
                <CheckCircle2 size={16} /> تمت الإضافة للمساعد
              </>
            ) : (
              <>
                <Plus size={16} /> {adding ? 'جارٍ الإضافة...' : 'إضافة المادة إلى المساعد'}
              </>
            )}
          </button>
        </div>

        {subject.exam_date && (
          <div className="mt-4 p-3 rounded-xl bg-black/5 dark:bg-white/5 text-xs flex items-center gap-2">
            <Calendar size={14} className="gold" />
            <span className="muted">تاريخ الامتحان:</span>
            <b className="font-mono">{subject.exam_date}</b>
          </div>
        )}

        {subject.notes && (
          <p className="mt-3 muted text-sm">{subject.notes}</p>
        )}
      </motion.section>

      <div className="flex gap-2">
        <button
          className={`btn ${tab === 'lecture' ? 'primary' : 'ghost'}`}
          onClick={() => setTab('lecture')}
        >
          <BookOpen size={17} /> المحاضرات ({theoretical.length})
        </button>
        <button
          className={`btn ${tab === 'practical' ? 'primary' : 'ghost'}`}
          onClick={() => setTab('practical')}
        >
          <FlaskConical size={17} /> جلسات العملي ({practicals.length})
        </button>
      </div>

      {!currentList.length ? (
        <div className="card rounded-2xl p-8 text-center muted text-sm">
          لا توجد {tab === 'lecture' ? 'محاضرات' : 'جلسات عملي'} بعد.
        </div>
      ) : (
        <div className="space-y-3">
          {currentList.map((l, i) => {
            const pdfUrl = getPdfPublicUrl(l.pdf_url);
            return (
              <motion.article
                key={l.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="card rounded-2xl p-4"
              >
                <div className="flex justify-between gap-3 items-start">
                  <div className="min-w-0">
                    <span className="gold text-xs font-bold">
                      {tab === 'lecture' ? `محاضرة ${i + 1}` : `جلسة ${l.order || i + 1}`}
                    </span>
                    <h3 className="font-bold mt-1 font-display">{l.title}</h3>
                    {l.date && (
                      <small className="muted font-mono">{l.date}</small>
                    )}
                  </div>
                  {pdfUrl && (
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="btn primary text-xs shrink-0"
                    >
                      <Download size={15} /> تحميل PDF
                    </a>
                  )}
                </div>
                {l.content && (
                  <p className="mt-3 muted text-xs leading-6 whitespace-pre-wrap line-clamp-3">
                    {l.content.slice(0, 300)}
                    {l.content.length > 300 ? '...' : ''}
                  </p>
                )}
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
