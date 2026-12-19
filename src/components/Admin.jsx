import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield, Plus, Trash2, ChevronLeft, GraduationCap, BookOpen,
  Settings, LogOut, Lock, Layers
} from 'lucide-react';
import { SkeletonGrid, SkeletonList } from './ui';
import {
  getColleges, getYears, getSemesters, getSubjects,
  getTracks, getSemestersByTrack
} from '../lib/library';
import {
  addCollege, deleteCollege, addYear, deleteYear,
  addSemester, deleteSemester, addSubject, deleteSubject,
  addTrack, deleteTrack
} from '../lib/admin';

const ADMIN_KEY = import.meta.env.VITE_ADMIN_KEY || 'admin';
const AUTH_KEY = 'exam-assistant-admin-auth';

export default function Admin() {
  const nav = useNavigate();
  const [authed, setAuthed] = useState(() => localStorage.getItem(AUTH_KEY) === ADMIN_KEY);
  const [keyInput, setKeyInput] = useState('');
  const [error, setError] = useState('');

  const [colleges, setColleges] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState(null);

  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);

  const [tracks, setTracks] = useState([]);
  const [selectedTrack, setSelectedTrack] = useState(null);

  const [semesters, setSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState(null);

  const [subjects, setSubjects] = useState([]);

  const [newName, setNewName] = useState('');
  const [newNumber, setNewNumber] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authed) return;
    loadColleges();
  }, [authed]);

  const loadColleges = async () => {
    setLoading(true);
    try {
      setColleges(await getColleges());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (keyInput === ADMIN_KEY) {
      localStorage.setItem(AUTH_KEY, ADMIN_KEY);
      setAuthed(true);
      setError('');
    } else {
      setError('المفتاح غير صحيح.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_KEY);
    setAuthed(false);
  };

  // ===== Colleges =====
  const handleAddCollege = async () => {
    if (!newName.trim()) return;
    try {
      await addCollege(newName.trim());
      setNewName('');
      await loadColleges();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteCollege = async (id) => {
    if (!confirm('حذف الكلية وكل ما بداخلها؟')) return;
    try {
      await deleteCollege(id);
      await loadColleges();
    } catch (err) {
      setError(err.message);
    }
  };

  const selectCollege = async (c) => {
    setSelectedCollege(c);
    setSelectedYear(null);
    setSelectedTrack(null);
    setSelectedSemester(null);
    setYears([]);
    setTracks([]);
    setSemesters([]);
    setSubjects([]);
    setLoading(true);
    try {
      setYears(await getYears(c.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ===== Years =====
  const handleAddYear = async () => {
    if (!selectedCollege) return;
    try {
      await addYear(selectedCollege.id, +newNumber);
      setNewNumber(1);
      setYears(await getYears(selectedCollege.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteYear = async (id) => {
    if (!confirm('حذف السنة؟')) return;
    try {
      await deleteYear(id);
      setYears(await getYears(selectedCollege.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const selectYear = async (y) => {
    setSelectedYear(y);
    setSelectedTrack(null);
    setSelectedSemester(null);
    setTracks([]);
    setSemesters([]);
    setSubjects([]);
    setLoading(true);
    try {
      const t = await getTracks(y.id);
      setTracks(t);
      if (!t.length) {
        // لا توجد تخصصات → جلب الفصول مباشرة
        const s = await getSemesters(y.id);
        setSemesters(s.filter((x) => !x.track_id));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ===== Tracks =====
  const handleAddTrack = async () => {
    if (!selectedYear || !newName.trim()) return;
    try {
      await addTrack(selectedYear.id, newName.trim());
      setNewName('');
      setTracks(await getTracks(selectedYear.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteTrack = async (id) => {
    if (!confirm('حذف التخصص وكل ما بداخله؟')) return;
    try {
      await deleteTrack(id);
      setTracks(await getTracks(selectedYear.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const selectTrack = async (t) => {
    setSelectedTrack(t);
    setSelectedSemester(null);
    setSemesters([]);
    setSubjects([]);
    setLoading(true);
    try {
      setSemesters(await getSemestersByTrack(t.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ===== Semesters =====
  const handleAddSemester = async () => {
    if (!selectedYear) return;
    try {
      const trackId = selectedTrack ? selectedTrack.id : null;
      await addSemester(selectedYear.id, +newNumber, trackId);
      setNewNumber(1);
      if (selectedTrack) {
        setSemesters(await getSemestersByTrack(selectedTrack.id));
      } else {
        const all = await getSemesters(selectedYear.id);
        setSemesters(all.filter((x) => !x.track_id));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteSemester = async (id) => {
    if (!confirm('حذف الفصل؟')) return;
    try {
      await deleteSemester(id);
      if (selectedTrack) {
        setSemesters(await getSemestersByTrack(selectedTrack.id));
      } else {
        const all = await getSemesters(selectedYear.id);
        setSemesters(all.filter((x) => !x.track_id));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const selectSemester = async (s) => {
    setSelectedSemester(s);
    setLoading(true);
    try {
      setSubjects(await getSubjects(s.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ===== Subjects =====
  const handleAddSubject = async () => {
    if (!selectedSemester || !newName.trim()) return;
    try {
      await addSubject(selectedSemester.id, { name: newName.trim() });
      setNewName('');
      setSubjects(await getSubjects(selectedSemester.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteSubject = async (id) => {
    if (!confirm('حذف المادة وكل محاضراتها؟')) return;
    try {
      await deleteSubject(id);
      setSubjects(await getSubjects(selectedSemester.id));
    } catch (err) {
      setError(err.message);
    }
  };

  // ===== Breadcrumb navigation =====
  const goToRoot = async () => {
    setSelectedCollege(null);
    setSelectedYear(null);
    setSelectedTrack(null);
    setSelectedSemester(null);
    setYears([]);
    setTracks([]);
    setSemesters([]);
    setSubjects([]);
    await loadColleges();
  };

  const goToCollege = async () => {
    if (!selectedCollege) return;
    setSelectedYear(null);
    setSelectedTrack(null);
    setSelectedSemester(null);
    setTracks([]);
    setSemesters([]);
    setSubjects([]);
    try {
      setYears(await getYears(selectedCollege.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const goToYear = async () => {
    if (!selectedYear) return;
    setSelectedTrack(null);
    setSelectedSemester(null);
    setSemesters([]);
    setSubjects([]);
    try {
      const t = await getTracks(selectedYear.id);
      setTracks(t);
      if (!t.length) {
        const s = await getSemesters(selectedYear.id);
        setSemesters(s.filter((x) => !x.track_id));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const goToTrack = async () => {
    if (!selectedTrack) return;
    setSelectedSemester(null);
    setSubjects([]);
    try {
      setSemesters(await getSemestersByTrack(selectedTrack.id));
    } catch (err) {
      setError(err.message);
    }
  };

  // ===== Login Screen =====
  if (!authed) {
    return (
      <div className="min-h-[70vh] grid place-items-center">
        <form onSubmit={handleLogin} className="card rounded-3xl p-8 w-full max-w-sm space-y-4">
          <div className="text-center">
            <Lock className="gold mx-auto mb-3" size={40} />
            <h1 className="text-xl font-extrabold font-display">لوحة التحكم</h1>
            <p className="muted text-xs mt-1">للمطور فقط</p>
          </div>
          <input
            type="password"
            className="field"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="المفتاح السري"
            autoFocus
          />
          {error && <p className="text-red-500 text-xs text-center">{error}</p>}
          <button className="btn primary w-full">
            <Shield size={16} /> دخول
          </button>
          <Link to="/" className="btn ghost w-full text-xs">العودة للرئيسية</Link>
        </form>
      </div>
    );
  }

  // ===== Admin Dashboard =====
  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <Shield className="gold" size={28} />
          <div>
            <h1 className="text-2xl font-extrabold font-display">لوحة التحكم</h1>
            <p className="muted text-xs">إدارة المكتبة الجامعية</p>
          </div>
        </div>
        <button className="btn ghost text-xs" onClick={handleLogout}>
          <LogOut size={14} /> خروج
        </button>
      </div>

      {error && (
        <div className="card rounded-2xl p-4 text-red-500 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button className="btn ghost !p-2 !min-h-0 text-xs" onClick={() => setError('')}>✕</button>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button
          onClick={goToRoot}
          className={`btn ghost text-xs ${!selectedCollege ? 'primary' : ''}`}
        >
          الكليات
        </button>
        {selectedCollege && (
          <>
            <ChevronLeft size={14} className="muted" />
            <button
              onClick={goToCollege}
              className="text-xs gold font-bold hover:underline"
            >
              {selectedCollege.name}
            </button>
          </>
        )}
        {selectedYear && (
          <>
            <ChevronLeft size={14} className="muted" />
            <button
              onClick={goToYear}
              className="text-xs gold font-bold hover:underline"
            >
              السنة {selectedYear.number}
            </button>
          </>
        )}
        {selectedTrack && (
          <>
            <ChevronLeft size={14} className="muted" />
            <button
              onClick={goToTrack}
              className="text-xs gold font-bold hover:underline"
            >
              {selectedTrack.name}
            </button>
          </>
        )}
        {selectedSemester && (
          <>
            <ChevronLeft size={14} className="muted" />
            <span className="text-xs gold font-bold">
              الفصل {selectedSemester.number === 1 ? 'الأول' : 'الثاني'}
            </span>
          </>
        )}
      </div>

      {loading && (
  <>
    {!selectedCollege && <SkeletonList count={3} />}
    {selectedCollege && !selectedYear && <SkeletonList count={5} />}
    {selectedYear && !selectedTrack && !selectedSemester && tracks.length === 0 && <SkeletonList count={3} />}
    {selectedSemester && <SkeletonList count={5} />}
  </>
)}

      {/* ===== Colleges list ===== */}
      {!selectedCollege && !loading && (
        <div className="card rounded-2xl p-5 space-y-3">
          <h2 className="font-bold font-display">الكليات</h2>
          <div className="flex gap-2">
            <input
              className="field flex-1"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم الكلية الجديدة"
            />
            <button className="btn primary" onClick={handleAddCollege}>
              <Plus size={16} /> إضافة
            </button>
          </div>
          <div className="space-y-2">
            {colleges.map((c) => (
              <div key={c.id} className="flex justify-between items-center p-3 rounded-xl bg-black/5 dark:bg-white/5">
                <button
                  onClick={() => selectCollege(c)}
                  className="flex items-center gap-2 text-sm font-bold hover:underline"
                >
                  <GraduationCap size={16} className="gold" /> {c.name}
                </button>
                <button
                  className="btn danger !p-2 !min-h-0"
                  onClick={() => handleDeleteCollege(c.id)}
                  aria-label="حذف"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== Years list ===== */}
      {selectedCollege && !selectedYear && !loading && (
        <div className="card rounded-2xl p-5 space-y-3">
          <h2 className="font-bold font-display">سنوات {selectedCollege.name}</h2>
          <div className="flex gap-2">
            <select
              className="field !w-32"
              value={newNumber}
              onChange={(e) => setNewNumber(e.target.value)}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>السنة {n}</option>
              ))}
            </select>
            <button className="btn primary" onClick={handleAddYear}>
              <Plus size={16} /> إضافة
            </button>
          </div>
          <div className="space-y-2">
            {years.map((y) => (
              <div key={y.id} className="flex justify-between items-center p-3 rounded-xl bg-black/5 dark:bg-white/5">
                <button
                  onClick={() => selectYear(y)}
                  className="text-sm font-bold hover:underline"
                >
                  السنة {y.number}
                </button>
                <button
                  className="btn danger !p-2 !min-h-0"
                  onClick={() => handleDeleteYear(y.id)}
                  aria-label="حذف"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== Tracks list (إذا السنة فيها تخصصات) ===== */}
      {selectedYear && !selectedTrack && !selectedSemester && !loading && (
        <>
          {tracks.length > 0 ? (
            <div className="card rounded-2xl p-5 space-y-3">
              <h2 className="font-bold font-display flex items-center gap-2">
                <Layers size={18} className="gold" /> تخصصات السنة {selectedYear.number}
              </h2>
              <div className="flex gap-2">
                <input
                  className="field flex-1"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="اسم التخصص الجديد"
                />
                <button className="btn primary" onClick={handleAddTrack}>
                  <Plus size={16} /> إضافة
                </button>
              </div>
              <div className="space-y-2">
                {tracks.map((t) => (
                  <div key={t.id} className="flex justify-between items-center p-3 rounded-xl bg-black/5 dark:bg-white/5">
                    <button
                      onClick={() => selectTrack(t)}
                      className="text-sm font-bold hover:underline"
                    >
                      {t.name}
                    </button>
                    <button
                      className="btn danger !p-2 !min-h-0"
                      onClick={() => handleDeleteTrack(t.id)}
                      aria-label="حذف"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card rounded-2xl p-5 space-y-3">
              <div className="flex justify-between items-center gap-3 flex-wrap">
                <h2 className="font-bold font-display">هل لهذه السنة تخصصات؟</h2>
                <button className="btn ghost text-xs" onClick={() => {
                  setNewName('');
                  setTracks([]);
                }}>
                  إضافة تخصص
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  className="field flex-1"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="اسم التخصص الجديد"
                />
                <button className="btn primary" onClick={handleAddTrack}>
                  <Plus size={16} /> إضافة
                </button>
              </div>
            </div>
          )}

          {/* الفصول إذا لا توجد تخصصات */}
          {tracks.length === 0 && (
            <div className="card rounded-2xl p-5 space-y-3">
              <h2 className="font-bold font-display">فصول السنة {selectedYear.number}</h2>
              <div className="flex gap-2">
                <select
                  className="field !w-32"
                  value={newNumber}
                  onChange={(e) => setNewNumber(e.target.value)}
                >
                  <option value={1}>الفصل الأول</option>
                  <option value={2}>الفصل الثاني</option>
                </select>
                <button className="btn primary" onClick={handleAddSemester}>
                  <Plus size={16} /> إضافة
                </button>
              </div>
              <div className="space-y-2">
                {semesters.map((s) => (
                  <div key={s.id} className="flex justify-between items-center p-3 rounded-xl bg-black/5 dark:bg-white/5">
                    <button
                      onClick={() => selectSemester(s)}
                      className="text-sm font-bold hover:underline"
                    >
                      الفصل {s.number === 1 ? 'الأول' : 'الثاني'}
                    </button>
                    <button
                      className="btn danger !p-2 !min-h-0"
                      onClick={() => handleDeleteSemester(s.id)}
                      aria-label="حذف"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* ===== Semesters (بعد اختيار تخصص) ===== */}
      {selectedTrack && !selectedSemester && !loading && (
        <div className="card rounded-2xl p-5 space-y-3">
          <h2 className="font-bold font-display">
            فصول {selectedTrack.name}
          </h2>
          <div className="flex gap-2">
            <select
              className="field !w-32"
              value={newNumber}
              onChange={(e) => setNewNumber(e.target.value)}
            >
              <option value={1}>الفصل الأول</option>
              <option value={2}>الفصل الثاني</option>
            </select>
            <button className="btn primary" onClick={handleAddSemester}>
              <Plus size={16} /> إضافة
            </button>
          </div>
          <div className="space-y-2">
            {semesters.map((s) => (
              <div key={s.id} className="flex justify-between items-center p-3 rounded-xl bg-black/5 dark:bg-white/5">
                <button
                  onClick={() => selectSemester(s)}
                  className="text-sm font-bold hover:underline"
                >
                  الفصل {s.number === 1 ? 'الأول' : 'الثاني'}
                </button>
                <button
                  className="btn danger !p-2 !min-h-0"
                  onClick={() => handleDeleteSemester(s.id)}
                  aria-label="حذف"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== Subjects list ===== */}
      {selectedSemester && !loading && (
        <div className="card rounded-2xl p-5 space-y-3">
          <h2 className="font-bold font-display">
            مواد الفصل {selectedSemester.number === 1 ? 'الأول' : 'الثاني'}
          </h2>
          <div className="flex gap-2">
            <input
              className="field flex-1"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم المادة الجديدة"
            />
            <button className="btn primary" onClick={handleAddSubject}>
              <Plus size={16} /> إضافة
            </button>
          </div>
          <div className="space-y-2">
            {subjects.map((sub) => (
              <div key={sub.id} className="flex justify-between items-center p-3 rounded-xl bg-black/5 dark:bg-white/5">
                <button
                  onClick={() => nav(`/admin/subject/${sub.id}`)}
                  className="flex items-center gap-2 text-sm font-bold hover:underline"
                >
                  <BookOpen size={16} className="gold" /> {sub.name}
                </button>
                <div className="flex gap-1">
                  <button
                    className="btn ghost !p-2 !min-h-0"
                    onClick={() => nav(`/admin/subject/${sub.id}`)}
                    aria-label="تعديل"
                  >
                    <Settings size={14} />
                  </button>
                  <button
                    className="btn danger !p-2 !min-h-0"
                    onClick={() => handleDeleteSubject(sub.id)}
                    aria-label="حذف"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
