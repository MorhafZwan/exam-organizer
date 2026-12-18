import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Plus, Trash2, Pencil, FileText, BookOpen, FlaskConical, Upload
} from 'lucide-react';
import { getSubject, getLectures, getPdfPublicUrl } from '../lib/library';
import {
  addLecture, updateLecture, deleteLecture, uploadPdf, deletePdf, updateSubject
} from '../lib/admin';

export default function AdminSubject() {
  const { subjectId } = useParams();
  const nav = useNavigate();
  const [subject, setSubject] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('lecture');
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    load();
  }, [subjectId]);

  const load = async () => {
    setLoading(true);
    try {
      const [sub, lecs] = await Promise.all([getSubject(subjectId), getLectures(subjectId)]);
      setSubject(sub);
      setLectures(lecs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const theoretical = lectures.filter((l) => l.type === 'lecture');
  const practicals = lectures.filter((l) => l.type === 'practical');
  const currentList = tab === 'lecture' ? theoretical : practicals;

  const handleSaveLecture = async (lecture) => {
    setBusy(true);
    try {
      if (lecture.id) {
        await updateLecture(lecture.id, lecture);
      } else {
        await addLecture(subjectId, lecture);
      }
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteLecture = async (id) => {
    if (!confirm('حذف المحاضرة؟')) return;
    try {
      await deleteLecture(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="card p-8 text-center muted">جارٍ التحميل...</div>;

  if (!subject) {
    return (
      <div className="card p-8 text-center">
        المادة غير موجودة <button className="gold" onClick={() => nav('/admin')}>لوحة التحكم</button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <button className="btn ghost" onClick={() => nav('/admin')}>
        <ArrowRight size={17} /> العودة للوحة التحكم
      </button>

      <div className="card rounded-3xl p-6">
        <h1 className="text-2xl font-extrabold font-display">{subject.name}</h1>
        {subject.code && <p className="muted text-xs mt-1 font-mono">{subject.code}</p>}
      </div>

      {error && <div className="card rounded-2xl p-4 text-red-500 text-sm">{error}</div>}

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

      <div className="flex justify-between items-center">
        <h2 className="font-bold font-display">
          {tab === 'lecture' ? 'المحاضرات' : 'جلسات العملي'}
        </h2>
        <button
          className="btn primary"
          onClick={() => setEditing({
            id: null,
            title: '',
            type: tab,
            date: '',
            pdf_url: '',
            content: '',
            order: currentList.length + 1,
          })}
        >
          <Plus size={16} /> إضافة
        </button>
      </div>

      {!currentList.length ? (
        <div className="card rounded-2xl p-8 text-center muted text-sm">
          لا توجد عناصر بعد.
        </div>
      ) : (
        <div className="space-y-3">
          {currentList.map((l, i) => {
            const pdfUrl = getPdfPublicUrl(l.pdf_url);
            const hasContent = l.content && l.content.trim().length > 0;
            return (
              <div key={l.id} className="card rounded-2xl p-4">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <span className="gold text-xs font-bold">
                      {tab === 'lecture' ? `محاضرة ${i + 1}` : `جلسة ${l.order || i + 1}`}
                    </span>
                    <h3 className="font-bold mt-1 font-display">{l.title}</h3>
                    {l.date && <small className="muted font-mono">{l.date}</small>}
                  </div>
                  <div className="flex gap-1">
                    <button className="btn ghost !p-2 !min-h-0" onClick={() => setEditing(l)} aria-label="تعديل">
                      <Pencil size={14} />
                    </button>
                    <button className="btn danger !p-2 !min-h-0" onClick={() => handleDeleteLecture(l.id)} aria-label="حذف">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {pdfUrl && (
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn ghost text-xs"
                    >
                      <FileText size={14} /> عرض PDF
                    </a>
                  )}
                  {hasContent ? (
                    <span className="text-xs text-green-500">✓ المحتوى موجود</span>
                  ) : (
                    <span className="text-xs text-amber-500">⚠ لا يوجد محتوى نصي</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <LectureForm
          lecture={editing}
          subjectId={subjectId}
          onClose={() => setEditing(null)}
          onSave={handleSaveLecture}
          busy={busy}
        />
      )}
    </div>
  );
}

function LectureForm({ lecture, subjectId, onClose, onSave, busy }) {
  const [v, setV] = useState(lecture);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [msg, setMsg] = useState('');
  const f = (k, x) => setV((p) => ({ ...p, [k]: x }));

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 20 * 1024 * 1024) {
      setMsg('حجم الملف كبير جدًا (الحد 20MB).');
      return;
    }
    if (f.type !== 'application/pdf') {
      setMsg('الملف يجب أن يكون PDF.');
      return;
    }
    setFile(f);
    setMsg(`تم اختيار: ${f.name}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!v.title.trim()) return;
    setUploading(true);
    try {
      let pdf_url = v.pdf_url;
      let content = v.content || '';

      if (file) {
        // 1. رفع PDF
        const path = await uploadPdf(file, subjectId, v.id || Date.now());
        pdf_url = path;

        // 2. إذا content فارغ → استخراج النص من PDF (Gemini Vision)
        if (!content.trim()) {
          setExtracting(true);
          setMsg('جارٍ استخراج النص من PDF...');
          try {
            const base64 = await fileToBase64(file);
            const res = await fetch('/api/ai', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'ocr', pdfBase64: base64 }),
            });
            const data = await res.json();
            if (res.ok && data.text) {
              content = data.text;
              setMsg('تم استخراج النص بنجاح ✅');
            } else {
              setMsg('تعذر استخراج النص: ' + (data.error || 'خطأ غير معروف'));
            }
          } catch (err) {
            setMsg('تعذر استخراج النص: ' + err.message);
          } finally {
            setExtracting(false);
          }
        }
      }

      await onSave({ ...v, pdf_url, content });
    } catch (err) {
      setMsg('خطأ: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="modalback" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={handleSubmit} className="modal card rounded-3xl p-6 space-y-3" style={{ maxWidth: '32rem' }}>
        <h3 className="font-bold text-xl font-display">
          {v.id ? 'تعديل المحاضرة' : 'إضافة محاضرة'}
        </h3>

        <label className="block text-xs muted space-y-2">
          العنوان *
          <input className="field" value={v.title} onChange={(e) => f('title', e.target.value)} required />
        </label>

        <label className="block text-xs muted space-y-2">
          التاريخ
          <input className="field" type="date" value={v.date || ''} onChange={(e) => f('date', e.target.value)} />
        </label>

        <label className="block text-xs muted space-y-2">
          الترتيب (رقم)
          <input className="field" type="number" value={v.order || 0} onChange={(e) => f('order', +e.target.value)} />
        </label>

        <label className="block text-xs muted space-y-2">
          المحتوى (اختياري — يُستخرج تلقائيًا من PDF)
          <textarea
            className="field min-h-24"
            value={v.content || ''}
            onChange={(e) => f('content', e.target.value)}
            placeholder="اتركه فارغًا لاستخراج النص تلقائيًا من PDF..."
          />
        </label>

        <div className="space-y-2">
          <label className="block text-xs muted">رفع ملف PDF (الحد الأقصى: 20 ميجابايت)</label>
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFile}
            className="field"
            disabled={uploading || extracting}
          />
          {msg && <p className="text-xs muted">{msg}</p>}
        </div>

        <div className="flex gap-2 justify-end pt-2">
          <button type="button" className="btn ghost" onClick={onClose} disabled={uploading || extracting}>
            إلغاء
          </button>
          <button type="submit" className="btn primary" disabled={uploading || extracting || busy}>
            {uploading || extracting ? 'جارٍ المعالجة...' : 'حفظ'}
          </button>
        </div>
      </form>
    </div>
  );
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        resolve(result.split(',')[1]);
      } else {
        reject(new Error('تعذر تحويل الملف.'));
      }
    };
    reader.onerror = () => reject(new Error('تعذر قراءة الملف.'));
    reader.readAsDataURL(file);
  });
}
