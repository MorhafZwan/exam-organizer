import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen, FlaskConical, Download, Plus, ArrowRight,
  CheckCircle2, AlertCircle, Calendar, X
} from 'lucide-react';
import { getSubjectFull, getLectures, getPdfPublicUrl } from '../lib/library';
import { uid } from '../lib/helpers';

export default function LibrarySubject({ materials, addMaterial }) {
  const { subjectId } = useParams();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('lecture');
  const [showAddModal, setShowAddModal] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([getSubjectFull(subjectId), getLectures(subjectId)])
      .then(([d, lecs]) => {
        setData(d);
        setLectures(lecs);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [subjectId]);

  const theoretical = lectures.filter((l) => l.type === 'lecture');
  const practicals = lectures.filter((l) => l.type === 'practical');
  const currentList = tab === 'lecture' ? theoretical : practicals;

  const handleConfirmAdd = (formData) => {
    if (!data) return;
    const { subject, semester, year, track } = data;

    const newMaterial = {
      id: uid(),
      name: subject.name,
      code: subject.code || '',
      theoryExamDate: formData.theoryExamDate || '',
      practicalExamDate: formData.practicalExamDate || '',
      plannedLectures: theoretical.length,
      plannedPracticals: practicals.length,
      color: '#D4AF37',
      notes: subject.notes || '',
      practicalMax: formData.practicalMax || 20,
      practicalType: formData.practicalType || (practicals.length > 0 ? 'lectures' : 'none'),
      finalGrade: '',
      year: year?.number || 1,
      semester: semester?.number || 1,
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
    setShowAddModal(false);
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

  if (!data) {
    return (
      <div className="card p-8 rounded-2xl text-center">
        المادة غير موجودة <Link className="gold" to="/library">المكتبة</Link>
      </div>
    );
  }

  const { subject, semester, year, track } = data;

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
            onClick={() => setShowAddModal(true)}
            disabled={added}
          >
            {added ? (
              <>
                <CheckCircle2 size={16} /> تمت الإضافة للمساعد
              </>
            ) : (
              <>
                <Plus size={16} /> إضافة المادة إلى المساعد
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4 text-xs">
          {year && (
            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5">
              <span className="muted">السنة</span>
              <b className="block mt-1">السنة {year.number}</b>
            </div>
          )}
          {semester && (
            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5">
              <span className="muted">الفصل</span>
              <b className="block mt-1">
                الفصل {semester.number === 1 ? 'الأول' : 'الثاني'}
              </b>
            </div>
          )}
          {track && (
            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5">
              <span className="muted">التخصص</span>
              <b className="block mt-1">{track.name}</b>
            </div>
          )}
        </div>

        {subject.exam_date && (
          <div className="mt-3 p-3 rounded-xl bg-black/5 dark:bg-white/5 text-xs flex items-center gap-2">
            <Calendar size={14} className="gold" />
            <span className="muted">تاريخ الامتحان (من المكتبة):</span>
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

      {showAddModal && (
        <AddToAssistantModal
          subject={subject}
          year={year}
          semester={semester}
          track={track}
          hasPracticals={practicals.length > 0}
          onClose={() => setShowAddModal(false)}
          onConfirm={handleConfirmAdd}
        />
      )}
    </div>
  );
}

function AddToAssistantModal({ subject, year, semester, track, hasPracticals, onClose, onConfirm }) {
  const [theoryExamDate, setTheoryExamDate] = useState(subject.exam_date || '');
  const [practicalExamDate, setPracticalExamDate] = useState('');
  const [practicalType, setPracticalType] = useState(hasPracticals ? 'lectures' : 'none');
  const [practicalMax, setPracticalMax] = useState(20);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      theoryExamDate,
      practicalExamDate,
      practicalType,
      practicalMax,
    });
  };

  return (
    <div className="modalback" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        onSubmit={handleSubmit}
        className="modal card rounded-3xl p-6 space-y-4"
        style={{ maxWidth: '32rem' }}
      >
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-bold text-xl font-display">إضافة المادة إلى المساعد</h3>
          <button
            type="button"
            onClick={onClose}
            className="btn ghost !p-2 !min-h-0"
            aria-label="إغلاق"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-3 rounded-xl bg-[var(--gold-soft)] text-xs flex flex-wrap gap-3">
          {year && <span><b>السنة:</b> {year.number}</span>}
          {semester && <span><b>الفصل:</b> {semester.number === 1 ? 'الأول' : 'الثاني'}</span>}
          {track && <span><b>التخصص:</b> {track.name}</span>}
        </div>

        <p className="muted text-xs">
          حدّد تواريخ الامتحانات ونوع الامتحان العملي. يمكنك تعديلها لاحقًا.
        </p>

        <label className="block text-xs muted space-y-2">
          تاريخ الامتحان النظري
          <input
            className="field"
            type="date"
            value={theoryExamDate}
            onChange={(e) => setTheoryExamDate(e.target.value)}
          />
        </label>

        <label className="block text-xs muted space-y-2">
          نوع الامتحان العملي
          <select
            className="field"
            value={practicalType}
            onChange={(e) => setPracticalType(e.target.value)}
          >
            <option value="lectures">له جلسات عملي</option>
            <option value="exam-only">امتحان عملي / مقابلة فقط</option>
            <option value="none">لا يوجد امتحان عملي</option>
          </select>
        </label>

        {practicalType !== 'none' && (
          <>
            <label className="block text-xs muted space-y-2">
              تاريخ الامتحان العملي
              <input
                className="field"
                type="date"
                value={practicalExamDate}
                onChange={(e) => setPracticalExamDate(e.target.value)}
              />
            </label>

            <label className="block text-xs muted space-y-2">
              العلامة القصوى للعملي
              <select
                className="field"
                value={practicalMax}
                onChange={(e) => setPracticalMax(+e.target.value)}
              >
                <option value={20}>20</option>
                <option value={30}>30</option>
              </select>
            </label>
          </>
        )}

        <div className="flex gap-2 justify-end pt-2">
          <button type="button" className="btn ghost" onClick={onClose}>
            إلغاء
          </button>
          <button type="submit" className="btn primary">
            <Plus size={16} /> إضافة إلى المساعد
          </button>
        </div>
      </form>
    </div>
  );
}
