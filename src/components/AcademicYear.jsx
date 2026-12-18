import React from 'react';
import { Link } from 'react-router-dom';
import { Settings, AlertTriangle, CheckCircle2, BookOpen, Clock } from 'lucide-react';
import { calcLetterGrade, isFailedSubject } from '../lib/helpers';

export default function AcademicYear({ year, materials, status, average, bySemester, onEditSettings }) {
  const totalFailed = status.failedCount;
  const passed = status.status === 'passed' || status.status === 'passed_admin';
  const adminPromoted = status.status === 'passed_admin';
  const pending = status.status === 'pending';

  return (
    <div className="card rounded-3xl p-5 space-y-4">
      <div className="flex justify-between items-start gap-3">
        <div>
          <h2 className="font-extrabold text-xl font-display">السنة {year}</h2>
          <p className="muted text-xs">{materials.length} مادة</p>
        </div>
        <div className="flex gap-2">
          <button
            className="btn ghost text-xs"
            onClick={onEditSettings}
            aria-label="إعدادات السنة"
          >
            <Settings size={15} /> إعدادات
          </button>
        </div>
      </div>

      {pending && (
        <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/30 text-sm flex items-start gap-2">
          <Clock size={18} className="shrink-0" />
          <div>
            <b>أدخل العلامات النهائية</b>
            <p className="text-xs mt-1">
              أدخل العلامات النهائية للمواد لحساب حالة السنة والمعدل.
            </p>
          </div>
        </div>
      )}

      {!pending && (
        <div className={`p-3 rounded-xl text-sm flex items-start gap-2 ${
          passed
            ? 'bg-green-500/10 text-green-500 border border-green-500/30'
            : 'bg-red-500/10 text-red-500 border border-red-500/30'
        }`}>
          {passed ? <CheckCircle2 size={18} className="shrink-0" /> : <AlertTriangle size={18} className="shrink-0" />}
          <div>
            <b>
              {passed
                ? adminPromoted
                  ? `ناجح — ترفع إداري (حمل ${totalFailed} مواد)`
                  : totalFailed > 0
                  ? `ناجح — يحمل ${totalFailed} مواد`
                  : 'ناجح'
                : status.reason === 'all-failed'
                ? `راسب بالسنة — كل المواد راسبة`
                : `راسب بالسنة — يحمل ${totalFailed} مواد`}
            </b>
            {passed && average !== null && (
              <p className="text-xs mt-1">
                المعدل السنوي: <b className="font-mono">{average}</b> ({calcLetterGrade(average)})
                {totalFailed > 0 && <span className="muted"> · قابل للتغيير</span>}
              </p>
            )}
          </div>
        </div>
      )}

      {Object.keys(bySemester).sort().map((sem) => (
        <div key={sem} className="space-y-2">
          <h3 className="font-bold text-sm font-display flex items-center gap-2">
            <BookOpen size={15} className="gold" /> الفصل {sem === '1' ? 'الأول' : 'الثاني'}
          </h3>
          <div className="space-y-1">
            {bySemester[sem].map((m) => {
              const failed = isFailedSubject(m);
              const g = Number(m.finalGrade);
              const hasGrade = Number.isFinite(g) && m.finalGrade !== '' && m.finalGrade !== undefined;
              return (
                <Link
                  key={m.id}
                  to={`/material/${m.id}`}
                  className="flex justify-between items-center p-2 rounded-xl hover:bg-[var(--gold-soft)] transition-colors"
                >
                  <span className="text-sm truncate">{m.name}</span>
                  <span className={`text-sm font-mono font-bold ${failed ? 'text-red-500' : hasGrade ? 'gold' : 'muted'}`}>
                    {hasGrade ? g : '—'}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
