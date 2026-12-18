import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Clock, BookOpen, Target } from 'lucide-react';
import { materialProgress, materialStats, daysDiff } from '../lib/helpers';

export default function Analytics({ materials }) {
  const totalLectures = materials.reduce((s, m) => s + m.lectures.length, 0);
  const totalPracticals = materials.reduce((s, m) => s + m.practicals.length, 0);
  const doneLectures = materials.reduce(
    (s, m) => s + m.lectures.filter((l) => l.status === 'منتهية').length,
    0
  );
  const donePracticals = materials.reduce(
    (s, m) => s + m.practicals.filter((l) => l.status === 'منتهية').length,
    0
  );
  const totalDone = doneLectures + donePracticals;
  const totalItems = totalLectures + totalPracticals;

  const totalHours = materials.reduce((s, m) => s + materialStats(m).estimatedHours, 0);

  const upcoming = materials
    .filter((m) => m.examDate && daysDiff(m.examDate) >= 0)
    .sort((a, b) => a.examDate.localeCompare(b.examDate));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold font-display">الإحصائيات</h1>
        <p className="muted text-sm">نظرة عامة على تقدمك الدراسي</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen size={18} className="gold" />
            <small className="muted">إجمالي العناصر</small>
          </div>
          <b className="text-3xl font-display">{totalItems}</b>
          <p className="muted text-xs mt-1">{totalLectures} محاضرة · {totalPracticals} جلسة عملي</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <Target size={18} className="gold" />
            <small className="muted">المنجز</small>
          </div>
          <b className="text-3xl font-display gold">{totalDone}</b>
          <p className="muted text-xs mt-1">من أصل {totalItems} عنصر</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={18} className="gold" />
            <small className="muted">الوقت المتوقع المتبقي</small>
          </div>
          <b className="text-3xl font-display">{totalHours.toFixed(1)}</b>
          <p className="muted text-xs mt-1">ساعة تقديرية</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={18} className="gold" />
            <small className="muted">متوسط الإنجاز</small>
          </div>
          <b className="text-3xl font-display">
            {materials.length
              ? Math.round(materials.reduce((s, m) => s + materialProgress(m), 0) / materials.length)
              : 0}%
          </b>
          <p className="muted text-xs mt-1">{materials.length} مادة</p>
        </motion.div>
      </div>

      {upcoming.length > 0 && (
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card rounded-2xl p-5">
          <h2 className="font-bold font-display mb-3">الجدول الزمني للامتحانات</h2>
          <div className="space-y-2">
            {upcoming.map((m) => {
              const dd = daysDiff(m.examDate);
              const p = materialProgress(m);
              return (
                <div key={m.id} className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: m.color }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-sm">
                      <b className="truncate">{m.name}</b>
                      <span className={`text-xs ${dd <= 7 ? 'text-amber-500' : 'gold'}`}>
                        {dd === 0 ? 'اليوم' : `باقي ${dd} يوم`}
                      </span>
                    </div>
                    <div className="track !h-1.5 mt-1">
                      <div className="fill" style={{ width: `${p}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      )}

      {!materials.length && (
        <div className="card rounded-2xl p-8 text-center muted text-sm">
          أضف موادك أولًا لتظهر الإحصائيات.
        </div>
      )}
    </div>
  );
}
