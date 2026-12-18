import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarCheck, BookOpen, Clock, ArrowRight, AlertTriangle } from 'lucide-react';
import { countdownLabel, daysDiff, materialStats } from '../lib/helpers';

export default function Today({ materials }) {
  const all = materials.flatMap((m) =>
    [...m.lectures, ...m.practicals]
      .filter((l) => l.status === 'قيد الدراسة')
      .map((l) => ({
        material: m.name,
        materialId: m.id,
        title: l.title,
        date: l.date,
        isPractical: m.practicals.some((p) => p.id === l.id),
      }))
  );

  const upcoming = materials
    .filter((m) => m.examDate && daysDiff(m.examDate) >= 0)
    .sort((a, b) => a.examDate.localeCompare(b.examDate));

  const urgent = upcoming.filter((m) => daysDiff(m.examDate) <= 7);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold font-display">خطة اليوم</h1>
        <p className="muted text-sm">العناصر قيد الدراسة والامتحانات القريبة</p>
      </div>

      {/* تحذير الامتحانات القريبة */}
      {urgent.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card rounded-2xl p-4 border-r-4 border-amber-500 flex items-center gap-3"
        >
          <AlertTriangle className="text-amber-500 shrink-0" size={22} />
          <div className="text-sm">
            <b className="font-display">امتحانات قريبة!</b>
            <p className="muted text-xs mt-1">
              {urgent.map((m) => `${m.name} (${countdownLabel(m.examDate)})`).join(' · ')}
            </p>
          </div>
        </motion.div>
      )}

      {/* قيد الدراسة */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card rounded-2xl p-5"
      >
        <h2 className="font-bold font-display flex items-center gap-2 mb-3">
          <BookOpen size={18} className="gold" /> قيد الدراسة الآن ({all.length})
        </h2>
        {!all.length ? (
          <p className="muted text-sm">لا توجد عناصر قيد الدراسة حاليًا.</p>
        ) : (
          <div className="space-y-2">
            {all.map((x, i) => (
              <Link
                key={i}
                to={`/material/${x.materialId}`}
                className="flex justify-between items-center p-3 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-[var(--gold-soft)] transition-colors"
              >
                <div className="min-w-0">
                  <b className="block text-sm truncate">{x.title}</b>
                  <small className="muted text-xs">
                    {x.material} · {x.isPractical ? 'جلسة عملي' : 'محاضرة'}
                  </small>
                </div>
                <ArrowRight size={16} className="gold shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </motion.section>

      {/* الامتحانات */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card rounded-2xl p-5"
      >
        <h2 className="font-bold font-display flex items-center gap-2 mb-3">
          <CalendarCheck size={18} className="gold" /> امتحانات قادمة ({upcoming.length})
        </h2>
        {!upcoming.length ? (
          <p className="muted text-sm">لا توجد امتحانات بتاريخ محدد.</p>
        ) : (
          <div className="space-y-2">
            {upcoming.map((m) => {
              const dd = daysDiff(m.examDate);
              const soon = dd <= 7;
              const st = materialStats(m);
              return (
                <Link
                  key={m.id}
                  to={`/material/${m.id}`}
                  className="flex justify-between items-center p-3 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-[var(--gold-soft)] transition-colors"
                >
                  <div className="min-w-0">
                    <b className="block text-sm truncate">{m.name}</b>
                    <small className="muted text-xs flex items-center gap-1">
                      <Clock size={12} /> {m.examDate} · إنجاز {st.progress}%
                    </small>
                  </div>
                  <span className={`text-xs font-bold shrink-0 ${soon ? 'text-amber-500' : 'gold'}`}>
                    {countdownLabel(m.examDate)}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </motion.section>
    </div>
  );
}
