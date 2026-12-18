import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  GraduationCap, BookOpen, ChevronLeft, Library as LibraryIcon, AlertCircle
} from 'lucide-react';
import {
  getColleges, getYears, getSemesters, getSubjects
} from '../lib/library';

export default function Library() {
  const nav = useNavigate();
  const [colleges, setColleges] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [semesters, setSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getColleges()
      .then((data) => setColleges(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const selectCollege = async (college) => {
    setSelectedCollege(college);
    setSelectedYear(null);
    setSelectedSemester(null);
    setSubjects([]);
    setLoading(true);
    try {
      const data = await getYears(college.id);
      setYears(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectYear = async (year) => {
    setSelectedYear(year);
    setSelectedSemester(null);
    setSubjects([]);
    setLoading(true);
    try {
      const data = await getSemesters(year.id);
      setSemesters(data);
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
      const data = await getSubjects(semester.id);
      setSubjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSelectedCollege(null);
    setSelectedYear(null);
    setSelectedSemester(null);
    setYears([]);
    setSemesters([]);
    setSubjects([]);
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

      {/* مسار التنقل */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button
          onClick={reset}
          className={`btn ghost text-xs ${!selectedCollege ? 'primary' : ''}`}
        >
          الكليات
        </button>
        {selectedCollege && (
          <>
            <ChevronLeft size={14} className="muted" />
            <span className="text-xs gold font-bold">{selectedCollege.name}</span>
          </>
        )}
        {selectedYear && (
          <>
            <ChevronLeft size={14} className="muted" />
            <span className="text-xs gold font-bold">السنة {selectedYear.number}</span>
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
        <div className="card rounded-2xl p-8 text-center muted text-sm">
          جارٍ التحميل...
        </div>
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

          {/* الفصول */}
          {selectedYear && !selectedSemester && (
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
                        <div>
                          <b className="font-display block">{sub.name}</b>
                          {sub.code && (
                            <small className="muted text-xs font-mono">{sub.code}</small>
                          )}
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
