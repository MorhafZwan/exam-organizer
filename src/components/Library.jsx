import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  GraduationCap, BookOpen, ChevronLeft, Library as LibraryIcon, AlertCircle, Layers
} from 'lucide-react';
import {
  getColleges, getYears, getSemesters, getSubjects,
  getTracks, getSemestersByTrack, subscribeToTable
} from '../lib/library';
import { SkeletonGrid, SkeletonList } from './ui';

export default function Library() {
  const [colleges, setColleges] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [semesters, setSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // تحميل الكليات
  useEffect(() => {
    setLoading(true);
    getColleges()
      .then((data) => setColleges(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Real-time: الكليات
  useEffect(() => {
    const unsub = subscribeToTable('colleges', () => {
      getColleges().then(setColleges).catch(() => {});
    });
    return unsub;
  }, []);

  // Real-time: السنوات
  useEffect(() => {
    if (!selectedCollege) return;
    const unsub = subscribeToTable('years', () => {
      getYears(selectedCollege.id).then(setYears).catch(() => {});
    });
    return unsub;
  }, [selectedCollege]);

  // Real-time: التخصصات
  useEffect(() => {
    if (!selectedYear) return;
    const unsub = subscribeToTable('tracks', () => {
      getTracks(selectedYear.id).then(setTracks).catch(() => {});
    });
    return unsub;
  }, [selectedYear]);

  // Real-time: الفصول
  useEffect(() => {
    if (!selectedYear) return;
    const unsub = subscribeToTable('semesters', () => {
      if (selectedTrack) {
        getSemestersByTrack(selectedTrack.id).then(setSemesters).catch(() => {});
      } else {
        getSemesters(selectedYear.id).then((s) => setSemesters(s.filter((x) => !x.track_id))).catch(() => {});
      }
    });
    return unsub;
  }, [selectedYear, selectedTrack]);

  // Real-time: المواد
  useEffect(() => {
    if (!selectedSemester) return;
    const unsub = subscribeToTable('subjects', () => {
      getSubjects(selectedSemester.id).then(setSubjects).catch(() => {});
    });
    return unsub;
  }, [selectedSemester]);

  const selectCollege = async (college) => {
    setSelectedCollege(college);
    setSelectedYear(null);
    setSelectedTrack(null);
    setSelectedSemester(null);
    setSubjects([]);
    setLoading(true);
    try {
      setYears(await getYears(college.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectYear = async (year) => {
    setSelectedYear(year);
    setSelectedTrack(null);
    setSelectedSemester(null);
    setSubjects([]);
    setLoading(true);
    try {
      const t = await getTracks(year.id);
      setTracks(t);
      if (!t.length) {
        const s = await getSemesters(year.id);
        setSemesters(s.filter((x) => !x.track_id));
      } else {
        setSemesters([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectTrack = async (track) => {
    setSelectedTrack(track);
    setSelectedSemester(null);
    setSubjects([]);
    setLoading(true);
    try {
      setSemesters(await getSemestersByTrack(track.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectSemester = async (semester) => {
    setSelectedSemester(semester);
    setLoading(true);
    try {
      setSubjects(await getSubjects(semester.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const goToRoot = () => {
    setSelectedCollege(null);
    setSelectedYear(null);
    setSelectedTrack(null);
    setSelectedSemester(null);
    setYears([]);
    setTracks([]);
    setSemesters([]);
    setSubjects([]);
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

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <LibraryIcon className="gold" size={28} />
        <div>
          <h1 className="text-2xl font-extrabold font-display">المكتبة الجامعية</h1>
          <p className="muted text-xs">تصفّح المحاضرات، حمّلها، أو أضفها إلى المساعد الامتحاني</p>
        </div>
      </div>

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

      {error && (
        <div className="card rounded-2xl p-4 text-red-500 text-sm flex items-center gap-2">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {loading && (
        <>
          {!selectedCollege && <SkeletonGrid count={4} />}
          {selectedCollege && !selectedYear && <SkeletonGrid count={6} />}
          {selectedYear && !selectedTrack && !selectedSemester && tracks.length === 0 && <SkeletonGrid count={4} />}
          {selectedSemester && <SkeletonList count={5} />}
        </>
      )}

      {!loading && !error && (
        <>
          {/* الكليات */}
          {!selectedCollege && (
            <>
              {!colleges.length ? (
                <div className="card rounded-2xl p-8 text-center muted text-sm">
                  لا توجد كليات بعد. أضفها من لوحة التحكم.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {colleges.map((c) => (
                    <motion.button
                      key={c.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => selectCollege(c)}
                      className="card rounded-2xl p-5 text-right hover:shadow-glow transition-all flex items-center gap-3"
                    >
                      <GraduationCap className="gold" size={28} />
                      <div>
                        <b className="font-display block">{c.name}</b>
                        <small className="muted text-xs">اضغط لعرض السنوات</small>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* السنوات */}
          {selectedCollege && !selectedYear && (
            <>
              {!years.length ? (
                <div className="card rounded-2xl p-8 text-center muted text-sm">
                  لا توجد سنوات بعد.
                </div>
              ) : (
                <div className="grid sm:grid-cols-3 gap-3">
                  {years.map((y) => (
                    <button
                      key={y.id}
                      onClick={() => selectYear(y)}
                      className="card rounded-2xl p-5 hover:shadow-glow transition-all"
                    >
                      <b className="font-display block text-lg">السنة {y.number}</b>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* التخصصات */}
          {selectedYear && !selectedTrack && tracks.length > 0 && !selectedSemester && (
            <>
              <div className="flex items-center gap-2 text-sm">
                <Layers className="gold" size={18} />
                <span className="font-display font-bold">التخصصات</span>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                {tracks.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => selectTrack(t)}
                    className="card rounded-2xl p-5 hover:shadow-glow transition-all"
                  >
                    <b className="font-display block text-lg">{t.name}</b>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* الفصول (بدون تخصصات) */}
          {selectedYear && !selectedTrack && tracks.length === 0 && !selectedSemester && (
            <>
              {!semesters.length ? (
                <div className="card rounded-2xl p-8 text-center muted text-sm">
                  لا توجد فصول بعد.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {semesters.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => selectSemester(s)}
                      className="card rounded-2xl p-5 hover:shadow-glow transition-all"
                    >
                      <b className="font-display block text-lg">
                        الفصل {s.number === 1 ? 'الأول' : 'الثاني'}
                      </b>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* الفصول (بعد اختيار تخصص) */}
          {selectedTrack && !selectedSemester && (
            <>
              {!semesters.length ? (
                <div className="card rounded-2xl p-8 text-center muted text-sm">
                  لا توجد فصول بعد.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {semesters.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => selectSemester(s)}
                      className="card rounded-2xl p-5 hover:shadow-glow transition-all"
                    >
                      <b className="font-display block text-lg">
                        الفصل {s.number === 1 ? 'الأول' : 'الثاني'}
                      </b>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* المواد */}
          {selectedSemester && (
            <>
              {!subjects.length ? (
                <div className="card rounded-2xl p-8 text-center muted text-sm">
                  لا توجد مواد في هذا الفصل.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {subjects.map((sub) => (
                    <Link
                      key={sub.id}
                      to={`/library/${sub.id}`}
                      className="card rounded-2xl p-5 hover:shadow-glow transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className="gold" size={22} />
                        <div className="min-w-0">
                          <b className="font-display block truncate">{sub.name}</b>
                          {sub.code && (
                            <small className="muted text-xs font-mono block">{sub.code}</small>
                          )}
                          <small className="muted text-[10px] block mt-1">
                            السنة {selectedYear?.number || '—'} · الفصل {selectedSemester?.number === 1 ? 'الأول' : 'الثاني'}
                          </small>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
